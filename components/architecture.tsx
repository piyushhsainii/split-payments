'use client';

import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";

export function Architecture() {
  return (
    <section id="architecture" className="py-32 relative z-10 bg-sys-bg">
      <div className="container px-6 max-w-5xl mx-auto">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
            Institutional-grade infrastructure.
          </h2>
          <p className="text-sys-muted text-lg font-light leading-relaxed">
            By leveraging Dodo Payments for fiat on-ramping and Solana for settlement,
            Split entirely bypasses the traditional SWIFT banking system.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center space-y-4">
          <Layer title="Frontend" desc="React / Next.js / Supabase" delay={0} />
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            whileInView={{ height: 40, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            className="w-px bg-sys-gray"
          />
          <Layer title="Dodo Payments API" desc="Fiat Checkout & Vaulting" delay={0.3} active />
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            whileInView={{ height: 40, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            viewport={{ once: true }}
            className="w-px bg-sys-gray"
          />
          <Layer title="Solana RPCs" desc="On-chain Settlement" delay={0.6} />
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            whileInView={{ height: 40, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.8 }}
            viewport={{ once: true }}
            className="w-px bg-sys-gray"
          />
          <Layer title="User Wallets" desc="Instant USDC Delivery" delay={0.9} active />
        </div>
      </div>
    </section>
  );
}

function Layer({ title, desc, delay, active }: { title: string, desc: string, delay: number, active?: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={`w-full max-w-md p-6 rounded-2xl border ${active ? 'border-brand-neon bg-accent-mint shadow-md' : 'border-sys-gray bg-white shadow-sm'} text-center relative overflow-hidden`}
    >
      {active && <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent animate-pulse" />}
      <h3 className={`text-lg font-medium tracking-tight mb-1 relative z-10 text-sys-text`}>{title}</h3>
      <p className="text-sm text-sys-muted font-mono relative z-10">{desc}</p>
    </motion.div>
  );
}
