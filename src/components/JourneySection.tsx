import { useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useScroll, useSpring } from 'motion/react';
import { Award, Compass, FolderGit2, GraduationCap } from 'lucide-react';
import { portfolioConfig, type JourneyEntry } from '../config/portfolioData';
import { portfolioEase, riseReveal, staggerReveal } from '../lib/motion';

const entryIcons = [Award, GraduationCap, FolderGit2, Compass];

export function JourneySection() {
  const prefersReduced = useReducedMotion();
  const entries = portfolioConfig.journey.entries;
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 72%', 'end 38%'],
  });
  const timelineProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <section
      id="journey"
      className="relative py-20 md:py-28 bg-[#F1EEE7] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 border-b border-[#29272C]/12">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                04
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.journey.sectionLabel}
              </p>
            </div>
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.4vw,2.95rem)] leading-[1.1] tracking-tight text-[#29272C]">
              {portfolioConfig.journey.heading}
            </h2>
          </div>

          <p className="text-sm font-medium text-[#4A4650]">
            {portfolioConfig.journey.editableCaption}
          </p>
        </div>

        {/* Straight Vertical Timeline (Line & Markers on Left, Cards on Right) */}
        <div ref={timelineRef} className="relative mt-12 max-w-4xl">
          <div
            aria-hidden="true"
            className="absolute left-[21px] sm:left-[27px] top-0 bottom-0 w-[2px] bg-[#29272C]/12"
          />
          <motion.div
            aria-hidden="true"
            style={{ scaleY: prefersReduced ? 1 : timelineProgress }}
            className="absolute left-[21px] sm:left-[27px] top-0 bottom-0 w-[2px] origin-top bg-gradient-to-b from-[#A994DC] via-[#C9B8F0] to-[#C5D2B9]"
          />
          {entries.map((entry: JourneyEntry, idx: number) => {
            const Icon = entryIcons[idx % entryIcons.length];
            const isLast = idx === entries.length - 1;
            const isDarkMarker = entry.markerBg === '#29272C';
            const isMinorMilestone = entry.id === 'grade-11-poetry';

            return (
              <motion.div
                key={entry.id}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.22 }}
                transition={{
                  duration: 0.48,
                  delay: prefersReduced ? 0 : idx * 0.07,
                  ease: portfolioEase,
                }}
                className="relative z-10 grid grid-cols-[44px_minmax(0,1fr)] sm:grid-cols-[56px_minmax(0,1fr)] gap-4 sm:gap-7 items-stretch"
              >
                {/* Left Vertical Rail + Marker */}
                <div className="flex flex-col items-center">
                  <motion.div
                    style={{
                      backgroundColor: isMinorMilestone ? '#FAF8F3' : entry.markerBg,
                    }}
                    initial={prefersReduced ? false : { scale: 0.88, opacity: 0.72 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.42, ease: portfolioEase }}
                    className={`relative z-10 rounded-xl border flex items-center justify-center shrink-0 ${
                      isMinorMilestone
                        ? 'w-9 h-9 border-[#29272C]/14 mt-1.5 opacity-90'
                        : 'w-11 h-11 sm:w-12 sm:h-12 border-[#29272C]/20 shadow-xs'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`${
                        isMinorMilestone
                          ? 'w-4 h-4 text-[#4A4650]'
                          : isDarkMarker
                            ? 'w-5 h-5 text-[#FAF8F3]'
                            : 'w-5 h-5 text-[#29272C]'
                      }`}
                    />
                  </motion.div>
                </div>

                {/* Right Aligned Milestone Card */}
                <div
                  className={`${
                    isLast ? 'pb-0' : isMinorMilestone ? 'pb-5 sm:pb-6' : 'pb-7 sm:pb-9'
                  } min-w-0`}
                >
                  <motion.article
                    variants={staggerReveal}
                    initial={prefersReduced ? false : 'hidden'}
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    style={{
                      backgroundColor: isMinorMilestone
                        ? 'rgba(250, 248, 243, 0.72)'
                        : entry.surfaceBg,
                    }}
                    className={`rounded-2xl border transition-colors ${
                      isMinorMilestone
                        ? 'w-full max-w-lg p-4 sm:p-4.5 border-[#29272C]/10'
                        : 'w-full p-6 sm:p-8 border-[#29272C]/16 shadow-[0_6px_20px_-14px_rgba(41,39,44,0.18)]'
                    }`}
                  >
                    <motion.div
                      variants={riseReveal}
                      className={`flex flex-wrap items-center justify-between gap-2 border-b border-[#29272C]/12 ${
                        isMinorMilestone ? 'pb-2.5' : 'pb-3'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`px-3 py-1 rounded-md border border-[#29272C]/15 font-semibold text-[#29272C] text-[15px] ${
                            isMinorMilestone ? 'bg-[#F1EEE7]' : 'bg-[#FAF8F3]/92'
                          }`}
                        >
                          {entry.periodLabel}
                        </span>
                        <span className="text-[15px] font-semibold text-[#3B3741]">
                          {entry.type}
                        </span>
                      </div>

                      <span className="text-[15px] font-medium text-[#3B3741]">
                        {entry.context}
                      </span>
                    </motion.div>

                    <motion.h3
                      variants={riseReveal}
                      className={`font-sans-display font-bold text-[#29272C] leading-snug ${
                        isMinorMilestone
                          ? 'text-[17px] sm:text-lg mt-3'
                          : 'text-xl sm:text-2xl mt-4'
                      }`}
                    >
                      {entry.title}
                    </motion.h3>

                    <motion.p
                      variants={riseReveal}
                      className={`leading-relaxed text-[#29272C] ${
                        isMinorMilestone
                          ? 'text-[15px] mt-1.5'
                          : 'text-base sm:text-[17px] mt-2.5'
                      }`}
                    >
                      {entry.summary}
                    </motion.p>

                    <motion.div
                      variants={staggerReveal}
                      className={`border-t border-[#29272C]/12 flex flex-wrap gap-2 ${
                        isMinorMilestone ? 'mt-3 pt-3' : 'mt-5 pt-4'
                      }`}
                    >
                      {entry.takeaways.map((tag) => (
                        <motion.span
                          key={tag}
                          variants={riseReveal}
                          className={`px-3 py-1 rounded-md border border-[#29272C]/12 text-[15px] font-medium text-[#29272C] ${
                            isMinorMilestone ? 'bg-[#F1EEE7]/85' : 'bg-[#FAF8F3]/85'
                          }`}
                        >
                          {tag}
                        </motion.span>
                      ))}
                    </motion.div>
                  </motion.article>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
