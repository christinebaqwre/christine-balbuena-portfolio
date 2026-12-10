import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { portfolioConfig, type SkillCategory } from '../config/portfolioData';
import { portfolioEase, resetPointerSpotlight, trackPointerSpotlight } from '../lib/motion';

type FilterType = 'all' | 'code' | 'ml' | 'tools' | 'docs';
type CategoryFilter = Exclude<FilterType, 'all'>;

const SOFT_CHIP_BG: Record<string, string> = {
  programming: '#F1ECF9',
  frontend: '#FCEFF2',
  backend: '#EDF2E7',
  database: '#FAF4D9',
  'ml-data': '#F9EAEE',
  'libraries-tools': '#EFEBF8',
  'deployment-supporting': '#EEEDE8',
  'system-documentation': '#F3EFFA',
};

export function SkillsSection() {
  const prefersReduced = useReducedMotion();
  const [filter, setFilter] = useState<FilterType>('all');
  const marqueeTrackRef = useRef<HTMLDivElement>(null);

  const visibleCategories = portfolioConfig.skills.categories.filter((cat) =>
    filter === 'all' ? true : cat.group === filter,
  );

  const filterButtons: { id: CategoryFilter; label: string }[] = [
    { id: 'code', label: 'Web, Mobile & Database' },
    { id: 'ml', label: 'ML & Data' },
    { id: 'docs', label: 'Documentation & Design' },
    { id: 'tools', label: 'Tools & Deployment' },
  ];

  const handleFilterClick = (id: CategoryFilter) => {
    if (filter === id) {
      setFilter('all');
      marqueeTrackRef.current?.getAnimations().forEach((animation) => {
        animation.currentTime = 0;
      });
      return;
    }

    setFilter(id);
  };

  return (
    <section
      id="skills"
      className="relative py-20 md:py-28 bg-[#FAF8F3] border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                02
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.skills.sectionLabel}
              </p>
            </div>
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.2vw,2.75rem)] leading-[1.1] tracking-tight text-[#29272C]">
              {portfolioConfig.skills.heading}
            </h2>
          </div>

          <div className="skill-filter-marquee w-full min-w-0 max-w-full overflow-hidden rounded-xl border border-[#29272C]/14 bg-[#F1EEE7] p-1.5 lg:w-auto">
            <div ref={marqueeTrackRef} className="skill-filter-track">
              <div
                role="group"
                aria-label="Filter skills by category"
                className="skill-filter-set"
              >
                {filterButtons.map((btn) => {
                  const active = filter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleFilterClick(btn.id)}
                      className={`skill-filter-button min-h-[44px] px-3 sm:px-4 py-2.5 rounded-lg text-sm sm:text-[15px] font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C] ${
                        active
                          ? 'is-selected bg-[#29272C] text-[#FAF8F3] shadow-xs'
                          : 'text-[#4A4650]'
                      }`}
                    >
                      <span className="relative z-10">{btn.label}</span>
                    </button>
                  );
                })}
              </div>

              <div aria-hidden="true" className="skill-filter-set skill-filter-copy">
                {filterButtons.map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    tabIndex={-1}
                    onClick={() => handleFilterClick(btn.id)}
                    className={`skill-filter-button min-h-[44px] px-3 sm:px-4 py-2.5 rounded-lg text-sm sm:text-[15px] font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                      filter === btn.id
                        ? 'is-selected bg-[#29272C] text-[#FAF8F3] shadow-xs'
                        : 'text-[#4A4650]'
                    }`}
                  >
                    <span className="relative z-10">{btn.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Category Rows with Soft Skill Chips */}
        <div className="divide-y divide-[#29272C]/14 border-y border-[#29272C]/16">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleCategories.map((category: SkillCategory, categoryIndex) => {
              const chipBg = SOFT_CHIP_BG[category.id] ?? '#F1EEE7';
              return (
                <motion.div
                  key={category.id}
                  layout={!prefersReduced}
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                  viewport={{ once: false, amount: 0.1 }}
                  transition={{
                    duration: 0.34,
                    delay: prefersReduced ? 0 : categoryIndex * 0.025,
                    ease: portfolioEase,
                    layout: { duration: 0.3, ease: portfolioEase },
                  }}
                  onPointerMove={trackPointerSpotlight}
                  onPointerLeave={resetPointerSpotlight}
                  className="motion-row-light group/skill-row -mx-3 rounded-xl px-3 py-7 sm:py-9 flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-8 md:items-start transition-colors duration-300 hover:bg-white/45"
                >
                {/* Category Title Column (stacked on top on mobile) */}
                <div className="md:col-span-4 flex items-start gap-3.5 pt-1">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: category.swatchColor }}
                    className="mt-1.5 w-3.5 h-3.5 rounded-[4px] border border-[#29272C]/25 shrink-0 transition-transform duration-300 group-hover/skill-row:scale-125"
                  />
                  <h3 className="font-sans-display font-bold text-lg sm:text-xl leading-snug text-[#29272C]">
                    {category.title}
                  </h3>
                </div>

                {/* Technology Chips Column */}
                <div className="md:col-span-8">
                  <ul className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    {category.items.map((skill) => (
                      <motion.li
                        key={skill}
                        style={{ backgroundColor: chipBg }}
                        whileHover={prefersReduced ? undefined : { y: -2, scale: 1.025 }}
                        transition={{ duration: 0.2, ease: portfolioEase }}
                        className="px-4 py-2 rounded-lg border border-[#29272C]/14 text-[15px] sm:text-base font-medium text-[#29272C] shadow-[0_1px_2px_rgba(41,39,44,0.03)] transition-[border-color,box-shadow] duration-200 hover:border-[#A994DC]/65 hover:shadow-sm"
                      >
                        {skill}
                      </motion.li>
                    ))}
                  </ul>
                </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
