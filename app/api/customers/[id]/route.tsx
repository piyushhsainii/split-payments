import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";

/**
 * GET /api/customers/[id]
 */
export async function GET(
    _req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const customer = await dodo.customers.retrieve(params.id);
        return NextResponse.json(customer);
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

/**
 * PATCH /api/customers/[id]
 * Update customer name, email, or phone.
 */
export async function PATCH(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const body = await req.json();
        const updated = await dodo.customers.update(params.id, body);
        return NextResponse.json(updated);
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}