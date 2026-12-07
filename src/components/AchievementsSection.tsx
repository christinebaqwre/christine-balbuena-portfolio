import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Trophy } from 'lucide-react';
import { portfolioConfig, type AchievementItem } from '../config/portfolioData';
import { portfolioEase, resetPointerSpotlight, trackPointerSpotlight } from '../lib/motion';

const achievementListVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const achievementCardVariants = {
  hidden: { opacity: 0, clipPath: 'inset(0 0 12% 0)' },
  visible: {
    opacity: 1,
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.55, ease: portfolioEase },
  },
};

interface AchievementsSectionProps {
  onSelectAchievement: (achievement: AchievementItem) => void;
}

export function AchievementsSection({ onSelectAchievement }: AchievementsSectionProps) {
  const prefersReduced = useReducedMotion();

  return (
    <section
      id="achievements"
      className="relative py-20 md:py-28 bg-[#EEF2E9] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#29272C]/12">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                06
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.achievements.sectionLabel}
              </p>
            </div>
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.4vw,2.95rem)] leading-[1.1] tracking-tight text-[#29272C]">
              {portfolioConfig.achievements.heading}
            </h2>
          </div>

          <p className="text-sm font-medium text-[#4A4650]">
            {portfolioConfig.achievements.editableCaption}
          </p>
        </div>

        {/* Clean Archival Folio Grid */}
        <motion.div
          variants={achievementListVariants}
          initial={prefersReduced ? false : 'hidden'}
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10"
        >
          {portfolioConfig.achievements.items.map((item) => {
            if (item.isFeaturedAward) {
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectAchievement(item)}
                  variants={achievementCardVariants}
                  onPointerMove={trackPointerSpotlight}
                  onPointerLeave={resetPointerSpotlight}
                  style={{ backgroundColor: item.surfaceBg }}
                  className="motion-spotlight md:col-span-2 group text-left rounded-xl border border-[#8A6A24]/35 p-6 sm:p-8 flex flex-col justify-between gap-6 hover:border-[#8A6A24]/65 cursor-pointer shadow-[0_10px_28px_-20px_rgba(41,39,44,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <div className="w-full flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#8A6A24]/25">
                    <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C410C]">
                      <Trophy className="w-4 h-4 text-[#7D5B14]" aria-hidden="true" />
                      <span>{item.category}</span>
                    </span>
                    <span className="font-mono-tabular text-sm font-semibold text-[#5C410C]">
                      {item.index}
                    </span>
                  </div>

                  <div className="w-full flex flex-col lg:flex-row lg:items-end justify-between gap-5">
                    <div className="space-y-2.5 max-w-4xl">
                      <h3 className="font-sans-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#29272C]">
                        {item.title}
                      </h3>
                      {item.subtitle && (
                        <p className="font-editorial italic font-semibold text-xl sm:text-2xl text-[#29272C] leading-snug">
                          {item.subtitle}
                        </p>
                      )}
                      <p className="text-base font-medium text-[#3B3741] pt-0.5">
                        {item.issuerLabel}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-sm font-semibold text-[#5C410C]">
                      <span>View Recognition</span>
                      <ArrowUpRight
                        className="w-5 h-5 text-[#5C410C] group-hover:text-[#29272C] transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </motion.button>
              );
            }

            return (
              <motion.button
                key={item.id}
                type="button"
                onClick={() => onSelectAchievement(item)}
                variants={achievementCardVariants}
                onPointerMove={trackPointerSpotlight}
                onPointerLeave={resetPointerSpotlight}
                style={{ backgroundColor: item.surfaceBg }}
                className="motion-spotlight group text-left rounded-xl border border-[#29272C]/16 p-6 flex flex-col justify-between min-h-[220px] hover:border-[#29272C]/40 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
              >
                <div className="w-full space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#29272C]/12">
                    <span className="text-sm font-semibold text-[#3B3741]">
                      {item.category}
                    </span>
                    <span className="font-mono-tabular text-sm font-semibold text-[#3B3741]">
                      {item.index}
                    </span>
                  </div>

                  <h3 className="font-editorial italic font-semibold text-xl sm:text-2xl text-[#29272C] leading-snug">
                    {item.title}
                  </h3>
                </div>

                <div className="w-full pt-6 mt-4 flex items-end justify-between gap-3">
                  <div className="text-sm text-[#3B3741] space-y-1">
                    <p className="font-semibold text-[#29272C]">{item.issuerLabel}</p>
                    {item.dateLabel && <p className="font-medium">{item.dateLabel}</p>}
                  </div>

                  <ArrowUpRight
                    className="w-5 h-5 text-[#3B3741] group-hover:text-[#29272C] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
