import { Database } from "./supabase/database.types";

// ─── Table row shortcuts ──────────────────────────────────────────────────────
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Group = Database["public"]["Tables"]["groups"]["Row"];
export type GroupMember = Database["public"]["Tables"]["group_members"]["Row"];
export type Expense = Database["public"]["Tables"]["expenses"]["Row"];
export type ExpenseSplit =
  Database["public"]["Tables"]["expense_splits"]["Row"];
export type Settlement = Database["public"]["Tables"]["settlements"]["Row"];
export type WebhookEvent =
  Database["public"]["Tables"]["webhook_events"]["Row"];

// ─── Enum shortcuts ───────────────────────────────────────────────────────────
export type MemberRole = Database["public"]["Enums"]["member_role"];
export type SplitType = Database["public"]["Enums"]["split_type"];
export type SettlementStatus = Database["public"]["Enums"]["settlement_status"];
export type SettlementMethod = Database["public"]["Enums"]["settlement_method"];

// ─── RPC return types ─────────────────────────────────────────────────────────
export type UserBalance =
  Database["public"]["Functions"]["get_group_balances"]["Returns"][number];
export type SimplifiedDebt =
  Database["public"]["Functions"]["simplify_debts"]["Returns"][number];

// ─── API request types (not in DB schema) ────────────────────────────────────
export interface CreateGroupRequest {
  name: string;
  description?: string;
  currency?: string;
}

export interface AddExpenseRequest {
  group_id: string;
  description: string;
  amount: number;
  currency: string;
  category?: string;
  split_type: SplitType;
  splits?: { user_id: string; amount: number }[];
}

export interface CreateSettlementRequest {
  group_id: string;
  to_user: string;
  amount_usdc: number;
  method: "dodo_checkout" | "solana_direct";
  note?: string;
}
