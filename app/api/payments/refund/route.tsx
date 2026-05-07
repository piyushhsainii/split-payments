import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";
import { CreateRefundBody } from "@/types";

/**
 * POST /api/payments/refund
 *
 * Issues a full or partial refund for a completed payment.
 *
 * Body: { payment_id, amount?, reason? }
 * Omit `amount` for a full refund.
 */
export async function POST(req: NextRequest) {
    try {
        const body: CreateRefundBody = await req.json();

        if (!body.payment_id) {
            return NextResponse.json(
                { error: "payment_id is required" },
                { status: 400 }
            );
        }

        const refund = await dodo.refunds.create({
            payment_id: body.payment_id,
            ...(body.amount !== undefined && { amount: body.amount }),
            ...(body.reason && { reason: body.reason }),
        });

        return NextResponse.json(refund, { status: 201 });
    } catch (err: unknown) {
        console.error("[/api/payments/refund] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}