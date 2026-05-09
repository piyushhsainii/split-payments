import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { dodo } from "@/lib/dodo";

// ─── POST /api/settlements/batch ─────────────────────────────────────────────
// The "Settle All At Once" button.
// Runs debt simplification, then creates one Dodo checkout per debt
// where the current user is the payer. Returns all checkout URLs.
//
// This is the hackathon demo money shot — one click → multiple USDC payouts.
export async function POST(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { group_id } = await req.json();
    if (!group_id) return NextResponse.json({ error: "group_id required" }, { status: 400 });

    // Verify membership
    const { data: membership } = await supabaseAdmin
        .from("group_members")
        .select("id")
        .eq("group_id", group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!membership) return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });

    // Get payer profile
    const { data: payerProfile } = await supabaseAdmin
        .from("profiles")
        .select("email, full_name")
        .eq("id", user.id)
        .single();

    if (!payerProfile) return NextResponse.json({ error: "Profile not found" }, { status: 404 });

    // Get simplified debts
    const { data: debts, error: debtsErr } = await supabaseAdmin.rpc("simplify_debts", {
        p_group_id: group_id,
    });

    if (debtsErr) return NextResponse.json({ error: debtsErr.message }, { status: 500 });
    if (!debts?.length) return NextResponse.json({ message: "All settled up!", settlements: [] });

    // Filter only debts where current user is the payer
    const myDebts = debts.filter((d: { from_user: string }) => d.from_user === user.id);
    if (!myDebts.length) {
        return NextResponse.json({ message: "You have no outstanding debts in this group.", settlements: [] });
    }

    // Process each debt independently — partial failures don't kill the batch
    const results = await Promise.allSettled(
        myDebts.map(async (debt: { from_user: string; to_user: string; to_name: string; amount_usdc: number }) => {
            // Create Dodo checkout session for this debt
            let checkoutUrl = "";
            let dodoPaymentId = "";

            try {
                const session = await dodo.checkoutSessions.create({
                    product_cart: [
                        {
                            product_id: process.env.DODO_SETTLEMENT_PRODUCT_ID!,
                            quantity: 1,
                        },
                    ],
                    customer: {
                        email: payerProfile.email,
                        name: payerProfile.full_name ?? payerProfile.email,
                    },
                    return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?settlement=success&group=${group_id}`,
                    metadata: {
                        settlement_type: "split_app_batch",
                        from_user: user.id,
                        to_user: debt.to_user,
                        group_id,
                        amount_usdc: debt.amount_usdc.toString(),
                    },
                } as Parameters<typeof dodo.checkoutSessions.create>[0]);

                checkoutUrl = (session as { checkout_url: string }).checkout_url;
                dodoPaymentId = (session as { payment_id?: string }).payment_id ?? session.session_id ?? "";
            } catch (err) {
                throw new Error(`Dodo checkout failed for debt to ${debt.to_name}: ${err}`);
            }

            // Persist settlement record
            const { data: settlement, error: settlErr } = await supabaseAdmin
                .from("settlements")
                .insert({
                    group_id,
                    from_user: user.id,
                    to_user: debt.to_user,
                    amount_usdc: debt.amount_usdc,
                    method: "dodo_checkout",
                    status: "pending",
                    dodo_payment_id: dodoPaymentId,
                    dodo_checkout_url: checkoutUrl,
                })
                .select()
                .single();

            if (settlErr) throw new Error(settlErr.message);

            return {
                settlement_id: settlement.id,
                to_user: debt.to_user,
                to_name: debt.to_name,
                amount_usdc: debt.amount_usdc,
                checkout_url: checkoutUrl,
                status: "pending",
            };
        })
    );

    // Separate successes from failures
    const succeeded = results
        .filter((r) => r.status === "fulfilled")
        .map((r) => (r as PromiseFulfilledResult<unknown>).value);

    const failed = results
        .filter((r) => r.status === "rejected")
        .map((r) => (r as PromiseRejectedResult).reason?.message ?? "Unknown error");

    return NextResponse.json({
        settlements: succeeded,
        errors: failed.length ? failed : undefined,
        summary: {
            total: myDebts.length,
            created: succeeded.length,
            failed: failed.length,
        },
    }, { status: 201 });
}