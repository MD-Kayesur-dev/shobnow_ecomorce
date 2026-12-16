import React, { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

const REVEAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Observes a product section and flips visible when the section enters the viewport.
 */
export function useSectionViewportReveal() {
  const sectionRef = useRef<HTMLElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const isInView = useInView(sectionRef, {
    once: false,
    margin: "-80px 0px -80px 0px",
  });
  return {
    sectionRef,
    shouldReduceMotion: Boolean(shouldReduceMotion),
    isVisible: Boolean(shouldReduceMotion) || isInView,
  };
}

interface RevealCardProps {
  index: number;
  columns?: number;
  visible?: boolean;
  className?: string;
  children: React.ReactNode;
}

/**
 * Smoothly animates a product card upward from the bottom when revealed.
 * Pass `visible` to synchronize with a parent section's viewport entry, or omit it for per-card scroll reveal.
 */
export const ProductRevealCard: React.FC<RevealCardProps> = ({
  index,
  columns = 5,
  visible,
  className = "",
  children,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const delay = (index % Math.max(1, columns)) * 0.06;
  const hiddenState = { opacity: 0, y: 52, scale: 0.96 };
  const shownState = { opacity: 1, y: 0, scale: 1 };

  if (visible !== undefined) {
    return (
      <motion.div
        initial={shouldReduceMotion ? false : hiddenState}
        animate={shouldReduceMotion || visible ? shownState : hiddenState}
        transition={{
          duration: visible ? 0.58 : 0.2,
          delay: visible ? Math.min(index, 9) * 0.055 : 0,
          ease: REVEAL_EASE,
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={shouldReduceMotion ? false : hiddenState}
      whileInView={shouldReduceMotion ? undefined : shownState}
      viewport={{ once: false, amount: 0.12 }}
      transition={{
        duration: 0.55,
        delay,
        ease: REVEAL_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
