"use client";

/**
 * useSplit — React hooks for all Split backend API calls.
 * Import these inside your dashboard views (Groups, Expenses, Settlements, etc.)
 *
 * All hooks expect a Supabase session access token.
 * Get it via: const { data: { session } } = await supabase.auth.getSession()
 * Then pass session.access_token as `token`.
 */

import { useState, useCallback } from "react";
import type {
  Group,
  Expense,
  Settlement,
  UserBalance,
  SimplifiedDebt,
  CreateGroupRequest,
  AddExpenseRequest,
  CreateSettlementRequest,
} from "../lib/types";

// ─── Base fetch helper ────────────────────────────────────────────────────────
async function apiFetch<T>(
  url: string,
  token: string,
  options?: RequestInit,
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options?.headers,
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Network error" }));
    throw new Error(err.error ?? `HTTP ${res.status}`);
  }
  return res.json();
}

// ─── Groups ───────────────────────────────────────────────────────────────────
export function useGroups(token: string) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ groups: Group[] }>("/api/groups", token);
      setGroups(data.groups);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const createGroup = useCallback(
    async (body: CreateGroupRequest) => {
      const data = await apiFetch<{ group: Group }>("/api/groups", token, {
        method: "POST",
        body: JSON.stringify(body),
      });
      setGroups((prev) => [data.group, ...prev]);
      return data.group;
    },
    [token],
  );

  const joinGroup = useCallback(
    async (invite_code: string) => {
      return apiFetch<{ group_id: string; group_name: string }>(
        "/api/groups/join",
        token,
        { method: "POST", body: JSON.stringify({ invite_code }) },
      );
    },
    [token],
  );

  return { groups, loading, error, fetchGroups, createGroup, joinGroup };
}

// ─── Balances ─────────────────────────────────────────────────────────────────
export function useBalances(token: string) {
  const [balances, setBalances] = useState<UserBalance[]>([]);
  const [debts, setDebts] = useState<SimplifiedDebt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBalances = useCallback(
    async (group_id: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{
          balances: UserBalance[];
          debts: SimplifiedDebt[];
        }>(`/api/groups/balances?group_id=${group_id}`, token);
        setBalances(data.balances);
        setDebts(data.debts);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  return { balances, debts, loading, error, fetchBalances };
}

// ─── Expenses ─────────────────────────────────────────────────────────────────
export function useExpenses(token: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchExpenses = useCallback(
    async (group_id: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{ expenses: Expense[] }>(
          `/api/expenses?group_id=${group_id}`,
          token,
        );
        setExpenses(data.expenses);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  const addExpense = useCallback(
    async (body: AddExpenseRequest) => {
      const data = await apiFetch<{ expense: Expense }>(
        "/api/expenses",
        token,
        {
          method: "POST",
          body: JSON.stringify(body),
        },
      );
      setExpenses((prev) => [data.expense, ...prev]);
      return data.expense;
    },
    [token],
  );

  return { expenses, loading, error, fetchExpenses, addExpense };
}

// ─── Settlements ──────────────────────────────────────────────────────────────
export function useSettlements(token: string) {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSettlements = useCallback(
    async (group_id: string) => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<{ settlements: Settlement[] }>(
          `/api/settlements?group_id=${group_id}`,
          token,
        );
        setSettlements(data.settlements);
      } catch (e) {
        setError((e as Error).message);
      } finally {
        setLoading(false);
      }
    },
    [token],
  );

  /**
   * createSettlement — single debt settlement
   * Returns checkout_url for dodo_checkout, or receiver_wallet for solana_direct
   */
  const createSettlement = useCallback(
    async (body: CreateSettlementRequest) => {
      return apiFetch<{
        settlement: Settlement;
        checkout_url?: string; // present when method = dodo_checkout
        receiver_wallet?: string; // present when method = solana_direct
        action: "redirect" | "sign_transaction";
      }>("/api/settlements", token, {
        method: "POST",
        body: JSON.stringify(body),
      });
    },
    [token],
  );

  /**
   * batchSettle — settle all your debts in a group at once.
   * Returns an array of checkout URLs, one per debt.
   * Open them sequentially or show a list for the user to pay each.
   */
  const batchSettle = useCallback(
    async (group_id: string) => {
      return apiFetch<{
        settlements: {
          settlement_id: string;
          to_name: string;
          amount_usdc: number;
          checkout_url: string;
        }[];
        errors?: string[];
        summary: { total: number; created: number; failed: number };
      }>("/api/settlements/batch", token, {
        method: "POST",
        body: JSON.stringify({ group_id }),
      });
    },
    [token],
  );

  /**
   * confirmSolanaSettlement — called after Phantom signs + sends the tx.
   * Verifies on-chain and marks the settlement completed.
   */
  const confirmSolanaSettlement = useCallback(
    async (settlement_id: string, solana_tx_hash: string) => {
      return apiFetch<{
        settlement: Settlement;
        solscan_url: string;
      }>(`/api/settlements/${settlement_id}`, token, {
        method: "PATCH",
        body: JSON.stringify({ solana_tx_hash }),
      });
    },
    [token],
  );

  return {
    settlements,
    loading,
    error,
    fetchSettlements,
    createSettlement,
    batchSettle,
    confirmSolanaSettlement,
  };
}
