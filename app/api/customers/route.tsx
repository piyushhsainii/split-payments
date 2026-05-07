import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";
import { CreateCustomerBody } from "@/types";

/**
 * POST /api/customers
 * Creates a new Dodo Payments customer.
 */
export async function POST(req: NextRequest) {
    try {
        const body: CreateCustomerBody = await req.json();

        if (!body.email || !body.name) {
            return NextResponse.json(
                { error: "email and name are required" },
                { status: 400 }
            );
        }

        const customer = await dodo.customers.create({
            email: body.email,
            name: body.name,
            ...(body.phone_number && { phone_number: body.phone_number }),
        });

        return NextResponse.json(customer, { status: 201 });
    } catch (err: unknown) {
        console.error("[/api/customers POST] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

/**
 * GET /api/customers
 * Lists all customers.
 */
export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const page_size = Number(searchParams.get("page_size") ?? 20);

        const customers = await dodo.customers.list({ page_size });
        return NextResponse.json(customers);
    } catch (err: unknown) {
        console.error("[/api/customers GET] Error:", err);
        const message = err instanceof Error ? err.message : "Internal server error";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}