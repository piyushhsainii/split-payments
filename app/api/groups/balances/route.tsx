import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";

// ─── GET /api/groups/balances?group_id=xxx ──────────────────────────────────
// Returns:
//   balances   — net USDC per member (+ = owed money, - = owes money)
//   debts      — simplified list of who pays who (greedy algorithm)
export async function GET(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const group_id = req.nextUrl.searchParams.get("group_id");
    if (!group_id) return NextResponse.json({ error: "group_id required" }, { status: 400 });

    // Verify membership (RLS would also catch this, but being explicit)
    const { data: membership } = await supabaseAdmin
        .from("group_members")
        .select("id")
        .eq("group_id", group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!membership) return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });

    // Run both Postgres functions in parallel
    const [balancesResult, debtsResult] = await Promise.all([
        supabaseAdmin.rpc("get_group_balances", { p_group_id: group_id }),
        supabaseAdmin.rpc("simplify_debts", { p_group_id: group_id }),
    ]);

    if (balancesResult.error) {
        return NextResponse.json({ error: balancesResult.error.message }, { status: 500 });
    }

    return NextResponse.json({
        balances: balancesResult.data ?? [],
        debts: debtsResult.data ?? [],
    });
}