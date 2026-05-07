'use client';

import { Plus, Receipt, Download, FileText } from "lucide-react";
import { motion } from "motion/react";

export function Expenses() {
  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <button className="px-4 py-2 bg-[#D9FF3F] text-sys-bg text-sm font-medium rounded-lg flex items-center gap-2 hover:bg-[#cbf13a] transition-colors">
          <Plus className="w-4 h-4" /> Add Expense
        </button>
        <button className="px-3 py-2 bg-sys-bg border border-sys-gray/10 text-sys-muted text-sm font-medium rounded-lg flex items-center gap-2 hover:bg-sys-gray/5 transition-colors">
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-4 rounded-[20px] bg-sys-bg border border-sys-gray/10 hover:border-sys-gray/20 transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-sys-gray/5 flex items-center justify-center group-hover:bg-sys-gray/10 transition-colors">
                  <Receipt className="w-5 h-5 text-sys-text" />
                </div>
                <div>
                  <div className="text-sys-text font-medium">Sushi Dinner</div>
                  <div className="text-sm text-sys-muted">Paid by you • Split equally</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-medium text-sys-text">$120.50</div>
                <div className="text-xs text-sys-muted font-mono mt-1">Oct 24, 2024</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="p-6 rounded-[24px] bg-sys-bg-alt border border-sys-gray/10">
            <h3 className="text-sys-text font-medium mb-4 flex items-center gap-2"><FileText className="w-4 h-4"/> Recent Receipt</h3>
            <div className="aspect-[3/4] rounded-xl bg-sys-bg border border-sys-gray/5 flex items-center justify-center relative overflow-hidden group cursor-pointer hover:border-sys-gray/20 transition-all">
              <div className="absolute inset-0 bg-gradient-to-t from-sys-bg via-transparent to-transparent opacity-50" />
              <img src="https://images.unsplash.com/photo-1554652233-a178ba7df41d?w=400&q=80" alt="Receipt" className="w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity grayscale" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
