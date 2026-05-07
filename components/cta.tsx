'use client';

import { motion, useScroll, useTransform, useMotionTemplate, useMotionValue } from "motion/react";
import { useRef } from "react";
import { InteractiveButton } from "./interactive-button";
import { ArrowRight } from "lucide-react";

export function CTA() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"]
  });

  const yBg = useTransform(scrollYProgress, [0, 1], [150, -150]);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="py-40 relative z-10 bg-sys-bg overflow-hidden border-t border-sys-gray group"
    >
      {/* Background ambient lighting with Parallax */}
      <motion.div
        style={{ y: yBg }}
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-accent-peach/80 blur-[120px] rounded-[100%] pointer-events-none translate-y-1/2"
      />

      {/* Mouse follow flare */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 mix-blend-overlay"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              600px circle at ${mouseX}px ${mouseY}px,
              rgba(255, 244, 235, 0.5),
              transparent 80%
            )
          `
        }}
      />

      <div className="container px-6 max-w-4xl mx-auto text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl md:text-6xl font-medium tracking-tight text-sys-text mb-6">
            Global expense settlement<br className="hidden md:block" /> finally feels instant.
          </h2>
          <p className="text-lg md:text-xl text-sys-muted max-w-2xl mx-auto mb-12 font-light">
            Built for modern internet-native teams. Open source and ready to deploy.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
            <InteractiveButton className="w-full sm:w-auto bg-brand-neon text-sys-text hover:opacity-90 h-12 px-8 rounded-full text-base font-medium">
              Start Settling
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </InteractiveButton>
            <InteractiveButton variant="outline" className="w-full sm:w-auto bg-transparent border-sys-gray text-sys-text hover:bg-sys-gray/20 h-12 px-8 rounded-full text-base font-medium">
              View GitHub
            </InteractiveButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
