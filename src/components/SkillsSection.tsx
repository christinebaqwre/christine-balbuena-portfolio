import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { portfolioConfig, type SkillCategory } from '../config/portfolioData';

type FilterType = 'all' | 'code' | 'ml' | 'tools' | 'docs';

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

  const visibleCategories = portfolioConfig.skills.categories.filter((cat) =>
    filter === 'all' ? true : cat.group === filter,
  );

  const filterButtons: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'code', label: 'Web, Mobile & Database' },
    { id: 'ml', label: 'ML & Data' },
    { id: 'docs', label: 'Documentation & Design' },
    { id: 'tools', label: 'Tools & Deployment' },
  ];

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

          <div
            role="tablist"
            aria-label="Filter skills by category"
            className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-[#F1EEE7] border border-[#29272C]/14 self-start lg:self-auto"
          >
            {filterButtons.map((btn) => {
              const active = filter === btn.id;
              return (
                <button
                  key={btn.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(btn.id)}
                  className={`min-h-[44px] px-4 sm:px-5 py-2.5 rounded-lg text-sm sm:text-[15px] font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C] ${
                    active
                      ? 'bg-[#29272C] text-[#FAF8F3] shadow-xs'
                      : 'text-[#4A4650] hover:text-[#29272C] hover:bg-[#FAF8F3]/80'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Rows with Soft Skill Chips */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="divide-y divide-[#29272C]/14 border-y border-[#29272C]/16"
        >
          {visibleCategories.map((category: SkillCategory) => {
            const chipBg = SOFT_CHIP_BG[category.id] ?? '#F1EEE7';
            return (
              <div
                key={category.id}
                className="py-7 sm:py-9 flex flex-col md:grid md:grid-cols-12 gap-4 md:gap-8 md:items-start"
              >
                {/* Category Title Column (stacked on top on mobile) */}
                <div className="md:col-span-4 flex items-start gap-3.5 pt-1">
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: category.swatchColor }}
                    className="mt-1.5 w-3.5 h-3.5 rounded-[4px] border border-[#29272C]/25 shrink-0"
                  />
                  <h3 className="font-sans-display font-bold text-lg sm:text-xl leading-snug text-[#29272C]">
                    {category.title}
                  </h3>
                </div>

                {/* Technology Chips Column */}
                <div className="md:col-span-8">
                  <ul className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                    {category.items.map((skill) => (
                      <li
                        key={skill}
                        style={{ backgroundColor: chipBg }}
                        className="px-4 py-2 rounded-lg border border-[#29272C]/14 text-[15px] sm:text-base font-medium text-[#29272C] shadow-[0_1px_2px_rgba(41,39,44,0.03)]"
                      >
                        {skill}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
