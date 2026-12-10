import { motion, useReducedMotion } from 'motion/react';
import { portfolioConfig } from '../config/portfolioData';
import { portfolioEase, riseReveal, staggerReveal } from '../lib/motion';

export function InterestsSection() {
  const prefersReduced = useReducedMotion();
  const items = portfolioConfig.interests.items;

  return (
    <section
      id="interests"
      className="relative py-20 md:py-24 bg-[#FAF8F3] border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Clean Section Intro (No Duplicate Highlight Card) */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, x: -12 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.52, ease: portfolioEase }}
            className="lg:col-span-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                05
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.interests.sectionLabel}
              </p>
            </div>
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.4vw,2.75rem)] leading-[1.1] tracking-tight text-[#29272C]">
              {portfolioConfig.interests.heading}
            </h2>
            <p className="text-base leading-relaxed text-[#29272C] pt-1">
              {portfolioConfig.interests.description}
            </p>
          </motion.div>

          {/* Right Column: Compact 5-Item Ruled List */}
          <motion.ul
            variants={staggerReveal}
            initial={prefersReduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="lg:col-span-8 divide-y divide-[#29272C]/14 border-y border-[#29272C]/16"
          >
            {items.map((item) => (
              <motion.li
                key={item.id}
                variants={riseReveal}
                whileHover={prefersReduced ? undefined : { x: 4 }}
                transition={{ duration: 0.25, ease: portfolioEase }}
                className="group py-5 px-3 sm:px-4 rounded-lg hover:bg-[#F1EEE7]/65 transition-colors duration-200 flex items-start gap-4 sm:gap-5"
              >
                <span className="font-mono-tabular text-sm font-semibold text-[#4A4650] pt-1 shrink-0">
                  {item.index}
                </span>

                <div className="flex-1 min-w-0 space-y-1.5">
                  <h3 className="font-sans-display font-bold text-lg sm:text-xl text-[#29272C] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-base text-[#3B3741] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  style={{ backgroundColor: item.surfaceBg }}
                  className="w-3.5 h-3.5 rounded-[4px] border border-[#29272C]/25 mt-2 shrink-0 transition-transform duration-300 group-hover:scale-125"
                />
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
    </section>
  );
}
