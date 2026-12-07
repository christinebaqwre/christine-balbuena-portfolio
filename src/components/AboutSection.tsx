import { motion, useReducedMotion } from 'motion/react';
import { portfolioConfig } from '../config/portfolioData';
import { SafeImage } from './SafeImage';

export function AboutSection() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="about"
      className="relative py-20 md:py-28 bg-[#F1EEE7] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
        >
          {/* Left Column: Editorial Photo Plate */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                01
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.about.sectionLabel}
              </p>
            </div>

            <div className="relative pt-3 pl-3">
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-4 bottom-4 rounded-lg bg-[#E9C6CD]/70 border border-[#29272C]/12"
              />
              <div className="relative z-10 rounded-lg overflow-hidden aspect-[4/3] bg-[#FAF8F3] border border-[#29272C]/15">
                <SafeImage
                  src={portfolioConfig.identity.aboutPhoto}
                  alt={portfolioConfig.identity.aboutPhotoAlt}
                  fallbackTitle="Workspace"
                  fallbackBg="#FAF8F3"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <p className="text-sm font-medium text-[#4A4650] pt-1">
              {portfolioConfig.identity.name} · {portfolioConfig.identity.locationNote}
            </p>
          </div>

          {/* Right Column: Personal Bio & Ruled Facts Ledger */}
          <div className="lg:col-span-7 space-y-8 lg:pt-8">
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.12] tracking-tight text-[#29272C] text-balance">
              {portfolioConfig.about.heading}
            </h2>

            <div className="space-y-4 text-base sm:text-[17px] leading-[1.7] text-[#29272C] max-w-2xl">
              {portfolioConfig.about.paragraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            {/* Ruled Specification Ledger */}
            <dl className="divide-y divide-[#29272C]/14 border-y border-[#29272C]/16">
              {portfolioConfig.about.facts.map((fact) => (
                <div
                  key={fact.label}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-baseline"
                >
                  <dt className="sm:col-span-4 flex items-center gap-2.5 text-sm font-semibold uppercase tracking-wider text-[#4A4650]">
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: fact.swatch }}
                      className="w-3 h-3 rounded-[3px] border border-[#29272C]/25 shrink-0"
                    />
                    <span>{fact.label}</span>
                  </dt>
                  <dd className="sm:col-span-8 text-base font-medium text-[#29272C]">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
