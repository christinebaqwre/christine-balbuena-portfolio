import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { portfolioConfig } from '../config/portfolioData';
import { portfolioEase } from '../lib/motion';

export function Footer() {
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="relative bg-[#29272C] text-[#FAF8F3]">
      {/* Subtle Pastel Top Rule */}
      <div aria-hidden="true" className="grid grid-cols-4 h-1 w-full">
        <div className="bg-[#C9B8F0]" />
        <div className="bg-[#C5D2B9]" />
        <div className="bg-[#E9C6CD]" />
        <div className="bg-[#F1E7B9]" />
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.18 }}
        transition={{ duration: 0.55, ease: portfolioEase }}
        className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-14 md:py-16"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#FAF8F3]/15">
          <div className="space-y-2">
            <p className="text-sm font-semibold tracking-[0.1em] uppercase text-[#C9B8F0]">
              {portfolioConfig.identity.role}
            </p>
            <h2 className="font-sans-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#FAF8F3]">
              Christine SP.{' '}
              <span className="font-editorial italic font-semibold text-[#E9C6CD]">
                Balbuena
              </span>
            </h2>
          </div>

          <motion.button
            type="button"
            onClick={scrollToTop}
            whileHover={prefersReduced ? undefined : { y: -2 }}
            whileTap={prefersReduced ? undefined : { scale: 0.98 }}
            transition={{ duration: 0.2, ease: portfolioEase }}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#FAF8F3] hover:bg-[#C9B8F0] text-[#29272C] text-sm font-bold transition-colors self-start md:self-auto whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FAF8F3]"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </motion.button>
        </div>

        <div className="pt-8 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 items-center">
          <nav aria-label="Footer navigation" className="md:col-span-6 flex flex-wrap gap-x-5 gap-y-2">
            {portfolioConfig.navigation.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.id);
                }}
                className="motion-footer-link inline-flex items-center min-h-[44px] px-1 text-sm sm:text-base text-[#FAF8F3]/90 hover:text-[#C9B8F0] whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9B8F0]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="md:col-span-3 flex flex-wrap gap-x-5 gap-y-2">
            {portfolioConfig.contact.details
              .filter((detail) => detail.href)
              .map((detail) => (
                <a
                  key={detail.id}
                  href={detail.href}
                  target={detail.href?.startsWith('http') ? '_blank' : undefined}
                  rel={detail.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className="motion-footer-link inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm sm:text-base text-[#FAF8F3]/90 hover:text-[#C5D2B9] whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5D2B9]"
                >
                  <span>{detail.label}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              ))}
            {portfolioConfig.contact.details.every((detail) => !detail.href) && (
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('contact');
                }}
                className="motion-footer-link inline-flex items-center gap-1.5 min-h-[44px] px-1 text-sm sm:text-base text-[#FAF8F3]/90 hover:text-[#C5D2B9] whitespace-nowrap rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5D2B9]"
              >
                <span>Contact Details</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            )}
          </div>

          <p className="md:col-span-3 md:text-right text-sm text-[#E5E0EB]">
            © {new Date().getFullYear()} Christine SP. Balbuena
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
