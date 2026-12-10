import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type {
  CSSProperties,
  HTMLAttributes,
  MouseEvent as ReactMouseEvent,
  ReactNode,
  RefObject,
  SVGProps,
} from 'react';
import {
  AnimatePresence,
  LazyMotion,
  animate,
  domMax,
  m,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import type { MotionValue } from 'motion/react';
import {
  ArrowRight,
  ArrowUpRight,
  Menu,
  X,
} from 'lucide-react';
import { cn } from '../../lib/utils';

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export interface NexaNavLink {
  label: string;
  href: string;
  current?: boolean;
}

export interface NexaAction {
  label: string;
  href: string;
  onClick?: (event: ReactMouseEvent<HTMLAnchorElement>) => void;
}

export interface NexaBrand {
  mark: string;
  name: string;
  sup?: string;
  href?: string;
}

export type NexaStatIcon = 'folder' | 'calendar' | 'globe';

export interface NexaStat {
  id: string;
  label: string;
  value: string;
  caption: string;
  icon?: NexaStatIcon;
}

export interface NexaTheme {
  id: string;
  label: string;
  accent: string;
  ink: string;
}

export interface NexaEye {
  id: string;
  box: [number, number, number, number];
  rest: [number, number];
  iris: number;
  outline: [number, number][];
}

export interface NexaCharacter {
  src: string;
  width: number;
  height: number;
  accentMaskSrc?: string;
  pupilSrc?: string;
  eyes?: NexaEye[];
  alt?: string;
}

export interface NexaPortrait {
  src: string;
  alt: string;
  caption?: string;
  badge?: ReactNode;
}

export interface NexaGridOptions {
  cell?: number;
  line?: number;
  reach?: number;
  glow?: number;
  fade?: number;
}

export interface NexaGazeOptions {
  x?: number;
  y?: number;
  distance?: number;
  lag?: number;
  settle?: number;
  turn?: number;
  blinkEvery?: [number, number];
  blinkLength?: number;
}

export interface NexaFigureOptions {
  height?: number;
  widthCap?: number;
  centre?: number;
  cropped?: number;
  clearance?: number;
  tabletCap?: number;
  tabletCentre?: number;
  tabletClearance?: number;
  stackedMin?: number;
  stackedMax?: number;
}

export interface NexaProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  brand?: NexaBrand;
  navLinks?: NexaNavLink[];
  status?: NexaAction;
  title?: string;
  subtitle?: string;
  description?: string;
  disciplines?: string[];
  craftLabel?: string;
  craftInterval?: number;
  primaryAction?: NexaAction;
  secondaryAction?: NexaAction;
  stats?: NexaStat[];
  greeting?: string;
  character?: NexaCharacter;
  portrait?: NexaPortrait;
  themes?: NexaTheme[];
  defaultThemeId?: string;
  grid?: NexaGridOptions;
  gaze?: NexaGazeOptions;
  figure?: NexaFigureOptions;
  displayFontFamily?: string;
  bodyFontFamily?: string;
  viewportHeight?: string;
  reducedMotion?: boolean;
}

/* -------------------------------------------------------------------------- */
/*                                  Defaults                                  */
/* -------------------------------------------------------------------------- */

const DEFAULT_THEMES: NexaTheme[] = [
  { id: 'lavender', label: 'Lavender', accent: '#c9b8f0', ink: '#29272c' },
  { id: 'violet', label: 'Violet', accent: '#a994dc', ink: '#1e1a24' },
  { id: 'sage', label: 'Sage', accent: '#c5d2b9', ink: '#29272c' },
  { id: 'rose', label: 'Rose', accent: '#e9c6cd', ink: '#29272c' },
  { id: 'butter', label: 'Butter', accent: '#f1e7b9', ink: '#29272c' },
];

const DEFAULT_GRID: Required<NexaGridOptions> = {
  cell: 72,
  line: 0.17,
  reach: 2.75,
  glow: 0.9,
  fade: 720,
};

const DEFAULT_GAZE: Required<NexaGazeOptions> = {
  x: 14,
  y: 7,
  distance: 240,
  lag: 1.05,
  settle: 1.85,
  turn: 0.1,
  blinkEvery: [2800, 6200],
  blinkLength: 150,
};

const DEFAULT_FIGURE: Required<NexaFigureOptions> = {
  height: 114,
  widthCap: 62,
  centre: 66,
  cropped: 20,
  clearance: 140,
  tabletCap: 70,
  tabletCentre: 63,
  tabletClearance: 44,
  stackedMin: 300,
  stackedMax: 520,
};

const DEFAULT_DISPLAY_FONT =
  "'Plus Jakarta Sans', var(--font-sans, ui-sans-serif), system-ui, sans-serif";
const DEFAULT_BODY_FONT =
  "'Plus Jakarta Sans', var(--font-sans, ui-sans-serif), system-ui, sans-serif";

const HINT = { gap: 12, delay: 140, zone: [0.15, 0.85] as const };
const EASE = [0.16, 1, 0.3, 1] as const;
const MAGNET = { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 } as const;

/* -------------------------------------------------------------------------- */
/*                                 Scoped CSS                                 */
/* -------------------------------------------------------------------------- */

