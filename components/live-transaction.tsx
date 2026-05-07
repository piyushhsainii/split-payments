'use client';

import { motion, AnimatePresence } from "motion/react";
import { useState, useEffect } from "react";
import { CheckCircle2, CircleDashed, Loader2 } from "lucide-react";

export function LiveTransaction() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((prev) => (prev >= 3 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="py-32 relative z-10 bg-sys-bg border-y border-sys-gray">
      <div className="container px-6 max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
        <div>
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
            Watch it settle.
          </h2>
          <p className="text-sys-muted text-lg font-light leading-relaxed mb-8">
            When a user pays their balance via debit card, Dodo Payments instantly captures the fiat and executes a smart contract to send USDC to the recipient over Solana.
          </p>

          <div className="space-y-6 relative">
            <div className="absolute left-3 top-4 bottom-4 w-px bg-sys-gray" />

            <StatusStep title="Checkout processing" desc="Dodo captures $45.00 via Apple Pay." active={step >= 0} current={step === 0} />
            <StatusStep title="Conversion to USDC" desc="Fiat instantly swapped." active={step >= 1} current={step === 1} />
            <StatusStep title="Solana Transaction" desc="Tx: 4vJ9m... signed & sent." active={step >= 2} current={step === 2} />
            <StatusStep title="Settled" desc="Recipient received 45.00 USDC." active={step >= 3} current={step === 3} />
          </div>
        </div>

        {/* Dashboard Mockup */}
        <div className="relative">
          <div className="absolute -inset-4 bg-accent-sky/20 blur-2xl rounded-[40px] pointer-events-none" />
          <div className="bg-white border border-sys-gray rounded-[32px] p-8 shadow-md relative">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-sys-gray/50">
              <span className="text-sys-text font-medium">Settlement Queue</span>
              <span className="text-xs font-mono text-sys-muted">Live</span>
            </div>

            <div className="space-y-4">
              <motion.div layout className="bg-sys-bg border border-sys-gray p-4 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-ui-green/20 text-ui-green flex items-center justify-center">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm text-sys-text font-medium">From Alice</p>
                    <p className="text-xs text-sys-muted font-mono">1 min ago</p>
                  </div>
                </div>
                <span className="font-medium text-sys-text">$120.00</span>
              </motion.div>

              <AnimatePresence mode="popLayout">
                {step < 3 ? (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="bg-sys-bg border border-sys-gray ring-1 ring-sys-gray/50 p-4 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-sys-gray/50 text-sys-text flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                      <div>
                        <p className="text-sm text-sys-text font-medium">Processing Bob</p>
                        <p className="text-xs text-sys-muted font-mono">Pending...</p>
                      </div>
                    </div>
                    <span className="font-medium text-sys-text">$45.00</span>
                  </motion.div>
                ) : (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-ui-green/10 border border-ui-green/20 p-4 rounded-xl flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-ui-green text-white flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-sm text-sys-text font-medium">From Bob</p>
                        <p className="text-xs text-ui-green font-mono">Confirmed</p>
                      </div>
                    </div>
                    <span className="font-medium text-sys-text">$45.00</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatusStep({ title, desc, active, current }: { title: string, desc: string, active: boolean, current: boolean }) {
  return (
    <div className={`flex gap-4 relative z-10 transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-40'}`}>
      <div className="mt-1">
        {current ? (
          <div className="w-6 h-6 rounded-full bg-sys-text text-sys-bg flex items-center justify-center shrink-0">
            <Loader2 className="w-3 h-3 animate-spin" />
          </div>
        ) : active ? (
          <div className="w-6 h-6 rounded-full bg-sys-text border border-sys-text text-sys-bg flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full bg-transparent border border-sys-gray text-gray-400 flex items-center justify-center shrink-0">
            <CircleDashed className="w-4 h-4" />
          </div>
        )}
      </div>
      <div>
        <h4 className={`text-sm font-medium ${active ? 'text-sys-text' : 'text-sys-muted'}`}>{title}</h4>
        <p className="text-sm text-sys-muted">{desc}</p>
      </div>
    </div>
  );
}
