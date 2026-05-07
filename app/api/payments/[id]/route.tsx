import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * GET /api/payments/[id]
 * Returns full detail for a single payment.
 */
export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const payment = await dodo.payments.retrieve(params.id);
        return NextResponse.json(payment);
    } catch (err: unknown) {
        console.error(`[/api/payments/${params.id}] Error:`, err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}