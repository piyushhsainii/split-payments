'use client';

import { motion } from "motion/react";
import { ArrowUpRight, ArrowDownRight, Wallet, Activity, ArrowRightLeft, Users, Zap } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { name: 'Mon', amount: 120 },
  { name: 'Tue', amount: 300 },
  { name: 'Wed', amount: 200 },
  { name: 'Thu', amount: 450 },
  { name: 'Fri', amount: 380 },
  { name: 'Sat', amount: 590 },
  { name: 'Sun', amount: 620 },
];

export function Overview() {
  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="flex flex-col lg:flex-row gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 rounded-[24px] bg-gradient-to-br from-sys-bg to-sys-bg-alt border border-sys-gray/10 p-8 shadow-xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#D9FF3F]/5 rounded-full blur-[100px] pointer-events-none" />

          <div className="relative z-10 flex flex-col justify-between h-full space-y-8">
            <div>
              <h2 className="text-sys-muted text-sm uppercase tracking-widest font-mono mb-2">Net Balance</h2>
              <div className="flex items-end gap-4">
                <span className="text-5xl font-medium tracking-tight text-sys-text">$4,850.00</span>
                <span className="flex items-center text-[#77D8B0] text-sm mb-2 font-mono py-1 px-2 bg-[#77D8B0]/10 rounded-md">
                  <ArrowUpRight className="w-3 h-3 mr-1" /> +12%
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-sys-gray/5">
              <div>
                <span className="text-sys-muted text-xs font-mono mb-1 block">Owed to you</span>
                <span className="text-xl text-sys-text font-medium">$5,200.00</span>
              </div>
              <div>
                <span className="text-sys-muted text-xs font-mono mb-1 block">You owe</span>
                <span className="text-xl text-sys-text font-medium">$350.00</span>
              </div>
              <div>
                <span className="text-sys-muted text-xs font-mono mb-1 block">Pending Settlement</span>
                <span className="text-xl text-[#D9FF3F] font-medium">$1,200.00</span>
              </div>
              <div>
                <span className="text-sys-muted text-xs font-mono mb-1 block">30d Volume</span>
                <span className="text-xl text-sys-text font-medium">$12,450.00</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Action Quick Links */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full lg:w-[320px] rounded-[24px] bg-sys-bg border border-sys-gray/10 p-4 shadow-xl flex flex-col gap-2"
        >
          <button className="flex items-center gap-4 p-4 rounded-xl hover:bg-sys-gray/5 transition-colors group text-left">
            <div className="w-10 h-10 rounded-full bg-[#D9FF3F]/10 flex items-center justify-center text-[#D9FF3F] group-hover:scale-110 transition-transform">
              <Zap className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="text-sys-text text-sm font-medium">Settle Balances</div>
              <div className="text-sys-muted text-xs mt-0.5">3 active groups ready</div>
            </div>
          </button>
          <button className="flex items-center gap-4 p-4 rounded-xl hover:bg-sys-gray/5 transition-colors group text-left">
            <div className="w-10 h-10 rounded-full bg-[#00E5FF]/10 flex items-center justify-center text-[#00E5FF] group-hover:scale-110 transition-transform">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="text-sys-text text-sm font-medium">Payout USDC</div>
              <div className="text-sys-muted text-xs mt-0.5">Withdraw to Phantom</div>
            </div>
          </button>
          <button className="flex items-center gap-4 p-4 rounded-xl hover:bg-sys-gray/5 transition-colors group text-left">
            <div className="w-10 h-10 rounded-full bg-sys-gray/10 flex items-center justify-center text-sys-text group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="text-sys-text text-sm font-medium">New Group</div>
              <div className="text-sys-muted text-xs mt-0.5">Start splitting expenses</div>
            </div>
          </button>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 rounded-[24px] bg-sys-bg border border-sys-gray/10 p-6 shadow-xl"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sys-text font-medium">Settlement Volume</h3>
            <select className="bg-transparent border border-sys-gray/10 text-sm text-sys-muted rounded-lg px-3 py-1.5 focus:outline-none focus:border-sys-gray/30">
              <option>Last 7 days</option>
              <option>Last 30 days</option>
            </select>
          </div>
          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D9FF3F" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#D9FF3F" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="grey" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="grey" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#111612', border: '1px solid rgba(231, 231, 226, 0.1)', borderRadius: '12px', color: '#F7F8F4' }}
                  itemStyle={{ color: '#D9FF3F' }}
                />
                <Area type="monotone" dataKey="amount" stroke="#D9FF3F" strokeWidth={2} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Live Feed */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="rounded-[24px] bg-sys-bg border border-sys-gray/10 p-6 shadow-xl flex flex-col"
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sys-text font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#77D8B0]" />
              Live Network
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 no-scrollbar">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between group cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-sys-gray/5 border border-sys-gray/10 flex items-center justify-center">
                    <ArrowRightLeft className="w-3.5 h-3.5 text-sys-text group-hover:text-[#D9FF3F] transition-colors" />
                  </div>
                  <div>
                    <div className="text-sm text-sys-text">Settled with Alice</div>
                    <div className="text-xs text-sys-muted font-mono">Tx: 4xk...9fa</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-[#77D8B0]">+$45.00</div>
                  <div className="text-[10px] text-sys-muted font-mono">Just now</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

