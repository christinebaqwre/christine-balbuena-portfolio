import { motion, useReducedMotion } from 'motion/react';
import { LiquidTypographyCanvas } from './LiquidTypographyCanvas';

interface IntroSequenceProps {
  phase: 'intro' | 'transitioning' | 'done';
}

export function IntroSequence({ phase }: IntroSequenceProps) {
  const prefersReduced = useReducedMotion();

  if (phase === 'done') return null;

  const isTransitioning = phase === 'transitioning';

  return (
    <motion.div
      role="region"
      aria-label="Opening intro for Christine SP. Balbuena"
      initial={prefersReduced ? { opacity: 0.85 } : { opacity: 1 }}
      animate={{
        opacity: prefersReduced && isTransitioning ? 0 : 1,
      }}
      transition={{
        duration: prefersReduced ? 0.32 : 0.25,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={`fixed inset-0 z-40 overflow-hidden pointer-events-none select-none ${
        isTransitioning ? 'bg-transparent' : 'bg-[#FAF8F3]'
      }`}
    >
      <p className="sr-only">Christine SP. Balbuena</p>

      {/* Automatic Glossy Liquid Typography (no buttons, no cursor dependencies) */}
      <LiquidTypographyCanvas reducedMotion={!!prefersReduced} phase={phase} />
    </motion.div>
  );
}