const NEXA_CSS = `
@property --nx-accent {
  syntax: '<color>';
  inherits: true;
  initial-value: #c9b8f0;
}

@property --nx-accent-ink {
  syntax: '<color>';
  inherits: true;
  initial-value: #29272c;
}

[data-slot='nexa'] {
  --nx-nav: 64px;
  --nx-pad: 20px;
  --nx-mark: 32px;
  --nx-accent-text: color-mix(in oklab, var(--nx-accent) 46%, #29272c);
  font-family: var(--nx-font-sans);
  transition:
    --nx-accent 600ms cubic-bezier(0.16, 1, 0.3, 1),
    --nx-accent-ink 600ms cubic-bezier(0.16, 1, 0.3, 1);
}

.dark [data-slot='nexa'],
[data-theme='dark'] [data-slot='nexa'] {
  --nx-accent-text: var(--nx-accent);
}

@media (min-width: 640px) {
  [data-slot='nexa'] {
    --nx-nav: 72px;
    --nx-pad: 32px;
    --nx-mark: 36px;
  }
}

[data-slot='nexa'][data-nav='off'] {
  --nx-nav: 0px;
}

[data-slot='nexa'] .nx-display {
  font-family: var(--nx-font-display);
}

[data-slot='nexa'] .nx-accent-text {
  color: var(--nx-accent-text);
}

/* ---------- Nav ---------- */

[data-slot='nexa'] .nx-nav {
  background-color: color-mix(in oklab, var(--color-background) 65%, transparent);
  border-bottom: 1px solid var(--color-border);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  transition: background-color 300ms ease;
}

[data-slot='nexa'] .nx-nav.is-solid {
  background-color: color-mix(in oklab, var(--color-background) 90%, transparent);
}

/* ---------- Hero shell ---------- */

[data-slot='nexa'] .nx-hero {
  min-height: calc(var(--nx-vh, 100dvh) - var(--nx-nav));
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-hero {
    height: calc(var(--nx-vh, 100dvh) - var(--nx-nav));
    min-height: 620px;
  }
}

@media (min-width: 768px) and (max-width: 1199px) {
  [data-slot='nexa'] .nx-hero {
    min-height: 760px;
  }
}

[data-slot='nexa'] .nx-canvas {
  container-type: inline-size;
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-stage {
    container-type: size;
    overflow: clip;
  }
}

@media (pointer: coarse) {
  [data-slot='nexa'] .nx-hit {
    min-width: 44px;
    min-height: 44px;
  }
}

/* ---------- Canvas ---------- */

[data-slot='nexa'] .nx-grid {
  --nx-grid-tint: color-mix(in oklab, var(--color-foreground) 45%, #8d76c8);
  background-image:
    linear-gradient(to right, color-mix(in oklab, var(--nx-grid-tint) var(--nx-grid-line), transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklab, var(--nx-grid-tint) var(--nx-grid-line), transparent) 1px, transparent 1px);
  background-size: var(--nx-cell) var(--nx-cell);
}

[data-slot='nexa'] .nx-room {
  --nx-room-x: 50%;
  --nx-room-y: 72%;

  background:
    radial-gradient(
      38% 46% at var(--nx-room-x) var(--nx-room-y),
      color-mix(in oklab, var(--nx-accent) 26%, transparent),
      transparent 72%
    ),
    radial-gradient(
      60% 34% at var(--nx-room-x) 100%,
      color-mix(in oklab, var(--nx-accent) 22%, transparent),
      transparent 72%
    );
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-room {
    --nx-room-x: 74%;
    --nx-room-y: 50%;
  }
}

[data-slot='nexa'] .nx-content {
  padding: 36px var(--nx-pad) 0;
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-content {
    padding: 40px 0 0 max(var(--nx-pad), 5.5cqw);
  }
}

[data-slot='nexa'] .nx-title-col {
  width: 100%;
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-title-col {
    width: 48cqw;
  }
}

[data-slot='nexa'] .nx-title {
  --nx-title-size: clamp(2.45rem, 12.2cqw, 4.4rem);

  font-size: calc(var(--nx-title-size) * var(--nx-fit, 1));
  font-weight: 800;
  line-height: 0.96;
  letter-spacing: -0.028em;
  text-transform: uppercase;
  white-space: pre;
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-title {
    --nx-title-size: clamp(3.1rem, 5.8cqw, 6.2rem);
  }
}

/* ---------- Character / Portrait Stage ---------- */

[data-slot='nexa'] .nx-figure {
  position: relative;
  margin-top: clamp(12px, 3cqw, 24px);
  height: clamp(var(--nx-fig-min), 92cqw, var(--nx-fig-max));
  overflow: hidden;
  pointer-events: none;
}

@media (max-width: 767px) {
  [data-slot='nexa'] .nx-figure {
    overflow-x: clip;
    overflow-y: visible;
  }
}

@media (max-width: 767px) and (hover: hover) and (pointer: fine) {
  [data-slot='nexa'] .nx-content {
    padding-bottom: 40px;
  }
}

[data-slot='nexa'] .nx-figure-inner {
  position: absolute;
  top: 12px;
  left: 50%;
  height: min(calc(100% / (1 - var(--nx-cropped))), 122cqw);
  translate: -50% 0;
}

@media (min-width: 768px) {
  [data-slot='nexa'] .nx-stage {
    --nx-cap: var(--nx-tab-cap);
    --nx-centre: var(--nx-tab-centre);
    --nx-clear: var(--nx-tab-clear);
    --nx-fig-size: min(calc(var(--nx-fig-h) * 1cqh), calc(var(--nx-cap) * 1cqw));
    --nx-copy-right: calc(max(var(--nx-pad), 5.5cqw) + min(max(34rem, 29.5cqw), 44cqw));
    --nx-fig-x: min(
      max(calc(var(--nx-centre) * 1cqw), calc(var(--nx-copy-right) + var(--nx-clear) + 0.245 * var(--nx-fig-size))),
      calc(100cqw - 12px - 0.331 * var(--nx-fig-size))
    );
  }

  [data-slot='nexa'] .nx-figure {
    position: absolute;
    inset: 0;
    height: auto;
    margin: 0;
    overflow: visible;
  }

  [data-slot='nexa'] .nx-figure-inner {
    top: auto;
    bottom: 0;
    left: var(--nx-fig-x);
    height: var(--nx-fig-size);
    translate: -50% calc(var(--nx-cropped) * 100%);
  }
}

@media (min-width: 1200px) {
  [data-slot='nexa'] .nx-stage {
    --nx-cap: var(--nx-fig-cap);
    --nx-centre: var(--nx-fig-centre);
    --nx-clear: var(--nx-fig-clear);
  }
}

[data-slot='nexa'] .nx-rim {
  background: linear-gradient(258deg, color-mix(in oklab, var(--nx-accent) 75%, transparent) 0%, transparent 34%);
  -webkit-mask: var(--nx-src) center / 100% 100% no-repeat;
  mask: var(--nx-src) center / 100% 100% no-repeat;
  mix-blend-mode: soft-light;
}

[data-slot='nexa'] .nx-char-accent {
  background: var(--nx-accent);
  -webkit-mask: var(--nx-mask) center / 100% 100% no-repeat;
  mask: var(--nx-mask) center / 100% 100% no-repeat;
  mix-blend-mode: color;
}

[data-slot='nexa'] .nx-eye-shade {
  background: linear-gradient(to bottom, rgb(84 36 18 / 0.5), rgb(84 36 18 / 0) 42%);
}

[data-slot='nexa'] .nx-eyelid {
  background: linear-gradient(to bottom, #e89163 0%, #d9794c 82%, #3b1a0c 100%);
}

[data-slot='nexa'][data-reduced='true'] {
  transition: none;
}

[data-slot='nexa'][data-reduced='true'] .nx-pulse {
  animation: none;
}
`;

