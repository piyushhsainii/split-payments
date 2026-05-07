// ─── Checkout ────────────────────────────────────────────────────────────────

export interface CreateCheckoutBody {
  /** Array of products and quantities */
  product_cart: { product_id: string; quantity: number }[];
  /** Optional: pre-fill customer (use existing ID or supply new customer data) */
  customer?: ExistingCustomer | NewCustomer;
  /** Where to redirect on success / failure */
  return_url?: string;
  /** Where to redirect if the user clicks "back" */
  cancel_url?: string;
  /** Discount code to pre-apply */
  discount_code?: string;
  /** Arbitrary key-value pairs you want attached to the payment */
  metadata?: Record<string, string>;
  /** Subscription-specific overrides */
  subscription_data?: SubscriptionData;
}

export interface ExistingCustomer {
  customer_id: string;
}

export interface NewCustomer {
  email: string;
  name: string;
  phone_number?: string;
}

export interface SubscriptionData {
  /** Override trial period in days */
  trial_period_days?: number;
  metadata?: Record<string, string>;
}

// ─── Customers ───────────────────────────────────────────────────────────────

export interface CreateCustomerBody {
  email: string;
  name: string;
  phone_number?: string;
}

// ─── Refunds ─────────────────────────────────────────────────────────────────

export interface CreateRefundBody {
  payment_id: string;
  amount?: number; // partial refund — omit for full refund
  reason?: string;
}

// ─── Webhook event shapes (minimal) ──────────────────────────────────────────

export type WebhookEventType =
  | "payment.succeeded"
  | "payment.failed"
  | "subscription.active"
  | "subscription.cancelled"
  | "subscription.renewed"
  | "subscription.on_hold"
  | "refund.succeeded"
  | "dispute.opened"
  | "dispute.accepted"
  | "dispute.lost"
  | string; // catch-all for future events

export interface WebhookPayload {
  business_id: string;
  type: WebhookEventType;
  timestamp: string; // ISO-8601
  data: Record<string, unknown>;
}
