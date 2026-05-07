import DodoPayments from "dodopayments";

if (!process.env.DODO_PAYMENTS_API_KEY) {
  throw new Error("Missing DODO_PAYMENTS_API_KEY environment variable");
}

const environment =
  (process.env.DODO_PAYMENTS_ENVIRONMENT as "test_mode" | "live_mode") ??
  "test_mode";

export const dodo = new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  environment,
  // Used automatically in webhook.unwrap()
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_SECRET,
});
