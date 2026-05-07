'use client';

import { motion } from "motion/react";
import { ArrowRightLeft, CheckCircle2, Clock, XCircle, Search, Filter } from "lucide-react";

const settlements = [
  { id: 'SET-901', group: 'Tokyo Trip 2024', from: 'Bob', to: 'Alice', amount: 120.00, status: 'completed', method: 'solana', time: '2 mins ago', hash: '4xk...9fa', checkoutId: 'cs_test_123' },
  { id: 'SET-902', group: 'SF Apartment', from: 'Charlie', to: 'You', amount: 850.00, status: 'processing', method: 'dodo_fiat', time: '15 mins ago', hash: '...', checkoutId: 'cs_test_124' },
  { id: 'SET-903', group: 'Ski Weekend', from: 'You', to: 'David', amount: 45.50, status: 'completed', method: 'solana', time: '2 hours ago', hash: '8ab...2cd', checkoutId: 'cs_test_125' },
  { id: 'SET-904', group: 'Dinner Party', from: 'Eve', to: 'Frank', amount: 65.00, status: 'failed', method: 'solana', time: '1 day ago', hash: 'failed', checkoutId: 'cs_test_126' },
  { id: 'SET-905', group: 'Tokyo Trip 2024', from: 'You', to: 'Bob', amount: 200.00, status: 'completed', method: 'solana', time: '1 day ago', hash: '9mn...1xx', checkoutId: 'cs_test_127' },
];

export function Settlements() {
  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-sys-muted" />
            <input 
              type="text" 
              placeholder="Search settlements..." 
              className="pl-9 pr-4 py-2 bg-sys-bg border border-sys-gray/10 rounded-lg text-sm text-sys-text focus:outline-none focus:border-sys-gray/30 w-[240px]"
            />
          </div>
          <button className="px-3 py-2 bg-sys-bg border border-sys-gray/10 text-sys-muted text-sm font-medium rounded-lg flex items-center gap-2 hover:bg-sys-gray/5 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>
        
        <div className="flex bg-sys-bg border border-sys-gray/10 rounded-lg p-1">
          <button className="px-4 py-1.5 bg-sys-gray/10 text-sys-text text-sm font-medium rounded-md">All</button>
          <button className="px-4 py-1.5 text-sys-muted hover:text-sys-gray text-sm font-medium rounded-md transition-colors">Processing</button>
          <button className="px-4 py-1.5 text-sys-muted hover:text-sys-gray text-sm font-medium rounded-md transition-colors">Completed</button>
        </div>
      </div>

      <div className="rounded-[24px] bg-sys-bg border border-sys-gray/10 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-sys-gray/5 bg-sys-bg-alt">
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">ID</th>
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">Path</th>
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">Amount</th>
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">Status</th>
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">Network Hash</th>
                <th className="p-4 text-xs font-mono text-sys-muted uppercase tracking-wider font-medium">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sys-gray/5">
              {settlements.map((s, i) => (
                <motion.tr 
                  key={s.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-sys-gray/5 transition-colors group cursor-pointer"
                >
                  <td className="p-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-mono text-sys-text">{s.id}</span>
                      <span className="text-[10px] text-sys-muted mt-0.5">{s.checkoutId}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-sys-text font-medium w-12 truncate">{s.from}</span>
                      <ArrowRightLeft className="w-3.5 h-3.5 text-sys-muted" />
                      <span className="text-sm text-sys-text font-medium w-12 truncate">{s.to}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-medium text-sys-text">${s.amount.toFixed(2)}</span>
                  </td>
                  <td className="p-4">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="p-4">
                    <span className={`text-xs font-mono ${s.hash === 'failed' ? 'text-[#f87171]' : 'text-[#77D8B0] underline decoration-[#77D8B0]/30 underline-offset-2 hover:decoration-[#77D8B0] transition-colors cursor-pointer'}`}>
                      {s.hash}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-sys-muted">
                    {s.time}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'completed') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#77D8B0]/10 border border-[#77D8B0]/20 text-[#77D8B0] text-xs font-medium">
        <CheckCircle2 className="w-3 h-3" /> Completed
      </span>
    );
  }
  if (status === 'processing') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#D9FF3F]/10 border border-[#D9FF3F]/20 text-[#D9FF3F] text-xs font-medium">
        <Clock className="w-3 h-3" /> Processing
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[#f87171]/10 border border-[#f87171]/20 text-[#f87171] text-xs font-medium">
      <XCircle className="w-3 h-3" /> Failed
    </span>
  );
}
