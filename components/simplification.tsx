'use client';

import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export function Simplification() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const yBg = useTransform(scrollYProgress, [0, 1], [150, -150]);

  return (
    <section id="simplification" ref={containerRef} className="py-32 relative z-10 bg-sys-bg overflow-hidden">
      <motion.div
        style={{ y: yBg }}
        className="absolute top-[20%] left-[-10%] w-[800px] h-[800px] bg-accent-sky/50 blur-[120px] rounded-[100%] pointer-events-none opacity-40"
      />
      <div className="container px-6 max-w-5xl mx-auto relative z-10">
        <div className="text-center mb-24 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-medium tracking-tight text-sys-text mb-6">
            Smart debt simplification.
          </h2>
          <p className="text-sys-muted text-lg font-light leading-relaxed">
            Naive expense splitting creates dozens of redundant payments.
            Split calculates the net balances to reduce the entire group into the minimum required settlements.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
          {/* Before: Messy Graph */}
          <div className="relative aspect-square max-w-md mx-auto w-full">
            <span className="absolute -top-10 left-0 text-sm font-medium tracking-widest text-sys-muted uppercase">Without Split</span>
            <div className="absolute inset-0 border border-sys-gray rounded-full flex items-center justify-center bg-white">
              <div className="relative w-3/4 h-3/4">
                {/* Nodes */}
                <Node id="A" pos="top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                <Node id="B" pos="bottom-0 right-0 translate-x-1/2 translate-y-1/2" />
                <Node id="C" pos="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />

                {/* Edges - Messy */}
                <AnimatedEdge start="A" end="B" delay={0} />
                <AnimatedEdge start="A" end="C" delay={0.5} />
                <AnimatedEdge start="B" end="A" delay={1} />
                <AnimatedEdge start="B" end="C" delay={1.5} />
                <AnimatedEdge start="C" end="A" delay={2} />
                <AnimatedEdge start="C" end="B" delay={2.5} />
              </div>
            </div>
          </div>

          {/* After: Clean Graph */}
          <div className="relative aspect-square max-w-md mx-auto w-full">
            <span className="absolute -top-10 left-0 text-sm font-medium tracking-widest text-sys-text uppercase">With Split</span>
            <div className="absolute inset-0 border border-brand-neon rounded-full flex items-center justify-center bg-white shadow-xl">
              <div className="relative w-3/4 h-3/4">
                {/* Nodes */}
                <Node id="A" pos="top-0 left-1/2 -translate-x-1/2 -translate-y-1/2" highlight />
                <Node id="B" pos="bottom-0 right-0 translate-x-1/2 translate-y-1/2" />
                <Node id="C" pos="bottom-0 left-0 -translate-x-1/2 translate-y-1/2" />

                {/* Edges - Clean */}
                <AnimatedEdge start="B" end="A" delay={0} label="Pays $40" active />
                <AnimatedEdge start="C" end="A" delay={0.5} label="Pays $20" active />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Node({ id, pos, highlight }: { id: string, pos: string, highlight?: boolean }) {
  return (
    <div className={`absolute ${pos} w-12 h-12 rounded-full border border-sys-gray flex items-center justify-center bg-sys-bg z-20 shadow-sm ${highlight ? 'ring-2 ring-brand-neon' : ''}`}>
      <span className="text-sys-text font-medium text-sm">{id}</span>
    </div>
  );
}

// A simple abstraction for visualization lines.
function AnimatedEdge({ start, end, delay, label, active }: { start: string, end: string, delay: number, label?: string, active?: boolean }) {
  // Hardcoded SVG line positions for demonstration
  let p1 = "50%, 0%";
  let p2 = "100%, 100%";
  let x1 = 150; let y1 = 0; let x2 = 300; let y2 = 300;

  if (start === "A" && end === "B") { x1 = 150; y1 = 0; x2 = 300; y2 = 300; }
  else if (start === "A" && end === "C") { x1 = 150; y1 = 0; x2 = 0; y2 = 300; }
  else if (start === "B" && end === "C") { x1 = 300; y1 = 300; x2 = 0; y2 = 300; }
  else if (start === "B" && end === "A") { x1 = 300; y1 = 300; x2 = 150; y2 = 0; }
  else if (start === "C" && end === "A") { x1 = 0; y1 = 300; x2 = 150; y2 = 0; }
  else if (start === "C" && end === "B") { x1 = 0; y1 = 300; x2 = 300; y2 = 300; }

  return (
    <svg className="absolute inset-0 w-full h-full pb-4 overflow-visible z-10 pointer-events-none" viewBox="0 0 300 300">
      <defs>
        <marker id={`arrowTop-${delay}`} markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
          <polygon points="0 0, 6 3, 0 6" fill={active ? "var(--color-ui-blue)" : "#cbd5e1"} />
        </marker>
      </defs>
      <motion.line
        x1={x1} y1={y1} x2={x2} y2={y2}
        stroke={active ? "var(--color-ui-blue)" : "#cbd5e1"}
        strokeWidth={active ? 2 : 1}
        strokeDasharray={active ? "none" : "4 4"}
        initial={{ pathLength: 0, opacity: 0 }}
        whileInView={{ pathLength: 1, opacity: active ? 1 : 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay }}
        markerEnd={`url(#arrowTop-${delay})`}
      />
      {label && (
        <motion.text
          x={(x1 + x2) / 2}
          y={(y1 + y2) / 2}
          fill="var(--color-sys-muted)"
          fontSize="12"
          textAnchor="middle"
          dy="-10"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: delay + 0.5 }}
        >
          {label}
        </motion.text>
      )}
    </svg>
  );
}
