import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useScroll, useSpring, useTransform } from 'motion/react';
import { portfolioConfig } from '../config/portfolioData';
import { portfolioEase, riseReveal, staggerReveal } from '../lib/motion';
import { SafeImage } from './SafeImage';

const imageRevealVariants = {
  hidden: {},
  visible: {},
};

const imageMaskVariants = {
  hidden: { clipPath: 'inset(0 100% 0 0)' },
  visible: {
    clipPath: 'inset(0 0% 0 0)',
    transition: { duration: 0.9, ease: portfolioEase },
  },
};

export function AboutSection() {
  const prefersReduced = useReducedMotion();
  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: imageRef,
    offset: ['start end', 'end start'],
  });
  const imageOffset = useSpring(
    useTransform(scrollYProgress, [0, 1], ['-3%', '3%']),
    { stiffness: 120, damping: 30, mass: 0.3 },
  );

  return (
    <section
      id="about"
      className="relative py-20 md:py-28 bg-[#F1EEE7] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Column: Editorial Photo Plate */}
          <motion.div
            variants={staggerReveal}
            initial={prefersReduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-5 space-y-4"
          >
            <motion.div variants={riseReveal} className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                01
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.about.sectionLabel}
              </p>
            </motion.div>

            <motion.div variants={riseReveal} className="relative pt-3 pl-3">
              <div
                aria-hidden="true"
                className="absolute top-0 left-0 right-4 bottom-4 rounded-lg bg-[#E9C6CD]/70 border border-[#29272C]/12"
              />
              <motion.div
                ref={imageRef}
                variants={imageRevealVariants}
                initial={prefersReduced ? false : 'hidden'}
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                className="motion-project-media relative z-10 rounded-lg overflow-hidden aspect-[4/3] bg-[#FAF8F3] border border-[#29272C]/15"
              >
                <motion.div
                  variants={imageMaskVariants}
                  style={{ y: prefersReduced ? 0 : imageOffset }}
                  className="w-full h-full"
                >
                  <SafeImage
                    src={portfolioConfig.identity.aboutPhoto}
                    alt={portfolioConfig.identity.aboutPhotoAlt}
                    fallbackTitle="Workspace"
                    fallbackBg="#FAF8F3"
                    className="motion-project-image w-full h-full object-cover"
                  />
                </motion.div>
              </motion.div>
            </motion.div>

            <motion.p variants={riseReveal} className="text-sm font-medium text-[#4A4650] pt-1">
              {portfolioConfig.identity.name} · {portfolioConfig.identity.locationNote}
            </motion.p>
          </motion.div>

          {/* Right Column: Personal Bio & Ruled Facts Ledger */}
          <motion.div
            variants={staggerReveal}
            initial={prefersReduced ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="lg:col-span-7 space-y-8 lg:pt-8"
          >
            <motion.h2 variants={riseReveal} className="font-sans-display font-extrabold text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.12] tracking-tight text-[#29272C] text-balance">
              {portfolioConfig.about.heading}
            </motion.h2>

            <motion.div variants={staggerReveal} className="space-y-4 text-base sm:text-[17px] leading-[1.7] text-[#29272C] max-w-2xl">
              {portfolioConfig.about.paragraphs.map((paragraph, idx) => (
                <motion.p key={idx} variants={riseReveal}>{paragraph}</motion.p>
              ))}
            </motion.div>

            {/* Ruled Specification Ledger */}
            <motion.dl variants={staggerReveal} className="divide-y divide-[#29272C]/14 border-y border-[#29272C]/16">
              {portfolioConfig.about.facts.map((fact) => (
                <motion.div
                  key={fact.label}
                  variants={riseReveal}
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
                </motion.div>
              ))}
            </motion.dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
