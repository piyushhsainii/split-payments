import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import type { AddExpenseRequest } from "@/types";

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
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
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

