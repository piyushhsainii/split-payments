'use client';

import { motion } from "motion/react";
import { CreditCard, ArrowRight, CheckCircle2, Zap, LayoutList, Server, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

export function TransactionFlow() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStep((v) => (v < 5 ? v + 1 : 0));
    }, 2500);
    return () => clearInterval(timer);
  }, []);

  const steps = [
    { id: 0, label: "User Initiates", icon: CreditCard, color: "#D9FF3F", desc: "User clicks 'Settle Up' on Split" },
    { id: 1, label: "Dodo Checkout", icon: LayoutList, color: "#2F6BFF", desc: "Dodo hosted checkout opens" },
    { id: 2, label: "Payment Success", icon: ShieldCheck, color: "#00E5FF", desc: "Card processed successfully" },
    { id: 3, label: "Webhook Fired", icon: Server, color: "#F3A9E7", desc: "Split backend receives event" },
    { id: 4, label: "Batch Trigger", icon: Zap, color: "#FFF4EB", desc: "Solana payout batch initiated" },
    { id: 5, label: "Settled on Chain", icon: CheckCircle2, color: "#77D8B0", desc: "USDC delivered to recipient" },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-20">
      <div className="text-center max-w-2xl mx-auto mb-16">
        <h2 className="text-3xl font-medium tracking-tight text-sys-text mb-4">Transaction Lifecycle</h2>
        <p className="text-sys-muted">
          Watch how Split orchestrates Dodo Payments and Solana to settle global debts instantly.
        </p>
      </div>

      <div className="relative pt-10 pb-20">
        <div className="absolute top-1/2 left-[10%] right-[10%] h-0.5 bg-sys-gray/10 -translate-y-1/2 rounded-full hidden md:block" />
        
        {/* Animated Progress Line */}
        <div className="absolute top-1/2 left-[10%] right-[10%] h-0.5 -translate-y-1/2 overflow-hidden hidden md:block">
           <motion.div 
             className="h-full bg-gradient-to-r from-transparent via-[#00E5FF] to-transparent"
             initial={{ x: '-100%' }}
             animate={{ x: `${(step / 5) * 100}%` }}
             transition={{ type: 'tween', duration: 0.5, ease: 'easeInOut' }}
             style={{ width: '100%' }}
           />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-6 gap-8 relative z-10">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const isActive = step === i;
            const isPassed = step > i;

            return (
              <div key={s.id} className="flex flex-col items-center text-center relative group">
                <motion.div 
                  initial={false}
                  animate={{ 
                    scale: isActive ? 1.2 : 1,
                    backgroundColor: isActive || isPassed ? s.color + '15' : '#0B0F0C',
                    borderColor: isActive || isPassed ? s.color + '50' : 'rgba(231,231,226,0.1)',
                  }}
                  className="w-14 h-14 rounded-2xl border flex items-center justify-center mb-6 relative z-10 transition-colors shadow-2xl backdrop-blur-md"
                >
                  <Icon className="w-6 h-6 transition-colors" style={{ color: isActive || isPassed ? s.color : '#7B7F7A' }} />
                  
                  {isActive && (
                    <motion.div 
                      layoutId="pulse"
                      className="absolute inset-0 rounded-2xl border-2"
                      style={{ borderColor: s.color }}
                      initial={{ opacity: 0.8, scale: 1 }}
                      animate={{ opacity: 0, scale: 1.5 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                </motion.div>
                
                <h4 className="text-sm font-medium text-sys-text mb-1">{s.label}</h4>
                <p className="text-xs text-sys-muted font-mono opacity-0 md:opacity-100 group-hover:opacity-100 transition-opacity absolute top-[110%] w-32 border border-sys-gray/10 bg-sys-bg-alt p-2 rounded-lg">
                  {s.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-[24px] bg-sys-bg border border-sys-gray/10 shadow-xl overflow-hidden mt-12 grid grid-cols-1 md:grid-cols-2">
        <div className="p-8 border-r border-sys-gray/5 flex flex-col justify-center">
           <h3 className="text-xl font-medium text-sys-text mb-2">{steps[step].label}</h3>
           <p className="text-sys-muted mb-8">{steps[step].desc}</p>
           
           <div className="space-y-4">
             <div className="flex justify-between items-center text-sm">
               <span className="text-sys-muted">Session ID</span>
               <span className="text-sys-text font-mono bg-sys-gray/5 px-2 py-1 rounded">cs_test_a1b2...</span>
             </div>
             <div className="flex justify-between items-center text-sm border-t border-sys-gray/5 pt-4">
               <span className="text-sys-muted">Network Fee</span>
               <span className="text-[#D9FF3F] font-mono">0.000005 SOL</span>
             </div>
             <div className="flex justify-between items-center text-sm border-t border-sys-gray/5 pt-4">
               <span className="text-sys-muted">Status</span>
               <span className={`font-mono font-medium ${step === 5 ? 'text-[#77D8B0]' : 'text-[#FFF4EB]'}`}>
                 {step === 5 ? 'FINALIZED' : 'PROCESSING'}
               </span>
             </div>
           </div>
        </div>
        <div className="bg-sys-bg-alt p-8 font-mono text-xs text-sys-muted overflow-hidden relative">
          <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-b from-sys-bg-alt to-transparent z-10" />
          <motion.div 
            className="flex flex-col gap-2 relative z-0"
            initial={{ y: 20 }}
            animate={{ y: -step * 25 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            {steps.map((s, i) => (
              <div key={i} className={`p-2 rounded w-full flex items-center transition-colors ${step === i ? 'bg-[#00E5FF]/10 text-[#00E5FF]' : ''}`}>
                <span className="opacity-50 w-16">[{new Date().toISOString().split('T')[1].slice(0,-1)}]</span>
                <span>{`[${s.id}] -> `}{s.label.toUpperCase().replace(' ', '_')}</span>
              </div>
            ))}
          </motion.div>
          <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-sys-bg-alt to-transparent z-10" />
        </div>
      </div>
    </div>
  );
}
