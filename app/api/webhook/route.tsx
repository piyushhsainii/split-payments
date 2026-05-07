import { NextRequest, NextResponse } from "next/server";
import { dodo } from "@/lib/dodo";
import { WebhookPayload } from "@/types";

// In-memory idempotency set (replace with Redis/DB in production)
const processedWebhookIds = new Set<string>();

/**
 * POST /api/webhook
 *
 * Receives and verifies Dodo Payments webhook events.
 *
 * Setup in Dodo dashboard:
 *   Developer → Webhooks → Add Webhook
 *   URL: https://your-domain.com/api/webhook
 *   Events: select what you need (payment.*, subscription.*, refund.*, dispute.*)
 *
 * Required env var: DODO_PAYMENTS_WEBHOOK_SECRET
 *
 * IMPORTANT: Next.js must receive the raw body for signature verification.
 * Add this to your route so Next.js doesn't parse the body automatically:
 */
export const config = {
    api: { bodyParser: false },
};

export async function POST(req: NextRequest) {
    // 1. Read raw body (needed for HMAC signature check)
    const rawBody = await req.text();

    // 2. Verify signature using the official SDK helper
    let event: WebhookPayload;
    try {
        event = dodo.webhooks.unwrap(rawBody, {
            headers: {
                "webhook-id": req.headers.get("webhook-id") ?? "",
                "webhook-signature": req.headers.get("webhook-signature") ?? "",
                "webhook-timestamp": req.headers.get("webhook-timestamp") ?? "",
            },
        }) as WebhookPayload;
    } catch (err) {
        console.error("[webhook] Signature verification failed:", err);
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    // 3. Idempotency – skip if we already processed this event
    const webhookId = req.headers.get("webhook-id") ?? "";
    if (processedWebhookIds.has(webhookId)) {
        return NextResponse.json({ received: true, duplicate: true });
    }
    processedWebhookIds.add(webhookId);

    // 4. Acknowledge immediately, process asynchronously
    //    (Dodo will retry if your handler doesn't return 2xx within 15 s)
    processWebhookAsync(event).catch((err) =>
        console.error("[webhook] Async processing error:", err)
    );

    return NextResponse.json({ received: true });
}

// ─── Async event handler ─────────────────────────────────────────────────────

async function processWebhookAsync(event: WebhookPayload) {
    console.log(`[webhook] Received event: ${event.type}`, event.data);

    switch (event.type) {
        // ── Payments ──────────────────────────────────────────────────────────
        case "payment.succeeded":
            await handlePaymentSucceeded(event);
            break;

        case "payment.failed":
            await handlePaymentFailed(event);
            break;

        // ── Subscriptions ─────────────────────────────────────────────────────
        case "subscription.active":
            await handleSubscriptionActive(event);
            break;

        case "subscription.cancelled":
            await handleSubscriptionCancelled(event);
            break;

        case "subscription.renewed":
            await handleSubscriptionRenewed(event);
            break;

        case "subscription.on_hold":
            await handleSubscriptionOnHold(event);
            break;

        // ── Refunds ───────────────────────────────────────────────────────────
        case "refund.succeeded":
            await handleRefundSucceeded(event);
            break;

        // ── Disputes ──────────────────────────────────────────────────────────
        case "dispute.opened":
            await handleDisputeOpened(event);
            break;

        case "dispute.accepted":
        case "dispute.lost":
            await handleDisputeResolved(event);
            break;

        default:
            console.warn(`[webhook] Unhandled event type: ${event.type}`);
    }
}

// ─── Individual handlers (add your DB/business logic here) ───────────────────

async function handlePaymentSucceeded(event: WebhookPayload) {
    const payment = event.data as {
        payment_id: string;
        customer?: { customer_id: string; email: string };
        total_amount: number;
        currency: string;
        metadata?: Record<string, string>;
    };

    console.log(
        `[webhook] Payment succeeded: ${payment.payment_id} — ${payment.total_amount} ${payment.currency}`
    );

    // TODO: update your DB, grant access, send receipt email, etc.
    // Example with Supabase:
    // await supabase.from('payments').upsert({
    //   id: payment.payment_id,
    //   customer_id: payment.customer?.customer_id,
    //   amount: payment.total_amount,
    //   currency: payment.currency,
    //   status: 'succeeded',
    // });
}

async function handlePaymentFailed(event: WebhookPayload) {
    const payment = event.data as {
        payment_id: string;
        customer?: { customer_id: string };
    };

    console.log(`[webhook] Payment failed: ${payment.payment_id}`);
    // TODO: notify customer, update DB status
}

async function handleSubscriptionActive(event: WebhookPayload) {
    const sub = event.data as {
        subscription_id: string;
        customer: { customer_id: string; email: string };
        status: string;
    };

    console.log(
        `[webhook] Subscription activated: ${sub.subscription_id} for ${sub.customer.email}`
    );
    // TODO: grant access to paid features
}

async function handleSubscriptionCancelled(event: WebhookPayload) {
    const sub = event.data as {
        subscription_id: string;
        customer: { customer_id: string };
    };

    console.log(`[webhook] Subscription cancelled: ${sub.subscription_id}`);
    // TODO: revoke access, update DB
}

async function handleSubscriptionRenewed(event: WebhookPayload) {
    const sub = event.data as {
        subscription_id: string;
        next_billing_date: string;
    };

    console.log(
        `[webhook] Subscription renewed: ${sub.subscription_id}, next billing: ${sub.next_billing_date}`
    );
}

async function handleSubscriptionOnHold(event: WebhookPayload) {
    const sub = event.data as { subscription_id: string };
    console.log(`[webhook] Subscription on hold: ${sub.subscription_id}`);
    // TODO: send dunning email
}

async function handleRefundSucceeded(event: WebhookPayload) {
    const refund = event.data as {
        refund_id: string;
        payment_id: string;
        amount: number;
        currency: string;
    };

    console.log(
        `[webhook] Refund issued: ${refund.refund_id} — ${refund.amount} ${refund.currency}`
    );
    // TODO: update order status, notify customer
}

async function handleDisputeOpened(event: WebhookPayload) {
    const dispute = event.data as {
        dispute_id: string;
        payment_id: string;
        amount: number;
    };

    console.log(
        `[webhook] Dispute opened: ${dispute.dispute_id} on payment ${dispute.payment_id}`
    );
    // TODO: flag in DB, alert your team
}

async function handleDisputeResolved(event: WebhookPayload) {
    const dispute = event.data as {
        dispute_id: string;
        payment_id: string;
    };

    console.log(
        `[webhook] Dispute resolved (${event.type}): ${dispute.dispute_id}`
    );
    // TODO: update order/charge status accordingly
}