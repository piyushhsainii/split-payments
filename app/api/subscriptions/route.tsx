import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * GET /api/subscriptions
 * Query params:
 *   customer_id – filter by customer
 *   page_size   – results per page (default 20)
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page_size = Number(searchParams.get("page_size") ?? 20);
        const customer_id = searchParams.get("customer_id") ?? undefined;

        const subscriptions = await dodo.subscriptions.list({
            page_size,
            ...(customer_id && { customer_id }),
        });

        return NextResponse.json(subscriptions);
    } catch (err: unknown) {
        console.error("[/api/subscriptions] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}