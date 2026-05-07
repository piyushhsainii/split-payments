'use client';

import {
  motion,
  useScroll,
  useTransform,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "motion/react";
import { useRef } from "react";
import { InteractiveButton } from "./interactive-button";
import { ArrowRight, Play } from "lucide-react";
import Link from "next/link";

export function Hero() {
  const containerRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Smooth scroll transforms
  const rawYText = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const rawYBg = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const rawOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);

  const yText = useSpring(rawYText, {
    stiffness: 120,
    damping: 30,
    mass: 0.5,
  });

  const yBg = useSpring(rawYBg, {
    stiffness: 120,
    damping: 30,
    mass: 0.5,
  });

  const opacity = useSpring(rawOpacity, {
    stiffness: 120,
    damping: 30,
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({
    currentTarget,
    clientX,
    clientY,
  }: React.MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();

    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <section
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[95vh] flex items-center justify-center pt-32 pb-20 overflow-hidden group bg-brand-white"
    >
      {/* Ambient background glow */}
      <motion.div
        style={{ y: yBg }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[700px] bg-accent-mint blur-[70px] rounded-full pointer-events-none opacity-50 will-change-transform transform-gpu"
      />

      {/* Mouse follow glow */}
      <motion.div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 will-change-transform"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              500px circle at ${mouseX}px ${mouseY}px,
              rgba(255,255,255,0.35),
              transparent 75%
            )
          `,
        }}
      />

      <div className="container px-6 relative z-10 flex flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{ y: yText, opacity }}
          className="max-w-4xl flex flex-col items-center will-change-transform transform-gpu"
        >
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-brand-gray text-xs font-medium text-brand-muted mb-8 backdrop-blur-sm shadow-sm">
            <span className="w-2 h-2 rounded-full bg-ui-green animate-pulse" />
            Live on Dodo Payments + Solana
          </div>

          {/* Heading */}
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-medium tracking-tight text-brand-black leading-[1.05] mb-6">
            Split expenses globally.
            <br className="hidden md:block" />
            <span className="text-brand-muted">
              Settle instantly.
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-slate-700 max-w-2xl mb-12 font-light leading-relaxed">
            The modern Splitwise for remote teams, travelers, and global friends.
            Powered by Dodo Payments and Solana network with ~
            <span className="text-brand-black font-medium">
              $0.001
            </span>{" "}
            fees and{" "}
            <span className="text-brand-black font-medium">
              &lt;30s
            </span>{" "}
            settlement.
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center">
            <Link href='/dashboard' >
              <InteractiveButton className="w-full sm:w-auto bg-brand-neon shadow-md shadow-black/20 text-brand-black hover:bg-[#cbf13a] h-12 px-8 rounded-full text-base font-medium transition-all duration-300">
                Start Settling
                <ArrowRight className="w-4 h-4 ml-2" />
              </InteractiveButton>
            </Link>

            <InteractiveButton
              variant="outline"
              className="w-full sm:w-auto bg-transparent border-brand-gray text-brand-black hover:bg-brand-gray/50 h-12 px-8 rounded-full text-base font-medium transition-all duration-300"
            >
              <Play className="w-4 h-4 mr-2" />
              Watch Demo
            </InteractiveButton>
          </div>
        </motion.div>

        {/* Floating mock UI */}
        <motion.div
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 1,
            delay: 0.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="mt-24 relative w-full max-w-5xl aspect-[21/9] bg-white border border-brand-gray rounded-2xl shadow-xl overflow-hidden will-change-transform transform-gpu"
        >
          {/* Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-brand-white to-transparent" />

          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gray to-transparent" />

          {/* Card */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{
              duration: 6,
              ease: "easeInOut",
              repeat: Infinity,
            }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] bg-white border border-brand-gray p-6 rounded-2xl shadow-lg backdrop-blur-md will-change-transform transform-gpu"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="flex -space-x-3">
                <div className="w-8 h-8 rounded-full bg-brand-gray border-2 border-white" />
                <div className="w-8 h-8 rounded-full bg-brand-muted/30 border-2 border-white" />
              </div>

              <span className="text-xs font-medium text-ui-green bg-ui-green/10 px-2 py-1 rounded-full">
                Settled
              </span>
            </div>

            <div className="space-y-1 mb-6">
              <p className="text-sm text-brand-muted">
                Total Settlement
              </p>

              <p className="text-3xl font-medium text-brand-black">
                450.00 USDC
              </p>
            </div>

            <div className="h-2 w-full bg-brand-gray/50 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{
                  duration: 2,
                  delay: 1,
                  ease: "circOut",
                }}
                className="h-full bg-ui-green"
              />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}