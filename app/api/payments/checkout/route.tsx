import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";
import { CreateCheckoutBody } from "@/types";

/**
 * POST /api/payments/checkout
 *
 * Creates a Dodo Payments checkout session and returns the hosted checkout URL.
 *
 * Body: CreateCheckoutBody
 * Response: { session_id, checkout_url }
 */
export async function POST(req: NextRequest) {
    try {
        const body: CreateCheckoutBody = await req.json();

        if (!body.product_cart?.length) {
            return NextResponse.json(
                { error: "product_cart must contain at least one item" },
                { status: 400 }
            );
        }

        const session = await dodo.checkoutSessions.create({
            product_cart: body.product_cart,
            ...(body.customer && { customer: body.customer }),
            ...(body.return_url && { return_url: body.return_url }),
            ...(body.cancel_url && { cancel_url: body.cancel_url }),
            ...(body.discount_code && { discount_code: body.discount_code }),
            ...(body.metadata && { metadata: body.metadata }),
            ...(body.subscription_data && {
                subscription_data: body.subscription_data,
            }),
        });

        return NextResponse.json(
            { session_id: session.session_id, checkout_url: session.checkout_url },
            { status: 201 }
        );
    } catch (err: unknown) {
        console.error("[/api/payments/checkout] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}