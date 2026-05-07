'use client';

import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import React from "react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export const InteractiveButton = React.forwardRef<HTMLButtonElement, React.ComponentProps<typeof Button>>(
  ({ className, children, ...props }, ref) => {
    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);

    function handleMouseMove({ currentTarget, clientX, clientY }: React.MouseEvent) {
      const { left, top } = currentTarget.getBoundingClientRect();
      mouseX.set(clientX - left);
      mouseY.set(clientY - top);
    }

    return (
      <Button
        ref={ref}
        onMouseMove={handleMouseMove}
        className={cn("relative overflow-hidden group transition-all hover:scale-105 active:scale-95", className)}
        {...props}
      >
        <motion.div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-0 mix-blend-overlay"
          style={{
            background: useMotionTemplate`
              radial-gradient(
                80px circle at ${mouseX}px ${mouseY}px,
                rgba(255, 255, 255, 0.9),
                transparent 80%
              )
            `
          }}
        />
        <span className="relative z-10 flex items-center">{children}</span>
      </Button>
    );
  }
);

InteractiveButton.displayName = "InteractiveButton";
