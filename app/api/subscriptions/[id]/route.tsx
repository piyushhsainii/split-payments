import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * GET /api/subscriptions/[id]
 * Returns full detail for a single subscription.
 */
export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const sub = await dodo.subscriptions.retrieve(params.id);
        return NextResponse.json(sub);
    } catch (err: unknown) {
        console.error(`[/api/subscriptions/${params.id} GET] Error:`, err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

/**
 * PATCH /api/subscriptions/[id]
 * Update or cancel a subscription.
 *
 * Body (all optional):
 *   status – "cancelled" to cancel immediately
 *   metadata – arbitrary key-value pairs
 */
export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();

        const updated = await dodo.subscriptions.update(params.id, {
            ...(body.status && { status: body.status }),
            ...(body.metadata && { metadata: body.metadata }),
        });

        return NextResponse.json(updated);
    } catch (err: unknown) {
        console.error(`[/api/subscriptions/${params.id} PATCH] Error:`, err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}