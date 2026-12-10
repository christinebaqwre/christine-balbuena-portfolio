import type { PointerEvent as ReactPointerEvent } from 'react';

export const portfolioEase = [0.16, 1, 0.3, 1] as const;

export const staggerReveal = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.02,
      staggerChildren: 0.045,
    },
  },
};

export const riseReveal = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: portfolioEase },
  },
};

export function trackPointerSpotlight(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;

  const { currentTarget } = event;
  const bounds = currentTarget.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;

  const x = Math.min(100, Math.max(0, ((event.clientX - bounds.left) / bounds.width) * 100));
  const y = Math.min(100, Math.max(0, ((event.clientY - bounds.top) / bounds.height) * 100));

  currentTarget.style.setProperty('--spotlight-x', `${x.toFixed(1)}%`);
  currentTarget.style.setProperty('--spotlight-y', `${y.toFixed(1)}%`);
  currentTarget.style.setProperty('--tilt-x', `${((50 - y) * 0.035).toFixed(2)}deg`);
  currentTarget.style.setProperty('--tilt-y', `${((x - 50) * 0.035).toFixed(2)}deg`);
}

export function resetPointerSpotlight(event: ReactPointerEvent<HTMLElement>) {
  if (event.pointerType !== 'mouse') return;

  const { currentTarget } = event;
  currentTarget.style.setProperty('--spotlight-x', '50%');
  currentTarget.style.setProperty('--spotlight-y', '50%');
  currentTarget.style.setProperty('--tilt-x', '0deg');
  currentTarget.style.setProperty('--tilt-y', '0deg');
}