/* -------------------------------------------------------------------------- */
/*                               Hooks and helpers                            */
/* -------------------------------------------------------------------------- */

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function useLatest<T>(value: T): RefObject<T> {
  const ref = useRef<T>(value);

  useIsoLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
}

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', onChange);
      return () => mql.removeEventListener('change', onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

const pct = (value: number, of: number) => `${(value / of) * 100}%`;

interface PointerSample {
  x: number;
  y: number;
  t: number;
}

type PointerListener = (sample: PointerSample) => void;

const createPointerStore = () => {
  const listeners = new Set<PointerListener>();

  return {
    set: (sample: PointerSample) => {
      listeners.forEach((listener) => listener(sample));
    },
    subscribe: (listener: PointerListener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

type PointerStore = ReturnType<typeof createPointerStore>;

/* -------------------------------------------------------------------------- */
/*                                   Context                                  */
/* -------------------------------------------------------------------------- */

interface NexaContextValue {
  theme: NexaTheme;
  reduce: boolean;
  grid: Required<NexaGridOptions>;
  gaze: Required<NexaGazeOptions>;
}

const NexaContext = createContext<NexaContextValue | null>(null);

const useNexa = (): NexaContextValue => {
  const value = useContext(NexaContext);
  if (!value) throw new Error('Nexa parts must be rendered inside <Nexa>');
  return value;
};

/* -------------------------------------------------------------------------- */
/*                               Inline SVG icons                             */
/* -------------------------------------------------------------------------- */

const FolderIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 256 256' fill='currentColor' aria-hidden='true' {...props}>
    <path d='M216 72h-84.69L104 44.69A15.88 15.88 0 0 0 92.69 40H40a16 16 0 0 0-16 16v144.62A15.41 15.41 0 0 0 39.39 216h177.5A15.13 15.13 0 0 0 232 200.89V88a16 16 0 0 0-16-16M40 56h52.69l16 16H40Z' />
  </svg>
);

const CalendarIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 256 256' fill='currentColor' aria-hidden='true' {...props}>
    <path d='M208 32h-24v-8a8 8 0 0 0-16 0v8H88v-8a8 8 0 0 0-16 0v8H48a16 16 0 0 0-16 16v160a16 16 0 0 0 16 16h160a16 16 0 0 0 16-16V48a16 16 0 0 0-16-16M84 184a12 12 0 1 1 12-12a12 12 0 0 1-12 12m44 0a12 12 0 1 1 12-12a12 12 0 0 1-12 12m0-40a12 12 0 1 1 12-12a12 12 0 0 1-12 12m44 40a12 12 0 1 1 12-12a12 12 0 0 1-12 12m0-40a12 12 0 1 1 12-12a12 12 0 0 1-12 12m36-64H48V48h24v8a8 8 0 0 0 16 0v-8h80v8a8 8 0 0 0 16 0v-8h24Z' />
  </svg>
);

const GlobeIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox='0 0 256 256' fill='currentColor' aria-hidden='true' {...props}>
    <path d='M128 24a104 104 0 1 0 104 104A104.12 104.12 0 0 0 128 24m78.36 64h-35.65a135.3 135.3 0 0 0-22.3-45.6A88.29 88.29 0 0 1 206.37 88Zm9.64 40a87.6 87.6 0 0 1-3.33 24h-38.51a157.4 157.4 0 0 0 0-48h38.51a87.6 87.6 0 0 1 3.33 24m-88-85a115.3 115.3 0 0 1 26 45h-52a115.1 115.1 0 0 1 26-45m-26 125h52a115.1 115.1 0 0 1-26 45a115.3 115.3 0 0 1-26-45m-3.9-16a140.8 140.8 0 0 1 0-48h59.88a140.8 140.8 0 0 1 0 48Zm50.35 61.6a135.3 135.3 0 0 0 22.3-45.6h35.66a88.29 88.29 0 0 1-58 45.6Z' />
  </svg>
);

const STAT_ICONS: Record<NexaStatIcon, (props: SVGProps<SVGSVGElement>) => ReactNode> = {
  folder: FolderIcon,
  calendar: CalendarIcon,
  globe: GlobeIcon,
};

/* -------------------------------------------------------------------------- */
/*                                 Canvas grid                                */
/* -------------------------------------------------------------------------- */

interface GridCell {
  value: number;
  target: number;
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const parseHexColor = (hex: string): RgbColor => {
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num) || full.length !== 6) {
    return { r: 201, g: 184, b: 240 };
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

const mixColor = (a: RgbColor, b: RgbColor, weightB: number): RgbColor => ({
  r: Math.round(a.r + (b.r - a.r) * weightB),
  g: Math.round(a.g + (b.g - a.g) * weightB),
  b: Math.round(a.b + (b.b - a.b) * weightB),
});

const rgba = ({ r, g, b }: RgbColor, alpha: number) => `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(4)})`;

const BLUSH_COMPLEMENT: RgbColor = { r: 233, g: 198, b: 205 };
const DEEP_LAVENDER_INK: RgbColor = { r: 126, g: 98, b: 198 };

const CanvasGrid = ({ store }: { store: PointerStore }) => {
  const { theme, grid, reduce } = useNexa();
  const ref = useRef<HTMLCanvasElement | null>(null);
  const accent = useLatest(theme.accent);
  const options = useLatest(grid);
  const reducedMotion = useLatest(reduce);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const cells = new Map<number, GridCell>();
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let last = 0;

    let targetX = -9999;
    let targetY = -9999;
    let smoothX = -9999;
    let smoothY = -9999;
    let pointerInside = false;
    let onScreen = true;
    let auraAlpha = 0;
    let lastMoveAt = 0;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };

    const ensureLoop = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const frame = (now: number) => {
      const { cell: size, reach, fade, glow } = options.current;
      const dt = Math.min(Math.max(now - last, 1), 64);
      last = now;

      const rise = 1 - Math.exp(-dt / 65);
      const decay = Math.exp(-dt / fade);
      const cursorFollow = 1 - Math.exp(-dt / 85);

      const idleMs = now - lastMoveAt;
      const isActive = pointerInside && idleMs < 650;
      const targetAura = isActive ? 1 : 0;
      const auraEase = 1 - Math.exp(-dt / (isActive ? 110 : 460));
      auraAlpha += (targetAura - auraAlpha) * auraEase;

      if (pointerInside && targetX >= 0 && targetY >= 0) {
        if (smoothX < -5000 || smoothY < -5000) {
          smoothX = targetX;
          smoothY = targetY;
        } else {
          smoothX += (targetX - smoothX) * cursorFollow;
          smoothY += (targetY - smoothY) * cursorFollow;
        }
      }

      const baseRgb = parseHexColor(accent.current);
      const midLavender = mixColor(baseRgb, DEEP_LAVENDER_INK, 0.34);
      const lineLavender = mixColor(baseRgb, DEEP_LAVENDER_INK, 0.46);
      const pastelMix = mixColor(baseRgb, BLUSH_COMPLEMENT, 0.42);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Soft radial illumination around the cursor
      if (auraAlpha > 0.004 && smoothX > -5000 && smoothY > -5000) {
        const radius = size * reach * 1.45;
        const radial = ctx.createRadialGradient(smoothX, smoothY, 0, smoothX, smoothY, radius);
        radial.addColorStop(0, rgba(midLavender, 0.25 * auraAlpha));
        radial.addColorStop(0.32, rgba(baseRgb, 0.17 * auraAlpha));
        radial.addColorStop(0.68, rgba(pastelMix, 0.075 * auraAlpha));
        radial.addColorStop(1, rgba(pastelMix, 0));

        ctx.save();
        ctx.fillStyle = radial;
        ctx.beginPath();
        ctx.arc(smoothX, smoothY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Soft pastel cell fill & illuminated grid lines with fading trail
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = rgba(lineLavender, 1);
      ctx.shadowColor = rgba(midLavender, 0.42);
      ctx.shadowBlur = 8;

      for (const [key, cell] of cells) {
        cell.value += (cell.target - cell.value) * rise;
        cell.target *= decay;

        if (cell.value < 0.008 && cell.target < 0.008) {
          cells.delete(key);
          continue;
        }

        const col = Math.floor(key / 1000);
        const row = key % 1000;
        const cellX = col * size;
        const cellY = row * size;

        const cellTint = (col + row) % 2 === 0 ? midLavender : pastelMix;
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = Math.min(1, cell.value * 0.13);
        ctx.fillStyle = rgba(cellTint, 1);
        ctx.fillRect(cellX + 0.5, cellY + 0.5, size - 1, size - 1);
        ctx.restore();

        ctx.globalAlpha = Math.min(1, cell.value * glow);
        ctx.strokeRect(cellX + 0.5, cellY + 0.5, size, size);
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;

      if (cells.size > 0 || auraAlpha > 0.004 || isActive) {
        raf = requestAnimationFrame(frame);
      } else {
        raf = 0;
      }
    };

    const light = (clientX: number, clientY: number) => {
      if (!onScreen || reducedMotion.current) return;

      const { cell: size, reach } = options.current;
      const rect = canvas.getBoundingClientRect();
      const scale = rect.width / (width || 1);
      const x = (clientX - rect.left) / scale;
      const y = (clientY - rect.top) / scale;

      if (x < 0 || y < 0 || x > width || y > height) {
        if (pointerInside) {
          pointerInside = false;
          ensureLoop();
        }
        return;
      }

      pointerInside = true;
      targetX = x;
      targetY = y;
      lastMoveAt = performance.now();

      const cx = x / size;
      const cy = y / size;

      for (let col = Math.floor(cx - reach); col <= Math.floor(cx + reach); col++) {
        for (let row = Math.floor(cy - reach); row <= Math.floor(cy + reach); row++) {
          if (col < 0 || row < 0) continue;

          const distance = Math.hypot(col + 0.5 - cx, row + 0.5 - cy);
          const strength = Math.max(0, 1 - distance / (reach + 0.5)) ** 1.75;
          if (strength <= 0) continue;

          const key = col * 1000 + row;
          const cell = cells.get(key);

          if (cell) cell.target = Math.max(cell.target, strength);
          else cells.set(key, { value: 0, target: strength });
        }
      }

      ensureLoop();
    };

    const handleLeave = () => {
      if (pointerInside) {
        pointerInside = false;
        ensureLoop();
      }
    };

    const handleDocOut = (event: PointerEvent) => {
      if (!event.relatedTarget) handleLeave();
    };

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) return;

      pointerInside = false;
      cells.clear();
      auraAlpha = 0;
      smoothX = -9999;
      smoothY = -9999;
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
    });

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    visibilityObserver.observe(canvas);
    resize();

    const unsubscribe = store.subscribe((sample) => light(sample.x, sample.y));
    document.documentElement.addEventListener('pointerout', handleDocOut, { passive: true });
    window.addEventListener('blur', handleLeave);

    return () => {
      observer.disconnect();
      visibilityObserver.disconnect();
      unsubscribe();
      document.documentElement.removeEventListener('pointerout', handleDocOut);
      window.removeEventListener('blur', handleLeave);
      cancelAnimationFrame(raf);
    };
  }, [store, accent, options, reducedMotion]);

  return <canvas ref={ref} aria-hidden='true' className='pointer-events-none absolute inset-0 size-full' />;
};

