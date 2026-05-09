import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { AddExpenseRequest } from "@/lib/types";

// ─── Fetch live USD→USDC rate ────────────────────────────────────────────────
// USDC is pegged at ~1:1 with USD but use a real rate for accuracy.
// Swap with Dodo's rate endpoint or CoinGecko in production.
async function getUsdcRate(currency: string): Promise<number> {
    // For currencies other than USD, get USD rate first
    if (currency === "USD" || currency === "USDC") return 1.0;

    try {
        const res = await fetch(
            `https://api.coingecko.com/api/v3/simple/price?ids=usd-coin&vs_currencies=${currency.toLowerCase()}`,
            { next: { revalidate: 300 } } // cache 5 minutes
        );
        const data = await res.json();
        // data["usd-coin"]["inr"] = price of 1 USDC in INR
        // We want: how many USDC per 1 unit of currency = 1 / (USDC price in currency)
        const usdcPriceInCurrency: number = data["usd-coin"]?.[currency.toLowerCase()];
        if (!usdcPriceInCurrency) return 1.0;
        return 1 / usdcPriceInCurrency;
    } catch {
        // Fallback: treat as 1:1 rather than crashing
        return 1.0;
    }
}

// ─── GET /api/expenses?group_id=xxx ─────────────────────────────────────────
export async function GET(req: NextRequest) {
    const db = await supabaseServer();
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const group_id = req.nextUrl.searchParams.get("group_id");
    if (!group_id) return NextResponse.json({ error: "group_id required" }, { status: 400 });

    const { data, error } = await db
        .from("expenses")
        .select(`
      *,
      profiles:paid_by ( id, full_name, email, avatar_url ),
      expense_splits (
        *,
        profiles:user_id ( id, full_name, email )
      )
    `)
        .eq("group_id", group_id)
        .eq("status", "active")
        .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ expenses: data });
}

// ─── POST /api/expenses ──────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
    const db = await supabaseServer();
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: AddExpenseRequest = await req.json();

    // Validate
    if (!body.group_id || !body.description || !body.amount || body.amount <= 0) {
        return NextResponse.json({ error: "group_id, description, and positive amount required" }, { status: 400 });
    }

    // Verify the user is a member of this group
    const { data: membership } = await supabaseAdmin
        .from("group_members")
        .select("id")
        .eq("group_id", body.group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!membership) return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });

    // Get all active members to split between
    const { data: members, error: membersErr } = await supabaseAdmin
        .from("group_members")
        .select("user_id")
        .eq("group_id", body.group_id)
        .eq("status", "active");

    if (membersErr || !members?.length) {
        return NextResponse.json({ error: "Could not fetch group members" }, { status: 500 });
    }

    // ── Freeze the USDC rate NOW ──────────────────────────────────────────────
    const fx_rate = await getUsdcRate(body.currency ?? "USD");
    const amount_usdc = body.amount * fx_rate;

    // ── Calculate per-member USDC splits ─────────────────────────────────────
    let splits: { user_id: string; amount: number; amount_usdc: number }[];

    if (body.split_type === "equal") {
        const perPerson = body.amount / members.length;
        const perPersonUsdc = amount_usdc / members.length;
        splits = members.map((m) => ({
            user_id: m.user_id,
            amount: perPerson,
            amount_usdc: perPersonUsdc,
        }));
    } else if (body.split_type === "exact" && body.splits) {
        // Validate that splits sum to total
        const splitTotal = body.splits.reduce((sum, s) => sum + s.amount, 0);
        if (Math.abs(splitTotal - body.amount) > 0.01) {
            return NextResponse.json(
                { error: `Split amounts (${splitTotal}) must equal total (${body.amount})` },
                { status: 400 }
            );
        }
        splits = body.splits.map((s) => ({
            user_id: s.user_id,
            amount: s.amount,
            amount_usdc: s.amount * fx_rate,
        }));
    } else {
        return NextResponse.json({ error: "Invalid split_type or missing splits data" }, { status: 400 });
    }

    // ── Insert expense ────────────────────────────────────────────────────────
    const { data: expense, error: expErr } = await supabaseAdmin
        .from("expenses")
        .insert({
            group_id: body.group_id,
            paid_by: user.id,
            amount: body.amount,
            currency: body.currency ?? "USD",
            amount_usdc,
            fx_rate,
            description: body.description,
            category: body.category ?? null,
            split_type: body.split_type,
        })
        .select()
        .single();

    if (expErr) return NextResponse.json({ error: expErr.message }, { status: 500 });

    // ── Insert splits ─────────────────────────────────────────────────────────
    const { error: splitErr } = await supabaseAdmin.from("expense_splits").insert(
        splits.map((s) => ({ ...s, expense_id: expense.id }))
    );

    if (splitErr) {
        // Rollback the expense if splits fail
        await supabaseAdmin.from("expenses").delete().eq("id", expense.id);
        return NextResponse.json({ error: splitErr.message }, { status: 500 });
    }

    return NextResponse.json({ expense }, { status: 201 });
}