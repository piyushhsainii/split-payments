'use client';

import { useDashboardStore, ViewType } from "./store";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, Receipt, GitMerge,
  ArrowRightLeft, Activity, Wallet, BarChart3,
  Settings, AlertCircle, ChevronsLeft, ChevronsRight
} from "lucide-react";

const NAV_ITEMS: { id: ViewType; label: string; icon: any }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'groups', label: 'Groups', icon: Users },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'balance-engine', label: 'Balance Engine', icon: GitMerge },
  { id: 'settlements', label: 'Settlements', icon: ArrowRightLeft },
  { id: 'live-transaction', label: 'Live Tx', icon: Activity },
  { id: 'payouts', label: 'Payouts', icon: Wallet },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'edge-cases', label: 'Edge Cases', icon: AlertCircle },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const { currentView, setView, isSidebarCollapsed, setSidebarCollapsed } = useDashboardStore();

  return (
    <motion.aside
      animate={{ width: isSidebarCollapsed ? 80 : 280 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-full border-r border-sys-gray/10 bg-sys-bg flex flex-col pt-6 pb-6 relative z-20 shrink-0"
    >  <Link href={'/'}>
        <div className="px-6 flex items-center h-10 mb-8 overflow-hidden pointer-events-none">
          <div className="w-8 h-8 rounded-lg bg-[#D9FF3F] flex items-center justify-center shrink-0 shadow-[0_0_15px_rgba(217,255,63,0.3)]">
            <div className="w-3 h-3 bg-sys-bg rounded-sm" />
          </div>
          <AnimatePresence>
            {!isSidebarCollapsed && (

              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="ml-3 font-medium text-lg tracking-tight shrink-0 whitespace-nowrap text-sys-text"
              >
                Split
              </motion.span>

            )}
          </AnimatePresence>
        </div>
      </Link>

      <div className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">
        {NAV_ITEMS.map((item) => {
          const isActive = currentView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                "relative w-full flex items-center h-10 px-3 rounded-lg text-sm font-medium transition-all group outline-none",
                isActive
                  ? "text-sys-text"
                  : "text-sys-muted hover:text-sys-gray"
              )}
            >
              <div className="relative z-10 flex items-center min-w-[24px]">
                <Icon className={cn("w-[18px] h-[18px] transition-colors", isActive ? "text-[#D9FF3F]" : "group-hover:text-sys-text")} />
              </div>

              <AnimatePresence>
                {!isSidebarCollapsed && (
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="ml-3 truncate z-10 whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>

              {isActive && (
                <motion.div
                  layoutId="sidebar-bg"
                  className="absolute inset-0 bg-sys-gray/10 rounded-lg pointer-events-none"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="px-5 mt-auto pt-4 border-t border-sys-gray/10">
        <button
          onClick={() => setSidebarCollapsed(!isSidebarCollapsed)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-sys-muted hover:text-sys-text hover:bg-sys-gray/10 transition-colors mx-auto"
        >
          {isSidebarCollapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
        </button>
      </div>
    </motion.aside>
  );
}

// Ensure AnimatePresence is imported
import { AnimatePresence } from "motion/react"; import Link from "next/link";

