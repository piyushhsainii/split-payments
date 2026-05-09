import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { dodo } from "@/lib/dodo";
import type { CreateSettlementRequest } from "@/types";

// ─── GET /api/settlements?group_id=xxx ───────────────────────────────────────
export async function GET(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const group_id = req.nextUrl.searchParams.get("group_id");
    if (!group_id) return NextResponse.json({ error: "group_id required" }, { status: 400 });

    const { data, error } = await db
        .from("settlements")
        .select(`
      *,
      payer:from_user ( id, full_name, email, avatar_url ),
      receiver:to_user ( id, full_name, email, avatar_url, solana_wallet )
    `)
        .eq("group_id", group_id)
        .order("created_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ settlements: data });
}

// ─── POST /api/settlements ───────────────────────────────────────────────────
// Creates a settlement with one of two flows:
//
// Flow A — dodo_checkout (payer doesn't have USDC):
//   Creates a Dodo checkout session → returns checkout_url → redirect payer there.
//   Dodo webhook fires payment.succeeded → we mark settlement completed.
//
// Flow B — solana_direct (payer has USDC in wallet):
//   Creates a pending settlement record.
//   Frontend calls Phantom to send USDC, then calls PATCH /api/settlements/:id
//   with the tx hash → we verify and mark completed.
//
export async function POST(req: NextRequest) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body: CreateSettlementRequest = await req.json();

    if (!body.group_id || !body.to_user || !body.amount_usdc || body.amount_usdc <= 0) {
        return NextResponse.json(
            { error: "group_id, to_user, and positive amount_usdc required" },
            { status: 400 }
        );
    }

    if (user.id === body.to_user) {
        return NextResponse.json({ error: "Cannot settle with yourself" }, { status: 400 });
    }

    // Verify membership
    const { data: membership } = await supabaseAdmin
        .from("group_members")
        .select("id")
        .eq("group_id", body.group_id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    if (!membership) return NextResponse.json({ error: "Not a member of this group" }, { status: 403 });

    // Get payer profile
    const { data: payerProfile } = await supabaseAdmin
        .from("profiles")
        .select("email, full_name, dodo_customer_id")
        .eq("id", user.id)
        .single();

    // Get receiver profile
    const { data: receiverProfile } = await supabaseAdmin
        .from("profiles")
        .select("email, full_name, solana_wallet")
        .eq("id", body.to_user)
        .single();

    if (!payerProfile || !receiverProfile) {
        return NextResponse.json({ error: "User profiles not found" }, { status: 404 });
    }

    // ── Flow A: Dodo Checkout ─────────────────────────────────────────────────
    if (body.method === "dodo_checkout") {
        // Create a checkout session via Dodo
        // amount_usdc is in whole USDC units → Dodo expects cents (multiply by 100)
        let checkoutUrl: string;
        let dodoPaymentId: string;

        try {
            // We create a one-time payment product for the settlement amount.
            // Dodo Checkout handles fiat → USDC conversion on their end.
            const session = await dodo.checkoutSessions.create({
                product_cart: [
                    {
                        // You need a pre-created "Settlement" product in your Dodo dashboard.
                        // Set it to "Pay What You Want" so we can pass dynamic amounts.
                        product_id: process.env.DODO_SETTLEMENT_PRODUCT_ID!,
                        quantity: 1,
                    },
                ],
                customer: {
                    email: payerProfile.email,
                    name: payerProfile.full_name ?? payerProfile.email,
                },
                return_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?settlement=success`,
                // Pass settlement metadata so we can match it in the webhook
                metadata: {
                    settlement_type: "split_app",
                    from_user: user.id,
                    to_user: body.to_user,
                    group_id: body.group_id,
                    amount_usdc: body.amount_usdc.toString(),
                },
            } as Parameters<typeof dodo.checkoutSessions.create>[0]);

            checkoutUrl = (session as { checkout_url: string }).checkout_url;
            dodoPaymentId = (session as { payment_id?: string }).payment_id ?? session.session_id ?? "";
        } catch (err) {
            console.error("Dodo checkout session creation failed:", err);
            return NextResponse.json({ error: "Failed to create checkout session" }, { status: 502 });
        }

        // Persist settlement record in PENDING state
        const { data: settlement, error: settlErr } = await supabaseAdmin
            .from("settlements")
            .insert({
                group_id: body.group_id,
                from_user: user.id,
                to_user: body.to_user,
                amount_usdc: body.amount_usdc,
                method: "dodo_checkout",
                status: "pending",
                dodo_payment_id: dodoPaymentId,
                dodo_checkout_url: checkoutUrl,
                note: body.note ?? null,
            })
            .select()
            .single();

        if (settlErr) return NextResponse.json({ error: settlErr.message }, { status: 500 });

        return NextResponse.json({
            settlement,
            checkout_url: checkoutUrl,
            action: "redirect",
        }, { status: 201 });
    }

    // ── Flow B: Solana Direct ─────────────────────────────────────────────────
    if (body.method === "solana_direct") {
        if (!receiverProfile.solana_wallet) {
            return NextResponse.json(
                { error: "Receiver has no Solana wallet. Use dodo_checkout instead." },
                { status: 400 }
            );
        }

        // Create pending settlement — frontend will sign and send the Solana tx,
        // then call PATCH /api/settlements/:id with the tx hash
        const { data: settlement, error: settlErr } = await supabaseAdmin
            .from("settlements")
            .insert({
                group_id: body.group_id,
                from_user: user.id,
                to_user: body.to_user,
                amount_usdc: body.amount_usdc,
                method: "solana_direct",
                status: "pending",
                note: body.note ?? null,
            })
            .select()
            .single();

        if (settlErr) return NextResponse.json({ error: settlErr.message }, { status: 500 });

        return NextResponse.json({
            settlement,
            receiver_wallet: receiverProfile.solana_wallet,
            action: "sign_transaction", // Frontend knows to open Phantom
        }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid method. Use dodo_checkout or solana_direct" }, { status: 400 });
}