/* -------------------------------------------------------------------------- */
/*                            Character & Portrait                            */
/* -------------------------------------------------------------------------- */

const INTERACTIVE = '[data-nx-cursor="off"], button, a, textarea, [role="slider"], [role="menu"]';

interface EyeProps {
  eye: NexaEye;
  character: NexaCharacter;
  pupilSrc: string;
  lookX: MotionValue<number>;
  lookY: MotionValue<number>;
  blinking: boolean;
}

const Eye = ({ eye, character, pupilSrc, lookX, lookY, blinking }: EyeProps) => {
  const { gaze } = useNexa();
  const x = useTransform(lookX, (v) => `${((v * gaze.x) / eye.iris) * 100}%`);
  const y = useTransform(lookY, (v) => `${((v * gaze.y) / eye.iris) * 100}%`);
  const scaleX = useTransform(lookX, (v) => 1 - gaze.turn * Math.abs(v));

  const [x0, y0, x1, y1] = eye.box;
  const w = x1 - x0;
  const h = y1 - y0;
  const outline = eye.outline.map(([px, py]) => `${pct(px - x0, w)} ${pct(py - y0, h)}`).join(', ');

  return (
    <div
      aria-hidden='true'
      style={{
        left: pct(x0, character.width),
        top: pct(y0, character.height),
        width: pct(w, character.width),
        height: pct(h, character.height),
        clipPath: `polygon(${outline})`,
      }}
      className='absolute'
    >
      <m.img
        src={pupilSrc}
        alt=''
        draggable={false}
        style={{
          x,
          y,
          scaleX,
          left: pct(eye.rest[0] - x0, w),
          top: pct(eye.rest[1] - y0, h),
          width: pct(eye.iris, w),
          marginLeft: `-${(eye.iris / 2 / w) * 100}%`,
          marginTop: `-${(eye.iris / 2 / w) * 100}%`,
        }}
        className='absolute aspect-square max-w-none select-none'
      />
      <div className='nx-eye-shade absolute inset-0' />
      <m.div
        initial={false}
        animate={{ scaleY: blinking ? 1 : 0 }}
        transition={{ duration: 0.07, ease: 'easeInOut' }}
        className='nx-eyelid absolute inset-0 origin-top'
      />
    </div>
  );
};

interface CharacterProps {
  store: PointerStore;
  name: string;
  character: NexaCharacter;
  greeting?: string;
  className?: string;
  hint?: boolean;
}

const Character = ({ store, name, character, greeting, className, hint = true }: CharacterProps) => {
  const [blinking, setBlinking] = useState(false);
  const [hovering, setHovering] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reduce, gaze } = useNexa();

  const pupilSrc = character.pupilSrc;
  const eyes = useMemo(() => (character.pupilSrc ? (character.eyes ?? []) : []), [character.pupilSrc, character.eyes]);

  const mid = useMemo(
    () =>
      eyes.length
        ? {
            x: eyes.reduce((sum, eye) => sum + eye.rest[0], 0) / eyes.length / character.width,
            y: eyes.reduce((sum, eye) => sum + eye.rest[1], 0) / eyes.length / character.height,
          }
        : { x: 0.5, y: 0.25 },
    [eyes, character.width, character.height],
  );

  const midRef = useLatest(mid);
  const gazeRef = useLatest(gaze);

  const gazeX = useMotionValue(0);
  const gazeY = useMotionValue(0);
  const stiffness = 120 / (gaze.lag * gaze.lag);
  const spring = useMemo(
    () => ({ stiffness, damping: gaze.settle * Math.sqrt(stiffness), mass: 1 }),
    [stiffness, gaze.settle],
  );
  const lookX = useSpring(gazeX, spring);
  const lookY = useSpring(gazeY, spring);

  useEffect(() => {
    const unsubscribe = store.subscribe((sample) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const dx = sample.x - (rect.left + rect.width * midRef.current.x);
      const dy = sample.y - (rect.top + rect.height * midRef.current.y);
      const { distance } = gazeRef.current;

      gazeX.set(dx / (Math.abs(dx) + distance));
      gazeY.set(dy / (Math.abs(dy) + distance));
    });

    const lookAhead = () => {
      gazeX.set(0);
      gazeY.set(0);
    };

    const handlePointerOut = (event: PointerEvent) => event.relatedTarget === null && lookAhead();
    const root = document.documentElement;

    root.addEventListener('pointerout', handlePointerOut);
    window.addEventListener('blur', lookAhead);

    return () => {
      unsubscribe();
      root.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', lookAhead);
    };
  }, [store, gazeX, gazeY, midRef, gazeRef]);

  useEffect(() => {
    const root = rootRef.current;
    if (reduce || !root || !eyes.length) return;

    let timer = 0;
    let onScreen = true;
    let running = false;

    const schedule = () => {
      const [min, max] = gazeRef.current.blinkEvery;
      timer = window.setTimeout(() => {
        setBlinking(true);
        timer = window.setTimeout(() => {
          setBlinking(false);
          schedule();
        }, gazeRef.current.blinkLength);
      }, min + Math.random() * (max - min));
    };

    const sync = () => {
      const active = onScreen && !document.hidden;
      if (active && !running) {
        running = true;
        schedule();
      } else if (!active && running) {
        running = false;
        window.clearTimeout(timer);
        setBlinking(false);
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });

    sync();
    observer.observe(root);
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearTimeout(timer);
    };
  }, [reduce, eyes.length, gazeRef]);

  useEffect(() => {
    let timer = 0;
    let inside = false;

    const set = (next: boolean) => {
      if (next === inside) return;
      inside = next;
      window.clearTimeout(timer);

      if (next) timer = window.setTimeout(() => setHovering(true), HINT.delay);
      else setHovering(false);
    };

    const unsubscribe = store.subscribe((sample) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const [from, to] = HINT.zone;

      const over =
        sample.x >= rect.left + rect.width * from &&
        sample.x <= rect.left + rect.width * to &&
        sample.y >= rect.top &&
        sample.y <= rect.bottom;

      set(over && !document.elementFromPoint(sample.x, sample.y)?.closest(INTERACTIVE));
    });

    const handlePointerOut = (event: PointerEvent) => event.relatedTarget === null && set(false);
    const root = document.documentElement;
    root.addEventListener('pointerout', handlePointerOut);

    return () => {
      unsubscribe();
      root.removeEventListener('pointerout', handlePointerOut);
      window.clearTimeout(timer);
    };
  }, [store]);

  return (
    <div
      ref={rootRef}
      {...(character.alt ? { role: 'img', 'aria-label': character.alt } : { 'aria-hidden': true })}
      style={{ aspectRatio: `${character.width} / ${character.height}` }}
      className={cn('relative isolate', className)}
    >
      <AnimatePresence>
        {greeting && hint && hovering && (
          <m.div
            key='hint'
            aria-hidden='true'
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
            style={{ left: `${mid.x * 100}%`, marginBottom: HINT.gap }}
            className='nx-accent-text bg-card/95 border-border pointer-events-none absolute bottom-full z-20 -translate-x-1/2 rounded-lg border px-3 py-1.5 text-sm leading-none font-medium whitespace-nowrap shadow-lg shadow-[#29272C]/10 backdrop-blur-md'
          >
            {greeting.replace('{name}', name)}
          </m.div>
        )}
      </AnimatePresence>

      <img
        src={character.src}
        alt=''
        decoding='async'
        className='absolute inset-0 size-full object-contain select-none'
        draggable={false}
      />

      <div
        aria-hidden='true'
        style={{ '--nx-src': `url("${character.src}")` } as CSSProperties}
        className='nx-rim absolute inset-0'
      />

      {pupilSrc &&
        eyes.map((eye) => (
          <Eye
            key={eye.id}
            eye={eye}
            character={character}
            pupilSrc={pupilSrc}
            lookX={lookX}
            lookY={lookY}
            blinking={blinking}
          />
        ))}

      {character.accentMaskSrc && (
        <div
          aria-hidden='true'
          style={{ '--nx-mask': `url("${character.accentMaskSrc}")` } as CSSProperties}
          className='nx-char-accent absolute inset-0'
        />
      )}
    </div>
  );
};

