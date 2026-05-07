'use client';

import { motion } from "motion/react";
import { Users, Plus, Calculator, Zap } from "lucide-react";

export function HowItWorks() {
  const steps = [
    {
      title: "Create Group",
      description: "Start a group for your trip, flat, or team. Invite via link.",
      icon: <Users className="w-6 h-6 text-ui-blue" />
    },
    {
      title: "Add Expenses",
      description: "Log bills in any fiat currency. We track conversion rates.",
      icon: <Plus className="w-6 h-6 text-ui-blue" />
    },
    {
      title: "Auto-Calculate",
      description: "Our algorithm simplifies shared debts instantly.",
      icon: <Calculator className="w-6 h-6 text-ui-blue" />
    },
    {
      title: "Settle Instantly",
      description: "Check out with Dodo. Receive USDC on Solana.",
      icon: <Zap className="w-6 h-6 text-ui-blue" />
    }
  ];

  return (
    <section id="how-it-works" className="py-32 relative z-10 bg-sys-bg border-y border-sys-gray">
      <div className="container px-6 max-w-6xl mx-auto">
        <div className="text-center mb-20 max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
            Four steps to zero balance.
          </h2>
          <p className="text-sys-muted text-lg font-light leading-relaxed">
            A frictionless flow designed to remove the tension from shared expenses.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-8">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative"
            >
              <div className="w-12 h-12 rounded-2xl bg-accent-sky border border-blue-100 flex items-center justify-center mb-6 backdrop-blur-sm shadow-sm">
                {step.icon}
              </div>
              <h3 className="text-xl font-medium text-sys-text mb-3 tracking-tight">{step.title}</h3>
              <p className="text-sys-muted text-sm leading-relaxed">{step.description}</p>

              {/* Connector line for large screens */}
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-6 left-16 right-0 h-px bg-gradient-to-r from-sys-gray to-transparent pointer-events-none" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
