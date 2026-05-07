'use client';

import { motion } from "motion/react";
import { CheckCircle2, XCircle } from "lucide-react";

const traditional = [
  "Bank transfers across borders",
  "2–5 day clearing wait times",
  "3–5% hidden FX fees",
  "Manual spreadsheet tracking",
  "O(N²) debt relationships"
];

const modern = [
  "Global Dodo Checkout",
  "Instant USDC settlement",
  "Near-zero network fees (~$0.001)",
  "Automatic balance simplification",
  "Minimum required settlements"
];

export function Comparison() {
  return (
    <section className="py-32 relative z-10 bg-sys-bg">
      <div className="container px-6 max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-4">
            The old way is broken.
          </h2>
          <p className="text-sys-muted text-lg">
            Say goodbye to spreadsheets and bank fees.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12">
          {/* Traditional */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="p-8 rounded-[32px] border border-sys-gray bg-white shadow-sm"
          >
            <div className="mb-8">
              <span className="text-sm font-medium text-sys-muted uppercase tracking-widest">Traditional</span>
            </div>
            <ul className="space-y-6 text-sys-muted">
              {traditional.map((item, i) => (
                <li key={i} className="flex gap-4 items-start">
                  <XCircle className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
                  <span className="leading-snug">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Split */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-8 rounded-[32px] border border-brand-neon bg-white shadow-xl relative overflow-hidden"
          >
            {/* Subtle glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-accent-lavender blur-[80px] rounded-full pointer-events-none" />

            <div className="mb-8 relative z-10">
              <span className="text-sm font-medium text-sys-text shadow-sm uppercase tracking-widest">Split + Solana</span>
            </div>
            <ul className="space-y-6 text-sys-text relative z-10">
              {modern.map((item, i) => (
                <li key={i} className="flex gap-4 items-start">
                  <CheckCircle2 className="w-5 h-5 text-ui-green shrink-0 mt-0.5" />
                  <span className="leading-snug font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