interface PortraitShowcaseProps {
  store: PointerStore;
  name: string;
  portrait: NexaPortrait;
  greeting?: string;
  hint?: boolean;
}

const PortraitShowcase = ({ store, name, portrait, greeting, hint = true }: PortraitShowcaseProps) => {
  const [hovering, setHovering] = useState(false);
  const [failed, setFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reduce } = useNexa();

  const shiftX = useMotionValue(0);
  const shiftY = useMotionValue(0);
  const smoothX = useSpring(shiftX, { stiffness: 110, damping: 24 });
  const smoothY = useSpring(shiftY, { stiffness: 110, damping: 24 });

  useEffect(() => {
    const unsubscribe = store.subscribe((sample) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const dx = sample.x - (rect.left + rect.width / 2);
      const dy = sample.y - (rect.top + rect.height / 2);

      if (!reduce) {
        shiftX.set((dx / (Math.abs(dx) + 280)) * 7);
        shiftY.set((dy / (Math.abs(dy) + 280)) * 5);
      }
    });

    const reset = () => {
      shiftX.set(0);
      shiftY.set(0);
    };

    const handlePointerOut = (event: PointerEvent) => event.relatedTarget === null && reset();
    document.documentElement.addEventListener('pointerout', handlePointerOut);
    window.addEventListener('blur', reset);

    return () => {
      unsubscribe();
      document.documentElement.removeEventListener('pointerout', handlePointerOut);
      window.removeEventListener('blur', reset);
    };
  }, [store, reduce, shiftX, shiftY]);

  useEffect(() => {
    let timer = 0;
    let inside = false;

    const set = (next: boolean) => {
      if (next === inside) return;
      inside = next;
      window.clearTimeout(timer);
      if (next) timer = window.setTimeout(() => setHovering(true), HINT.delay);
      else setHovering(false);
    };

    const unsubscribe = store.subscribe((sample) => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;

      const over =
        sample.x >= rect.left &&
        sample.x <= rect.right &&
        sample.y >= rect.top &&
        sample.y <= rect.bottom;

      set(over && !document.elementFromPoint(sample.x, sample.y)?.closest(INTERACTIVE));
    });

    const handlePointerOut = (event: PointerEvent) => event.relatedTarget === null && set(false);
    document.documentElement.addEventListener('pointerout', handlePointerOut);

    return () => {
      unsubscribe();
      document.documentElement.removeEventListener('pointerout', handlePointerOut);
      window.clearTimeout(timer);
    };
  }, [store]);

  return (
    <m.div
      ref={rootRef}
      style={reduce ? undefined : { x: smoothX, y: smoothY }}
      className='relative mx-auto w-full max-w-[264px] min-[400px]:max-w-[296px] md:mx-0 md:w-[228px] lg:w-[300px] xl:w-[368px] min-[1500px]:w-[405px]'
    >
      {/* Floating greeting tooltip matching Nexa interactive signature */}
      <AnimatePresence>
        {greeting && hint && hovering && (
          <m.div
            key='portrait-hint'
            aria-hidden='true'
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.25, ease: 'easeOut' } }}
            className='nx-accent-text bg-card/95 border-border pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 -translate-x-1/2 rounded-lg border px-3 py-1.5 text-sm leading-none font-semibold whitespace-nowrap shadow-lg shadow-[#29272C]/10 backdrop-blur-md'
          >
            {greeting.replace('{name}', name)}
          </m.div>
        )}
      </AnimatePresence>

      {/* Architectural accent backplate responding dynamically to selected theme color */}
      <div
        aria-hidden='true'
        className='pointer-events-none absolute -inset-3 rounded-[26px] border border-foreground/12 transition-colors duration-500'
        style={{
          background:
            'radial-gradient(circle at 75% 22%, color-mix(in oklab, var(--nx-accent) 26%, transparent), transparent 65%)',
        }}
      />

      {/* Corner canvas registration marks */}
      <span
        aria-hidden='true'
        className='pointer-events-none absolute -top-1.5 -left-1.5 size-3 border-t-2 border-l-2 border-(--nx-accent-text)'
      />
      <span
        aria-hidden='true'
        className='pointer-events-none absolute -right-1.5 -bottom-1.5 size-3 border-r-2 border-b-2 border-(--nx-accent-text)'
      />

      <div className='relative overflow-hidden rounded-2xl border border-foreground/15 bg-card shadow-[0_24px_60px_-24px_rgba(41,39,44,0.22)]'>
        <div className='relative aspect-[3/4] w-full overflow-hidden bg-card'>
          {!failed ? (
            <img
              src={portrait.src}
              alt={portrait.alt}
              referrerPolicy='no-referrer'
              decoding='async'
              onError={() => setFailed(true)}
              className='size-full object-cover object-top select-none'
              draggable={false}
            />
          ) : (
            <div className='flex size-full flex-col items-center justify-center p-6 text-center'>
              {portrait.badge && <div className='mb-4 size-20'>{portrait.badge}</div>}
              <p className='text-sm font-semibold text-foreground'>{portrait.alt}</p>
            </div>
          )}

          {/* Subtle theme color rim */}
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0'
            style={{
              background:
                'linear-gradient(15deg, color-mix(in oklab, var(--nx-accent) 18%, transparent) 0%, transparent 45%)',
            }}
          />

          {/* Top-right studio monogram seal connecting brand identity */}
          {portrait.badge && (
            <div className='pointer-events-none absolute top-3.5 right-3.5 flex size-10 items-center justify-center rounded-xl border border-foreground/12 bg-background/85 p-1.5 backdrop-blur-md shadow-xs'>
              {portrait.badge}
            </div>
          )}

          {portrait.caption && (
            <div className='pointer-events-none absolute inset-x-2.5 bottom-2.5 sm:inset-x-3 sm:bottom-3 rounded-lg border border-foreground/15 bg-background/95 px-3 py-2 backdrop-blur-md flex items-center justify-between gap-2 shadow-xs'>
              <span className='text-sm font-semibold text-[#29272C] leading-snug'>
                {portrait.caption}
              </span>
              <span
                aria-hidden='true'
                className='size-2.5 shrink-0 rounded-full border border-foreground/25 bg-(--nx-accent)'
              />
            </div>
          )}
        </div>
      </div>
    </m.div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                 Craft label                                */
