import { motion, useReducedMotion } from 'motion/react';

interface BrandLogoProps {
  className?: string;
  animateEntrance?: boolean;
  monochrome?: boolean;
}

export function BrandLogo({
  className = 'w-8 h-8',
  animateEntrance = false,
  monochrome = false,
}: BrandLogoProps) {
  const prefersReduced = useReducedMotion();
  const shouldAnimate = animateEntrance && !prefersReduced;

  const primaryColor = '#29272C';
  const accentColor = monochrome ? '#29272C' : '#A994DC';

  return (
    <svg
      viewBox="0 0 400 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      {/* Primary Sculpted Architectural Sweep — fluid outer tension vs. sharp beveled interior */}
      <motion.path
        d="M 286 56 C 188 56 58 110 58 208 C 58 292 118 344 202 344 L 228 298 C 192 292 124 264 124 212 C 124 152 194 118 272 86 Z"
        fill={primaryColor}
        initial={
          shouldAnimate
            ? { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.35 }
            : false
        }
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Counter-Balanced Wing — nests across a continuous diagonal negative-space channel */}
      <motion.path
        d="M 156 204 C 182 152 224 122 282 116 C 322 114 342 138 342 174 C 342 208 318 228 288 238 C 318 262 334 298 338 344 L 244 344 L 272 294 C 242 264 184 242 156 204 Z"
        fill={accentColor}
        initial={
          shouldAnimate
            ? { clipPath: 'inset(0% 0% 0% 100%)', opacity: 0.35 }
            : false
        }
        animate={{ clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }}
        transition={{
          duration: 0.52,
          delay: shouldAnimate ? 0.16 : 0,
          ease: [0.22, 1, 0.36, 1],
        }}
      />
    </svg>
  );
}
