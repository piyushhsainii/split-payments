'use client';

import { Search, Bell, Activity, Plus } from "lucide-react";
import { useDashboardStore } from "./store";
import { ThemeToggle } from "@/components/theme-toggle";

export function TopNavbar() {
  const currentView = useDashboardStore(s => s.currentView);

  const titleMap: Record<string, string> = {
    'overview': 'Overview',
    'groups': 'Groups',
    'expenses': 'Expenses',
    'balance-engine': 'Balance Engine',
    'settlements': 'Settlements',
    'live-transaction': 'Live Transactions',
    'payouts': 'Payouts',
    'analytics': 'Analytics',
    'activity': 'Activity Feed',
    'edge-cases': 'Edge Cases',
    'settings': 'Settings',
  };

  return (
    <header className="h-16 px-8 border-b border-sys-gray/10 bg-sys-bg/80 backdrop-blur-md flex items-center justify-between shrink-0 sticky top-0 z-10">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-medium tracking-tight text-sys-text">{titleMap[currentView]}</h1>

        <div className="hidden md:flex items-center gap-2 px-3 h-8 bg-sys-gray/5 border border-sys-gray/10 rounded-md text-sys-muted text-sm">
          <Search className="w-4 h-4" />
          <span>Search command...</span>
          <div className="ml-4 flex items-center gap-1 font-mono text-xs opacity-60">
            <kbd className="px-1.5 py-0.5 rounded bg-sys-gray/10">⌘</kbd>
            <kbd className="px-1.5 py-0.5 rounded bg-sys-gray/10">K</kbd>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* Network Status */}
        <div className="hidden sm:flex items-center gap-3 text-xs font-mono pr-4 border-r border-sys-gray/10">
          <div className="flex items-center gap-1.5 text-[#77D8B0]">
            <div className="w-2 h-2 rounded-full border border-[#77D8B0] flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-[#77D8B0] animate-pulse" />
            </div>
            Dodo Status
          </div>
          <div className="flex items-center gap-1.5 text-[#EEE9FF]">
            <Activity className="w-3.5 h-3.5" />
            Solana Mainnet
          </div>
        </div>

        <button className="relative w-8 h-8 rounded-full border border-sys-gray/10 flex items-center justify-center text-sys-muted hover:text-sys-text hover:bg-sys-gray/10 transition-colors">
          <Bell className="w-4 h-4" />
          <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-[#D9FF3F] rounded-full border border-sys-bg" />
        </button>

        <div className="flex items-center gap-3 pl-2">
          <div className="flex flex-col items-end">
            <span className="text-sm border border-sys-gray/10 bg-sys-gray/5 px-2 py-0.5 rounded text-sys-text font-medium font-mono">1,240.50 USDC</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#00E5FF] to-[#2F6BFF] p-[2px] cursor-pointer">
            <div className="w-full h-full rounded-full bg-sys-bg border-2 border-transparent relative overflow-hidden">
              <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Felix&backgroundColor=transparent" className="w-full h-full object-cover scale-150" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