/* -------------------------------------------------------------------------- */

const LABEL_LAYOUT = { layout: { duration: 0.45, ease: EASE } };

interface CraftLabelProps {
  label?: string;
  words: string[];
  interval: number;
}

const CraftLabel = ({ label, words, interval }: CraftLabelProps) => {
  const [index, setIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { reduce } = useNexa();

  const count = words.length;
  const word = words[index % Math.max(count, 1)];

  useEffect(() => {
    const element = rootRef.current;
    if (!element || reduce || count < 2) return;

    let timer = 0;
    let dueAt = 0;
    let remaining = interval;
    let onScreen = true;
    let running = false;

    const start = () => {
      running = true;
      dueAt = performance.now() + remaining;
      timer = window.setTimeout(() => {
        setIndex((i) => (i + 1) % count);
        remaining = interval;
        start();
      }, remaining);
    };

    const stop = () => {
      running = false;
      window.clearTimeout(timer);
      remaining = Math.max(0, dueAt - performance.now());
    };

    const sync = () => {
      const active = onScreen && !document.hidden;
      if (active && !running) start();
      else if (!active && running) stop();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });

    sync();
    observer.observe(element);
    document.addEventListener('visibilitychange', sync);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      window.clearTimeout(timer);
    };
  }, [count, interval, reduce]);

  if (!count) return null;

  return (
    <m.div
      ref={rootRef}
      layout
      transition={LABEL_LAYOUT}
      style={{ borderRadius: 10 }}
      role='group'
      aria-label={`${label ?? ''} ${words.join(', ')}`.trim()}
      className='bg-card/90 border-border inline-flex items-center gap-2.5 border px-4 py-2 text-sm font-medium shadow-sm shadow-[#29272C]/5 backdrop-blur-md'
    >
      <m.span
        layout='position'
        transition={LABEL_LAYOUT}
        aria-hidden='true'
        className='h-3.5 w-1 shrink-0 rounded-full bg-(--nx-accent)'
      />

      {label && (
        <m.span layout='position' transition={LABEL_LAYOUT} aria-hidden='true' className='text-[#4A4650]'>
          {label}
        </m.span>
      )}

      <span aria-hidden='true' className='inline-flex overflow-hidden'>
        <AnimatePresence mode='wait' initial={false}>
          <m.span
            key={word}
            layout='position'
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(2px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.35, ease: EASE } }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15 } }
                : { opacity: 0, y: -8, filter: 'blur(2px)', transition: { duration: 0.2, ease: [0.4, 0, 1, 1] } }
            }
            className='nx-accent-text font-bold whitespace-nowrap'
          >
            {word}
          </m.span>
        </AnimatePresence>
      </span>
    </m.div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Stats row                                 */
/* -------------------------------------------------------------------------- */

const parseStat = (value: string) => {
  const match = value.match(/^(\d+)(.*)$/);
  if (!match) return null;
  const [, digits, suffix] = match;
  return { target: Number(digits), pad: digits.startsWith('0') ? digits.length : 0, suffix };
};

const formatStat = (value: string, latest: number) => {
  const parsed = parseStat(value);
  return parsed ? `${String(Math.round(latest)).padStart(parsed.pad, '0')}${parsed.suffix}` : value;
};

interface CounterProps {
  value: string;
  delay: number;
  reduce: boolean;
}

const Counter = ({ value, delay, reduce }: CounterProps) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const seen = useInView(ref, { once: false, amount: 0.6 });
  const count = useMotionValue(reduce ? (parseStat(value)?.target ?? 0) : 0);
  const text = useTransform(count, (latest) => formatStat(value, latest));
  const target = parseStat(value)?.target ?? 0;

  useEffect(() => {
    if (reduce) return;
    if (!seen) {
      count.set(0);
      return;
    }
    const controls = animate(count, target, { duration: 1.6, delay, ease: EASE });
    return () => controls.stop();
  }, [seen, reduce, count, target, delay]);

  return (
    <span
      ref={ref}
      className='text-foreground block text-[19px] leading-none font-bold tabular-nums min-[360px]:text-[22px] min-[400px]:text-[24px] xl:text-[28px]'
    >
      <span className='sr-only'>{value}</span>
      <m.span aria-hidden='true'>{text}</m.span>
    </span>
  );
};

const StatsRow = ({ stats, interactive }: { stats: NexaStat[]; interactive: boolean }) => {
  const { reduce } = useNexa();
  if (!stats.length) return null;

  return (
    <ul
      aria-label='Highlights'
      className='pointer-events-none relative z-40 mt-4 grid grid-cols-1 gap-2.5 px-(--nx-pad) pb-6 sm:grid-cols-3 md:mt-0 md:pb-0 md:absolute md:right-[clamp(24px,3cqw,48px)] md:bottom-[clamp(24px,3cqw,44px)] md:flex md:gap-3 md:p-0'
    >
      {stats.map((stat, index) => {
        const enter = 0.7 + index * 0.08;
        const Icon = STAT_ICONS[stat.icon ?? 'folder'];

        return (
          <m.li
            key={stat.id}
            data-nx-cursor='off'
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: enter, ease: EASE }}
            className={cn(
              'bg-background/95 border-border flex min-h-24 min-w-0 flex-col justify-between gap-1.5 rounded-xl border px-3.5 py-3 backdrop-blur-md shadow-sm shadow-[#29272C]/5 transition-[translate] duration-300 ease-out select-none sm:p-3.5 md:min-h-28 md:w-[172px] md:shrink-0 xl:min-h-30 xl:w-[186px] xl:p-4',
              interactive && 'pointer-events-auto hover:-translate-y-[3px]',
            )}
          >
            <span className='flex items-center gap-1.5'>
              <Icon className='size-4 shrink-0 text-(--nx-accent-text)' />
              <span className='text-[#3B3741] truncate text-sm leading-none font-semibold tracking-[0.04em] uppercase'>
                {stat.label}
              </span>
            </span>

            <Counter value={stat.value} delay={enter + 0.25} reduce={reduce} />

            <span className='text-[#3B3741] block text-sm leading-snug'>
              {stat.caption}
            </span>
          </m.li>
        );
      })}
    </ul>
  );
};

/* -------------------------------------------------------------------------- */
/*                                   Navbar                                   */
/* -------------------------------------------------------------------------- */

interface NavbarProps {
  brand?: NexaBrand;
  navLinks: NexaNavLink[];
  status?: NexaAction;
}

const FOCUS_RING =
  'outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';

