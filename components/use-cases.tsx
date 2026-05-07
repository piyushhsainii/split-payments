'use client';

import { motion, useMotionValue, useMotionTemplate } from "motion/react";
import { Laptop, Plane, Home, Users } from "lucide-react";

const cases = [
  {
    title: "Remote Teams",
    desc: "Reimburse team dinners and software subscriptions without the finance department hassle. Settle cross-border instantly.",
    icon: Laptop,
    span: "col-span-1 md:col-span-2",
  },
  {
    title: "Travel Groups",
    desc: "Who paid for the Airbnb? Who bought the flight? Simplified.",
    icon: Plane,
    span: "col-span-1 md:col-span-1",
  },
  {
    title: "International Flatmates",
    desc: "Split rent and utilities across currencies easily.",
    icon: Home,
    span: "col-span-1 md:col-span-1",
  },
  {
    title: "Freelancer Collectives",
    desc: "Distribute client payments among collaborators simultaneously via Solana.",
    icon: Users,
    span: "col-span-1 md:col-span-2",
  }
];

function UseCaseCard({ c, delay }: { c: any, delay: number }) {
  const Icon = c.icon;
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      onMouseMove={handleMouseMove}
      className={`relative p-8 rounded-[32px] border border-sys-gray bg-white shadow-sm hover:shadow-md transition-all group overflow-hidden ${c.span}`}
    >
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              300px circle at ${mouseX}px ${mouseY}px,
              rgba(238, 233, 255, 0.4),
              transparent 80%
            )
          `
        }}
      />
      <div className="relative z-10">
        <div className="w-10 h-10 rounded-full bg-accent-peach flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5 text-ui-pink" />
        </div>
        <h3 className="text-xl font-medium text-sys-text mb-3">{c.title}</h3>
        <p className="text-sys-muted leading-relaxed font-light">{c.desc}</p>
      </div>
    </motion.div>
  );
}

export function UseCases() {
  return (
    <section className="py-32 relative z-10 bg-sys-bg border-t border-sys-gray">
      <div className="container px-6 max-w-6xl mx-auto">
        <div className="mb-20 grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
          <div>
            <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
              Built for the internet.
            </h2>
            <p className="text-sys-muted text-lg font-light leading-relaxed">
              Global use cases require global infrastructure.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {cases.map((c, i) => (
            <UseCaseCard key={i} c={c} delay={i * 0.1} />
          ))}
        </div>
      </div>
    </section>
  );
}
