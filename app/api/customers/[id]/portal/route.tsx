import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * POST /api/customers/[id]/portal
 *
 * Creates a short-lived Customer Portal session URL so the customer can
 * manage their subscriptions and payment methods without logging into your app.
 */
export async function POST(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const session = await dodo.customers.createPortalSession(params.id);
        return NextResponse.json({ url: session.url }, { status: 201 });
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}