const Navbar = ({ brand, navLinks, status }: NavbarProps) => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const { reduce } = useNexa();
  const { scrollY } = useScroll();
  const wide = useMediaQuery('(min-width: 1024px)');
  const menuId = useId();
  const open = menuOpen && !wide;

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 12));

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  return (
    <m.header
      initial={reduce ? false : { opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: EASE }}
      className={cn('nx-nav sticky top-0 z-50', (scrolled || open) && 'is-solid')}
    >
      <nav
        aria-label='Primary'
        className='flex h-(--nx-nav) items-center justify-between gap-6 px-5 sm:px-6 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-7'
      >
        {brand ? (
          <a href={brand.href ?? '#'} className={cn('nx-hit flex items-center gap-3 justify-self-start rounded-md', FOCUS_RING)}>
            <span className='nx-display grid size-(--nx-mark) place-items-center rounded-md bg-(--nx-accent) text-[12px] font-black tracking-tight text-(--nx-accent-ink) sm:text-[13px]'>
              {brand.mark}
            </span>
            <span className='text-foreground text-[17px] font-semibold tracking-[0.04em] sm:text-lg'>
              {brand.name}
              {brand.sup && <sup className='ml-0.5 text-[9px] font-medium'>{brand.sup}</sup>}
            </span>
          </a>
        ) : (
          <span />
        )}

        <ul className='hidden items-center gap-9 lg:flex xl:gap-10'>
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                aria-current={link.current ? 'page' : undefined}
                className={cn(
                  'text-foreground/85 relative py-2 text-[15px] font-medium transition-colors duration-200 hover:text-(--nx-accent-text) focus-visible:rounded-sm',
                  "after:bg-foreground after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:transition-transform after:duration-300 after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100",
                  link.current && 'text-foreground after:scale-x-100',
                  FOCUS_RING,
                )}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className='flex items-center gap-2 justify-self-end sm:gap-4'>
          {status && (
            <a
              href={status.href}
              className={cn('nx-hit text-foreground group flex items-center gap-3 rounded-md py-2 text-[15px] font-medium', FOCUS_RING)}
            >
              <span className='hidden sm:inline'>{status.label}</span>
              <span className='sr-only sm:hidden'>{status.label}</span>
              <ArrowUpRight
                aria-hidden='true'
                className='hidden size-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:block'
                strokeWidth={1.75}
              />
            </a>
          )}

          {navLinks.length > 0 && (
            <button
              type='button'
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setMenuOpen((v) => !v)}
              className={cn('nx-hit text-foreground hover:bg-foreground/[0.06] grid size-10 place-items-center rounded-lg lg:hidden', FOCUS_RING)}
            >
              {open ? <X aria-hidden='true' className='size-5' /> : <Menu aria-hidden='true' className='size-5' />}
            </button>
          )}
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <m.div
            id={menuId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: EASE }}
            className='bg-background/95 border-border absolute inset-x-0 top-full border-b backdrop-blur-xl lg:hidden'
          >
            <ul className='flex flex-col px-4 py-3 sm:px-6'>
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    aria-current={link.current ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={cn('text-foreground/90 hover:text-foreground block rounded-md py-3 text-lg font-medium', FOCUS_RING)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </m.header>
  );
};

/* -------------------------------------------------------------------------- */
/*                                  Headline                                  */
/* -------------------------------------------------------------------------- */

const TitleLines = ({ text }: { text: string }) => {
  let word = 0;

  return text.split('\n').map((line, index) => (
    <span key={index} className='block'>
      {line === ''
        ? '\u200B'
        : line.split(/(\s+)/).map((part, i) =>
            part.trim() === '' ? (
              part
            ) : (
              <span key={i} className={word++ === 1 ? 'nx-accent-text' : undefined}>
                {part}
              </span>
            ),
          )}
    </span>
  ));
};

