import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioData';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  navReady?: boolean;
}

export function Navbar({ navReady = true }: NavbarProps) {
  const prefersReduced = useReducedMotion();
  const [activeId, setActiveId] = useState<string>('hero');
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    const onScroll = () => {
      const nextScrolled = window.scrollY > 28;
      if (scrolledRef.current === nextScrolled) return;
      scrolledRef.current = nextScrolled;
      setScrolled(nextScrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = Array.from(
      new Set(['hero', ...portfolioConfig.navigation.map((item) => item.id)]),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const activationLine = window.innerHeight * 0.35;
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => {
            const aCenter = a.boundingClientRect.top + a.boundingClientRect.height / 2;
            const bCenter = b.boundingClientRect.top + b.boundingClientRect.height / 2;
            return Math.abs(aCenter - activationLine) - Math.abs(bCenter - activationLine);
          });
        if (visibleEntries.length > 0) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: 0,
      },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 border-b transition-all duration-400 ${
          navReady
            ? scrolled
              ? 'pointer-events-auto bg-[#FAF8F3]/92 backdrop-blur-md border-[#29272C]/12 py-3'
              : 'pointer-events-auto bg-[#FAF8F3]/82 backdrop-blur-md border-[#29272C]/10 py-3.5'
            : 'pointer-events-none bg-transparent border-transparent py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4 xl:gap-8">
          {/* Zone 1: Monogram Brand Mark + Single-line Personal Wordmark */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('hero');
            }}
            className={`${
              navReady ? 'pointer-events-auto' : 'pointer-events-none'
            } inline-flex items-center min-h-[44px] gap-2.5 font-sans-display font-bold text-sm sm:text-base tracking-tight text-[#29272C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29272C]`}
          >
            <motion.span
              initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.88, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: prefersReduced ? 0.25 : 0.48,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-7 h-7 shrink-0 flex items-center justify-center"
            >
              <BrandLogo className="w-full h-full" animateEntrance />
            </motion.span>
            <motion.span
              initial={false}
              animate={navReady ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
              transition={{
                duration: prefersReduced ? 0.15 : 0.38,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              Christine SP. Balbuena
            </motion.span>
          </a>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <motion.nav
            aria-label="Primary navigation"
            initial={false}
            animate={navReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
            transition={{
              duration: prefersReduced ? 0.15 : 0.38,
              delay: navReady && !prefersReduced ? 0.05 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`hidden lg:flex items-center gap-4 xl:gap-6 text-sm font-medium text-[#4A4650] ${
              navReady ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            {portfolioConfig.navigation.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(item.id);
                  }}
                  className={`group relative inline-flex items-center min-h-[44px] py-2 cursor-pointer transition-colors duration-200 whitespace-nowrap shrink-0 hover:text-[#29272C] focus-visible:text-[#29272C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29272C] rounded-xs ${
                    isActive ? 'text-[#29272C] font-semibold' : ''
                  }`}
                >
                  <span>{item.label}</span>
                  {isActive ? (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="pointer-events-none absolute left-0 right-0 bottom-1 h-[2px] bg-[#A994DC] rounded-full"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-0 right-0 bottom-1 h-[2px] rounded-full bg-[#A994DC] origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                    />
                  )}
                </a>
              );
            })}
          </motion.nav>

          {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
          <motion.div
            initial={false}
            animate={navReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
            transition={{
              duration: prefersReduced ? 0.15 : 0.38,
              delay: navReady && !prefersReduced ? 0.08 : 0,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`flex items-center gap-3 shrink-0 ${
              navReady ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
          >
            <a
              href="/Christine_Balbuena_CV.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-2 px-4 min-h-[44px] py-2.5 text-sm font-semibold text-[#FAF8F3] bg-[#29272C] hover:bg-[#3B3740] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
            >
              <FileText className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
              <span>Resume</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="lg:hidden w-11 h-11 rounded-lg border border-[#29272C]/15 bg-[#FAF8F3]/90 flex flex-col items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
            >
              <motion.span
                animate={mobileOpen ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2 }}
                className="w-5 h-[1.75px] bg-[#29272C] rounded-full block"
              />
              <motion.span
                animate={mobileOpen ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.2 }}
                className="w-5 h-[1.75px] bg-[#29272C] rounded-full block"
              />
            </button>
          </motion.div>
        </div>
      </header>

      {/* Editorial Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-40 lg:hidden bg-[#FAF8F3] bg-paper-grain pt-24 pb-8 px-6 flex flex-col justify-between overflow-y-auto"
          >
            <div>
              <p className="text-sm font-semibold text-[#4A4650] mb-5">Navigation Directory</p>
              <nav aria-label="Mobile navigation" className="divide-y divide-[#29272C]/12 border-y border-[#29272C]/12">
                {portfolioConfig.navigation.map((item, idx) => (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.04 * idx, duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(item.id);
                    }}
                    className="flex items-center justify-between min-h-[52px] py-3.5 text-xl sm:text-2xl font-bold text-[#29272C] hover:text-[#4A4650] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C] rounded-lg"
                  >
                    <span className="flex items-baseline gap-4">
                      <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">0{idx + 1}</span>
                      <span>{item.label}</span>
                    </span>
                    <ArrowUpRight className="w-5 h-5 text-[#4A4650]" aria-hidden="true" />
                  </motion.a>
                ))}
              </nav>
            </div>

            <div className="pt-8 space-y-4">
              <div className="p-5 rounded-2xl bg-[#F1EEE7] border border-[#29272C]/12">
                <p className="font-editorial italic text-xl text-[#29272C]">
                  {portfolioConfig.identity.name}
                </p>
                <p className="text-sm text-[#4A4650] mt-1">{portfolioConfig.identity.role}</p>
                <a
                  href="/Christine_Balbuena_CV.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    setMobileOpen(false);
                  }}
                  className="mt-4 w-full min-h-[48px] py-3 px-4 rounded-xl bg-[#29272C] text-[#FAF8F3] text-base font-semibold flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <FileText className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
                  <span>View Resume PDF</span>
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
