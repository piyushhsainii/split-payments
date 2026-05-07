import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * GET /api/payments
 * Query params:
 *   page_size  – number of results (default 20)
 *   page_token – cursor for pagination
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page_size = Number(searchParams.get("page_size") ?? 20);

        const payments = await dodo.payments.list({ page_size });

        return NextResponse.json(payments);
    } catch (err: unknown) {
        console.error("[/api/payments] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}