const HeroTitle = ({ headingId, text }: { headingId: string; text: string }) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);

  useIsoLayoutEffect(() => {
    const box = boxRef.current;
    const title = titleRef.current;
    const column = box?.parentElement;
    if (!box || !title || !column) return;

    let cancelled = false;

    const fit = () => {
      box.style.setProperty('--nx-fit', '1');
      const natural = title.scrollWidth;
      const scale = Math.min(1, column.clientWidth / Math.max(natural, 1));
      box.style.setProperty('--nx-fit', String(scale));
    };

    fit();

    const observer = new ResizeObserver(fit);
    observer.observe(column);
    document.fonts?.ready.then(() => {
      if (!cancelled) fit();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [text]);

  return (
    <div ref={boxRef} className='relative w-max max-w-full'>
      <h1
        id={headingId}
        ref={titleRef}
        aria-label={text.replace(/\n/g, ' ')}
        className='nx-title nx-display text-foreground origin-left'
      >
        <TitleLines text={text} />
      </h1>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*                                    Hero                                    */
/* -------------------------------------------------------------------------- */

const rise = (delay: number, reduce: boolean) => ({
  initial: reduce ? false : { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: EASE },
});

const slide = (reduce: boolean) => ({
  initial: reduce ? false : { y: 18 },
  animate: { y: 0 },
  transition: { duration: 0.7, ease: EASE },
});

const CTA_SIZE =
  'min-[1900px]:h-[clamp(56px,3.3cqw,76px)]! min-[1900px]:px-[clamp(32px,1.9cqw,44px)]! min-[1900px]:text-[length:clamp(15px,0.85cqw,20px)]';

interface HeroProps {
  headingId: string;
  title: string;
  subtitle?: string;
  description?: string;
  disciplines: string[];
  craftLabel?: string;
  craftInterval: number;
  primaryAction?: NexaAction;
  secondaryAction?: NexaAction;
  stats: NexaStat[];
  greeting?: string;
  character?: NexaCharacter;
  portrait?: NexaPortrait;
}

const Hero = ({
  headingId,
  title,
  subtitle,
  description,
  disciplines,
  craftLabel,
  craftInterval,
  primaryAction,
  secondaryAction,
  stats,
  greeting,
  character,
  portrait,
}: HeroProps) => {
  const [store] = useState(createPointerStore);
  const { reduce } = useNexa();

  const firstLine = title.split('\n')[0]?.trim() || 'there';
  const name = firstLine.charAt(0).toUpperCase() + firstLine.slice(1).toLowerCase();

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      store.set({ x: event.clientX, y: event.clientY, t: event.timeStamp });
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [store]);

  return (
    <section aria-labelledby={headingId} className='nx-hero relative flex'>
      <div className='nx-canvas relative flex min-w-0 flex-1 flex-col overflow-hidden'>
        <div className='nx-stage relative flex flex-1 flex-col min-[1200px]:absolute min-[1200px]:inset-0'>
          <div aria-hidden='true' className='nx-grid absolute inset-0' />
          <div aria-hidden='true' className='nx-room absolute inset-0' />
          <div aria-hidden='true' className='absolute inset-0'>
            <CanvasGrid store={store} />
          </div>

          <div className='nx-content relative z-10 flex flex-col md:min-h-0 md:flex-1'>
            <div className='flex flex-col md:flex-1 md:justify-center md:max-[1199px]:pb-[180px] min-[1200px]:pb-14'>
              {disciplines.length > 0 && (
                <m.div {...rise(0.25, reduce)} className='mb-4 flex sm:mb-5'>
                  <CraftLabel label={craftLabel} words={disciplines} interval={craftInterval} />
                </m.div>
              )}

              <m.div {...slide(reduce)} className='nx-title-col'>
                <HeroTitle headingId={headingId} text={title} />
              </m.div>

              {subtitle && (
                <m.div {...rise(0.4, reduce)} className='mt-4 max-w-[34rem]'>
                  <span
                    aria-hidden='true'
                    className='mb-3 block h-1 w-16 rounded-full bg-[#A994DC]'
                  />
                  <p className='text-sm font-semibold tracking-[0.06em] uppercase text-[#4A4650]'>
                    {subtitle}
                  </p>
                </m.div>
              )}

              {description && (
                <m.p
                  {...rise(0.5, reduce)}
                  className='text-[#29272C] mt-3.5 max-w-[34rem] text-base leading-relaxed min-[1900px]:text-[length:clamp(19px,1.03cqw,26px)] sm:mt-4 sm:text-[17px] md:max-w-[min(max(34rem,29.5cqw),44cqw)] lg:text-[18px]'
                >
                  {description}
                </m.p>
              )}

              {(primaryAction || secondaryAction) && (
                <m.div
                  {...rise(0.6, reduce)}
                  className='mt-7 grid w-full grid-cols-1 gap-3 sm:grid-flow-col sm:auto-cols-fr sm:mt-8 sm:gap-4 md:w-fit min-[1200px]:grid-flow-col'
                >
                  {primaryAction && (
                    <a
                      href={primaryAction.href}
                      onClick={primaryAction.onClick}
                      className={cn(
                        'group flex min-h-12 h-12 items-center justify-center gap-2.5 rounded-lg border border-foreground/20 bg-(--nx-accent) px-6 text-[15px] sm:text-base font-semibold whitespace-nowrap text-(--nx-accent-ink) shadow-sm shadow-[#29272C]/10 transition-[filter,translate] duration-200 hover:brightness-95 active:translate-y-px sm:h-13 sm:px-7',
                        FOCUS_RING,
                        CTA_SIZE,
                      )}
                    >
                      {primaryAction.label}
                      <ArrowRight
                        aria-hidden='true'
                        className='size-[17px] transition-transform duration-300 group-hover:translate-x-1'
                        strokeWidth={2.25}
                      />
                    </a>
                  )}
                  {secondaryAction && (
                    <a
                      href={secondaryAction.href}
                      onClick={secondaryAction.onClick}
                      className={cn(
                        'bg-[#EFEBF8] hover:bg-[#E4DCF7] border-2 border-[#29272C]/35 hover:border-[#29272C]/65 text-[#29272C] flex min-h-12 h-12 items-center justify-center gap-2.5 rounded-lg px-6 text-[15px] sm:text-base font-semibold whitespace-nowrap shadow-xs transition-colors duration-200 sm:h-13 sm:px-7',
                        FOCUS_RING,
                        CTA_SIZE,
                      )}
                    >
                      {secondaryAction.label}
                    </a>
                  )}
                </m.div>
              )}
            </div>
          </div>

          {character ? (
            <m.div
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE }}
              className='nx-figure'
            >
              <Character
                store={store}
                name={name}
                character={character}
                greeting={greeting}
                className='nx-figure-inner'
                hint
              />
              <div
                aria-hidden='true'
                className='from-background absolute inset-x-0 bottom-0 h-20 bg-linear-to-t to-transparent md:hidden'
              />
            </m.div>
          ) : portrait ? (
            <m.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.3, ease: EASE }}
              className='relative z-10 px-(--nx-pad) pt-8 pb-2 md:pointer-events-none md:absolute md:inset-y-0 md:right-[clamp(24px,4.5cqw,72px)] md:flex md:items-center md:p-0 md:pb-16'
            >
              <PortraitShowcase
                store={store}
                name={name}
                portrait={portrait}
                greeting={greeting}
                hint
              />
            </m.div>
          ) : null}
        </div>

        <StatsRow stats={stats} interactive />
      </div>
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*                                    Nexa                                    */
/* -------------------------------------------------------------------------- */

export const Nexa = ({
  brand,
  navLinks = [],
  status,
  title = 'YOUR\nNAME',
  subtitle,
  description,
  disciplines = [],
  craftLabel,
  craftInterval = 2400,
  primaryAction,
  secondaryAction,
  stats = [],
  greeting,
  character,
  portrait,
  themes,
  defaultThemeId,
  grid,
  gaze,
  figure,
  displayFontFamily = DEFAULT_DISPLAY_FONT,
  bodyFontFamily = DEFAULT_BODY_FONT,
  viewportHeight = '100dvh',
  reducedMotion,
  className,
  style,
  ...rest
}: NexaProps) => {
  const headingId = useId();
  const systemReduce = useReducedMotion();

  const palette = themes && themes.length > 0 ? themes : DEFAULT_THEMES;
  const theme = palette.find((item) => item.id === defaultThemeId) ?? palette[0];
  const reduce = reducedMotion ?? systemReduce ?? false;
  const hasNav = !!(brand || navLinks.length || status);

  const gridOptions = useMemo(() => {
    const merged = { ...DEFAULT_GRID, ...grid };
    return { ...merged, cell: Math.max(8, merged.cell), fade: Math.max(1, merged.fade) };
  }, [grid]);

  const gazeOptions = useMemo(() => {
    const merged = { ...DEFAULT_GAZE, ...gaze };
    return { ...merged, lag: Math.max(0.2, merged.lag), distance: Math.max(1, merged.distance) };
  }, [gaze]);

  const placement = useMemo(() => ({ ...DEFAULT_FIGURE, ...figure }), [figure]);

  const context = useMemo<NexaContextValue>(
    () => ({
      theme,
      reduce,
      grid: gridOptions,
      gaze: gazeOptions,
    }),
    [theme, reduce, gridOptions, gazeOptions],
  );

  const vars = {
    '--nx-accent': theme.accent,
    '--nx-accent-ink': theme.ink,
    '--nx-font-display': displayFontFamily,
    '--nx-font-sans': bodyFontFamily,
    '--nx-vh': viewportHeight,
    '--nx-cell': `${gridOptions.cell}px`,
    '--nx-grid-line': `${gridOptions.line * 100}%`,
    '--nx-fig-h': placement.height,
    '--nx-fig-cap': placement.widthCap,
    '--nx-fig-centre': placement.centre,
    '--nx-fig-clear': `${placement.clearance}px`,
    '--nx-tab-cap': placement.tabletCap,
    '--nx-tab-centre': placement.tabletCentre,
    '--nx-tab-clear': `${placement.tabletClearance}px`,
    '--nx-cropped': placement.cropped / 100,
    '--nx-fig-min': `${placement.stackedMin}px`,
    '--nx-fig-max': `${placement.stackedMax}px`,
  } as CSSProperties;

  return (
    <div
      {...rest}
      data-slot='nexa'
      data-reduced={reduce}
      data-nav={hasNav ? undefined : 'off'}
      style={{ ...vars, ...style }}
      className={cn('bg-background text-foreground w-full overflow-x-clip antialiased', className)}
    >
      <style>{NEXA_CSS}</style>
      <NexaContext.Provider value={context}>
        <LazyMotion features={domMax}>
          {hasNav && <Navbar brand={brand} navLinks={navLinks} status={status} />}
          <Hero
            headingId={headingId}
            title={title}
            subtitle={subtitle}
            description={description}
            disciplines={disciplines}
            craftLabel={craftLabel}
            craftInterval={craftInterval}
            primaryAction={primaryAction}
            secondaryAction={secondaryAction}
            stats={stats}
            greeting={greeting}
            character={character}
            portrait={portrait}
          />
        </LazyMotion>
      </NexaContext.Provider>
    </div>
  );
};

export default Nexa;
