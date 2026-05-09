'use client';

import { useDashboardStore } from "./store";
import { Groups } from "./views/groups";
import { Expenses } from "./views/expenses";
import { BalanceEngine } from "./views/balance-engine";
import { Settlements } from "./views/settlements";
import { TransactionFlow } from "./views/transaction-flow";
import { Payouts } from "./views/payouts";
import { Analytics } from "./views/analytics";
import { Activity } from "./views/activity";
import { EdgeCases } from "./views/edge-cases";
import { Settings } from "./views/settings";
import { motion, AnimatePresence } from "motion/react";
import { OverviewPage } from "./overview-page";

export function DashboardClient() {
  const currentView = useDashboardStore((s) => s.currentView);

  const views: Record<string, React.ReactNode> = {
    'overview': <OverviewPage key="overview" />,
    'groups': <Groups key="groups" />,
    'expenses': <Expenses key="expenses" />,
    'balance-engine': <BalanceEngine key="balance" />,
    'settlements': <Settlements key="settlements" />,
    'live-transaction': <TransactionFlow key="tx" />,
    'payouts': <Payouts key="payouts" />,
    'analytics': <Analytics key="analytics" />,
    'activity': <Activity key="activity" />,
    'edge-cases': <EdgeCases key="edge" />,
    'settings': <Settings key="settings" />
  };

  return (
    <div className="p-8 max-w-[1600px] mx-auto h-full w-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="h-full w-full"
        >
          {views[currentView]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
