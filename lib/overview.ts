"use server";
import { supabaseServer } from "./supabase-server";

export type OverviewData = {
  netBalance: number;
  owedToYou: number;
  youOwe: number;
  pendingSettlement: number;
  volumeLast30d: number;
  activeGroupCount: number;
  chartData: { name: string; amount: number }[];
  recentSettlements: {
    id: string;
    counterpartName: string;
    amountUsdc: number;
    direction: "in" | "out";
    createdAt: string;
    txHash: string | null;
  }[];
};

export async function getOverviewData(): Promise<OverviewData> {
  const supabase = await supabaseServer();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      netBalance: 0,
      owedToYou: 0,
      youOwe: 0,
      pendingSettlement: 0,
      volumeLast30d: 0,
      activeGroupCount: 0,
      chartData: [],
      recentSettlements: [],
    };
  }

  const uid = user.id;

  // ── 1. All groups the user belongs to ─────────────────────────────────────
  const { data: memberRows } = await supabase
    .from("group_members")
    .select("group_id")
    .eq("user_id", uid)
    .eq("status", "active");

  const groupIds = (memberRows ?? []).map((r) => r.group_id);

  // ── 2. Net balance: sum across all groups via get_group_balances ───────────
  let owedToYou = 0;
  let youOwe = 0;

  for (const gid of groupIds) {
    const { data: balances } = await supabase.rpc("get_group_balances", {
      p_group_id: gid,
    });

    const mine = (balances ?? []).find((b) => b.user_id === uid);
    if (!mine) continue;

    if (mine.net_usdc > 0) owedToYou += mine.net_usdc;
    else youOwe += Math.abs(mine.net_usdc);
  }

  // ── 3. Pending settlements ─────────────────────────────────────────────────
  const { data: pendingRows } = await supabase
    .from("settlements")
    .select("amount_usdc")
    .or(`from_user.eq.${uid},to_user.eq.${uid}`)
    .eq("status", "pending");

  const pendingSettlement = (pendingRows ?? []).reduce(
    (sum, r) => sum + r.amount_usdc,
    0,
  );

  // ── 4. 30-day completed settlement volume ──────────────────────────────────
  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: volumeRows } = await supabase
    .from("settlements")
    .select("amount_usdc")
    .or(`from_user.eq.${uid},to_user.eq.${uid}`)
    .eq("status", "completed")
    .gte("created_at", thirtyDaysAgo);

  const volumeLast30d = (volumeRows ?? []).reduce(
    (sum, r) => sum + r.amount_usdc,
    0,
  );

  // ── 5. Chart: daily settlement volume for last 7 days ─────────────────────
  const sevenDaysAgo = new Date(
    Date.now() - 7 * 24 * 60 * 60 * 1000,
  ).toISOString();

  const { data: chartRows } = await supabase
    .from("settlements")
    .select("amount_usdc, created_at")
    .or(`from_user.eq.${uid},to_user.eq.${uid}`)
    .eq("status", "completed")
    .gte("created_at", sevenDaysAgo)
    .order("created_at", { ascending: true });

  // Bucket by day-of-week label
  const dayBuckets: Record<string, number> = {};
  const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
    dayBuckets[DAY_LABELS[d.getDay()]] = 0;
  }

  for (const row of chartRows ?? []) {
    const label = DAY_LABELS[new Date(row.created_at!).getDay()];
    if (label in dayBuckets) dayBuckets[label] += row.amount_usdc;
  }

  const chartData = Object.entries(dayBuckets).map(([name, amount]) => ({
    name,
    amount: Math.round(amount * 100) / 100,
  }));

  // ── 6. Recent settlements (live feed) ─────────────────────────────────────
  const { data: recentRows } = await supabase
    .from("settlements")
    .select(
      `id, amount_usdc, created_at, solana_tx_hash, status,
       from_user, to_user,
       from_profile:profiles!settlements_from_user_fkey(full_name, email),
       to_profile:profiles!settlements_to_user_fkey(full_name, email)`,
    )
    .or(`from_user.eq.${uid},to_user.eq.${uid}`)
    .in("status", ["completed", "processing"])
    .order("created_at", { ascending: false })
    .limit(8);

  const recentSettlements = (recentRows ?? []).map((r) => {
    const isIncoming = r.to_user === uid;
    const counterpart = isIncoming
      ? (r.from_profile as { full_name: string | null; email: string } | null)
      : (r.to_profile as { full_name: string | null; email: string } | null);

    const name =
      counterpart?.full_name ?? counterpart?.email?.split("@")[0] ?? "Unknown";

    return {
      id: r.id,
      counterpartName: name,
      amountUsdc: r.amount_usdc,
      direction: isIncoming ? ("in" as const) : ("out" as const),
      createdAt: r.created_at ?? new Date().toISOString(),
      txHash: r.solana_tx_hash,
    };
  });

  // ── 7. Active groups count ─────────────────────────────────────────────────
  const activeGroupCount = groupIds.length;

  return {
    netBalance: Math.round((owedToYou - youOwe) * 100) / 100,
    owedToYou: Math.round(owedToYou * 100) / 100,
    youOwe: Math.round(youOwe * 100) / 100,
    pendingSettlement: Math.round(pendingSettlement * 100) / 100,
    volumeLast30d: Math.round(volumeLast30d * 100) / 100,
    activeGroupCount,
    chartData,
    recentSettlements,
  };
}
