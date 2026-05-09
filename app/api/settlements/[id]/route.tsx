import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseServer } from "@/lib/supabase";
import { clusterApiUrl, Connection, PublicKey } from "@solana/web3.js"
export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { data, error } = await db
        .from("settlements")
        .select(`
      *,
      payer:from_user ( id, full_name, email ),
      receiver:to_user ( id, full_name, email, solana_wallet )
    `)
        .eq("id", params.id)
        .single();

    if (error) return NextResponse.json({ error: "Settlement not found" }, { status: 404 });
    return NextResponse.json({ settlement: data });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    const token = req.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const db = supabaseServer(token);
    const { data: { user }, error: authErr } = await db.auth.getUser();
    if (authErr || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { solana_tx_hash } = await req.json();
    if (!solana_tx_hash) {
        return NextResponse.json({ error: "solana_tx_hash required" }, { status: 400 });
    }

    // Fetch settlement — must be owned by this user and still pending
    const { data: settlement, error: settlErr } = await supabaseAdmin
        .from("settlements")
        .select("*")
        .eq("id", params.id)
        .eq("from_user", user.id)
        .eq("method", "solana_direct")
        .single();

    if (settlErr || !settlement) {
        return NextResponse.json({ error: "Settlement not found" }, { status: 404 });
    }
    if (!["pending", "processing"].includes(settlement.status)) {
        return NextResponse.json({ error: "Settlement already finalized" }, { status: 409 });
    }

    // Mark as processing immediately while we verify on-chain
    await supabaseAdmin
        .from("settlements")
        .update({ status: "processing", solana_tx_hash })
        .eq("id", params.id);

    // ── Verify on Solana ──────────────────────────────────────────────────────
    try {
        const connection = new Connection(clusterApiUrl("devnet"), "finalized");
        const tx = await connection.getTransaction(solana_tx_hash, {
            maxSupportedTransactionVersion: 0,
        });

        if (!tx) {
            await supabaseAdmin
                .from("settlements")
                .update({ status: "failed" })
                .eq("id", params.id);
            return NextResponse.json({ error: "Transaction not found on chain" }, { status: 400 });
        }

        // Verify: tx must be finalized (no errors)
        if (tx.meta?.err) {
            await supabaseAdmin
                .from("settlements")
                .update({ status: "failed" })
                .eq("id", params.id);
            return NextResponse.json({ error: "Transaction failed on chain" }, { status: 400 });
        }

        // Get receiver profile to verify destination wallet
        const { data: receiverProfile } = await supabaseAdmin
            .from("profiles")
            .select("solana_wallet")
            .eq("id", settlement.to_user)
            .single();

        if (!receiverProfile?.solana_wallet) {
            return NextResponse.json({ error: "Receiver wallet not found" }, { status: 400 });
        }

        // Verify that the correct receiver wallet is a destination in the tx
        const accountKeys = tx.transaction.message.staticAccountKeys ?? [];
        const receiverPubkey = new PublicKey(receiverProfile.solana_wallet);
        const receiverIsInTx = accountKeys.some(
            (key) => key.toString() === receiverPubkey.toString()
        );

        if (!receiverIsInTx) {
            await supabaseAdmin
                .from("settlements")
                .update({ status: "failed" })
                .eq("id", params.id);
            return NextResponse.json({ error: "Receiver wallet not found in transaction" }, { status: 400 });
        }

        // ── All good — mark completed ─────────────────────────────────────────
        const { data: completed } = await supabaseAdmin
            .from("settlements")
            .update({
                status: "completed",
                solana_tx_hash,
                solana_confirmed_at: new Date().toISOString(),
                amount_paid_usdc: settlement.amount_usdc,
            })
            .eq("id", params.id)
            .select()
            .single();

        // Mark expense splits as settled
        await supabaseAdmin.rpc("mark_splits_settled", { p_settlement_id: params.id });

        return NextResponse.json({
            settlement: completed,
            solscan_url: `https://solscan.io/tx/${solana_tx_hash}`,
        });
    } catch (err) {
        console.error("Solana verification error:", err);
        await supabaseAdmin
            .from("settlements")
            .update({ status: "failed" })
            .eq("id", params.id);
        return NextResponse.json({ error: "On-chain verification failed" }, { status: 500 });
    }
}