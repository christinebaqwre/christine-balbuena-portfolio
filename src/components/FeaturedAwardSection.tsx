import { motion, useReducedMotion } from 'motion/react';
import { Eye, Trophy } from 'lucide-react';
import { portfolioConfig, type ProjectItem } from '../config/portfolioData';
import { portfolioEase } from '../lib/motion';

interface FeaturedAwardSectionProps {
  onViewProject: (project: ProjectItem) => void;
}

const awardCardVariants = {
  hidden: { opacity: 0, y: 22, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.62,
      ease: portfolioEase,
      delayChildren: 0.08,
      staggerChildren: 0.1,
    },
  },
};

const awardStaggerVariants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.05,
      staggerChildren: 0.08,
    },
  },
};

const awardItemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.46, ease: portfolioEase },
  },
};

const awardSealVariants = {
  hidden: { opacity: 0, scale: 0.82, rotate: -8 },
  visible: {
    opacity: 1,
    scale: 1,
    rotate: 0,
    transition: { duration: 0.68, delay: 0.06, ease: portfolioEase },
  },
};

const staticVariants = { hidden: {}, visible: {} };

function LaurelTrophyCrest() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="w-12 h-12 sm:w-14 sm:h-14 text-[#7D5B14]"
    >
      {/* Left laurel arc */}
      <path
        d="M17 48C10.5 41.5 8.5 31.5 11.5 22.5M14 43.5C11 42 9 39.5 8.5 36.5M11.5 36C9.5 34 8.5 31 9 28M12 28.5C11 26 11.5 23 13.5 20.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right laurel arc */}
      <path
        d="M47 48C53.5 41.5 55.5 31.5 52.5 22.5M50 43.5C53 42 55 39.5 55.5 36.5M52.5 36C54.5 34 55.5 31 55 28M52 28.5C53 26 52.5 23 50.5 20.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Minimalist architectural trophy cup */}
      <path
        d="M23 18H41V27C41 31.9706 36.9706 36 32 36C27.0294 36 23 31.9706 23 27V18Z"
        fill="#EFE0B4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M23 21H18.5C18.5 25.5 20 28.5 23 29.5M41 21H45.5C45.5 25.5 44 28.5 41 29.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 36V44M25.5 44H38.5M23.5 48H40.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FeaturedAwardSection({ onViewProject }: FeaturedAwardSectionProps) {
  const prefersReduced = useReducedMotion();
  const award = portfolioConfig.featuredAward;
  const nutriTrackProject = portfolioConfig.projects.items[0];
  const cardVariants = prefersReduced ? staticVariants : awardCardVariants;
  const staggerVariants = prefersReduced ? staticVariants : awardStaggerVariants;
  const itemVariants = prefersReduced ? staticVariants : awardItemVariants;
  const sealVariants = prefersReduced ? staticVariants : awardSealVariants;

  return (
    <section
      id="featured-recognition"
      aria-labelledby="featured-award-heading"
      className="relative py-14 md:py-20 bg-[#FAF8F3] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        <motion.div
          variants={cardVariants}
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="relative rounded-2xl border border-[#8A6A24]/30 bg-linear-to-br from-[#FBF7EB] via-[#FAF8F3] to-[#F3EDE0] p-6 sm:p-8 lg:p-11 shadow-[0_18px_48px_-32px_rgba(41,39,44,0.22)]"
        >
          {/* Subtle architectural corner marks */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-1 -left-1 w-3.5 h-3.5 border-t-2 border-l-2 border-[#8A6A24]/65 rounded-tl-xs"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 -right-1 w-3.5 h-3.5 border-r-2 border-b-2 border-[#8A6A24]/65 rounded-br-xs"
          />

          <motion.div
            variants={staggerVariants}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
          >
            {/* Primary Award Typography & Project Connection */}
            <motion.div variants={staggerVariants} className="lg:col-span-8 space-y-5">
              <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 text-sm font-semibold text-[#5C410C]">
                <span className="inline-flex items-center gap-2 uppercase tracking-[0.12em]">
                  <Trophy className="w-4 h-4 text-[#8A6A24]" aria-hidden="true" />
                  <span>{award.sectionLabel}</span>
                </span>
                <span aria-hidden="true" className="text-[#8A6A24]/60">
                  ·
                </span>
                <span className="text-[#4A4650]">{award.eventLabel}</span>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-3">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h2
                    id="featured-award-heading"
                    className="font-sans-display font-extrabold text-[clamp(2rem,3.8vw,3.15rem)] leading-[1.04] tracking-tight text-[#29272C]"
                  >
                    {award.awardTitle}
                  </h2>
                  <span className="font-editorial italic text-xl sm:text-2xl font-semibold text-[#5C410C]">
                    Capstone Achievement
                  </span>
                </div>

                <p className="font-sans-display font-bold text-lg sm:text-[1.35rem] leading-snug text-[#29272C] max-w-3xl text-balance">
                  {award.projectTitle}
                </p>
              </motion.div>

              <motion.p variants={itemVariants} className="text-base sm:text-[17px] leading-relaxed text-[#3B3741] max-w-2xl">
                {award.recognition}
              </motion.p>

              {nutriTrackProject && (
                <motion.div variants={itemVariants} className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onViewProject(nutriTrackProject)}
                    className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#29272C] hover:bg-[#3A3740] text-[#FAF8F3] text-sm sm:text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                  >
                    <Eye className="w-4 h-4 text-[#E6C97A]" aria-hidden="true" />
                    <span>Explore NutriTrack</span>
                  </button>
                </motion.div>
              )}
            </motion.div>

            {/* Right Column: Restrained Metallic Award Seal & Summary */}
            <motion.div
              variants={staggerVariants}
              className="lg:col-span-4 lg:border-l lg:border-[#8A6A24]/25 lg:pl-9 pt-6 lg:pt-0 border-t lg:border-t-0 border-[#8A6A24]/20 flex flex-row lg:flex-col items-center lg:items-start gap-5"
            >
              <motion.div
                variants={sealVariants}
                className="w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-[#F6ECCB]/75 border border-[#8A6A24]/35 flex items-center justify-center shrink-0 shadow-xs"
              >
                <LaurelTrophyCrest />
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-1.5 min-w-0">
                <p className="font-mono-tabular text-sm font-semibold uppercase tracking-[0.1em] text-[#5C410C]">
                  {award.eventLabel}
                </p>
                <p className="font-editorial italic text-xl sm:text-2xl font-semibold text-[#29272C] leading-tight">
                  {award.awardTitle}
                </p>
                <p className="text-sm sm:text-[15px] font-medium text-[#4A4650] leading-snug">
                  BS Information Systems Capstone Project
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
