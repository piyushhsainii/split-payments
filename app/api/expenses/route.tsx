import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import type { AddExpenseRequest } from "@/types";


export async function POST(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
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