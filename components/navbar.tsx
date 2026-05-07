'use client';

import { motion } from "motion/react";
import Link from "next/link";
import { InteractiveButton } from "./interactive-button";

export function Navbar() {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between backdrop-blur-md bg-sys-bg/80 border-b border-sys-gray"
    >
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 bg-brand-neon rounded flex items-center justify-center">
          <div className="w-3 h-3 bg-sys-text rounded-sm" />
        </div>
        <span className="text-sys-text font-medium tracking-tight text-lg">Split</span>
      </div>

      <div className="hidden md:flex items-center gap-8 text-sm text-sys-muted">
        <Link href="#how-it-works" className="hover:text-sys-text transition-colors">How it Works</Link>
        <Link href="#simplification" className="hover:text-sys-text transition-colors">Smart Debt</Link>
        <Link href="#architecture" className="hover:text-sys-text transition-colors">Infrastructure</Link>
      </div>

      <div className="flex items-center gap-4">
        <Link href="https://github.com/dodopayments" target="_blank" className="text-sm text-sys-muted hover:text-sys-text transition-colors hidden sm:block">
          Developers
        </Link>
        <Link href="/login" className="text-sm text-sys-text font-medium hover:text-sys-muted transition-colors hidden sm:block">
          Log in
        </Link>
        <Link href="/login">
          <InteractiveButton className="bg-brand-neon text-sys-text hover:bg-[#cbf13a] rounded-full px-6 h-9 font-medium">
            Get Started
          </InteractiveButton>
        </Link>
      </div>
    </motion.nav>
  );
}
