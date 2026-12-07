import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Eye, Trophy } from 'lucide-react';
import { portfolioConfig, type ProjectItem } from '../config/portfolioData';
import { portfolioEase, resetPointerSpotlight, trackPointerSpotlight } from '../lib/motion';
import { SafeImage } from './SafeImage';

const projectListVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

const projectCardVariants = {
  hidden: { opacity: 0, clipPath: 'inset(0 0 12% 0)' },
  visible: {
    opacity: 1,
    clipPath: 'inset(0 0 0% 0)',
    transition: { duration: 0.58, ease: portfolioEase },
  },
};

interface ProjectsSectionProps {
  onSelectProject: (project: ProjectItem, initialTab?: 'overview' | 'source') => void;
}

export function ProjectsSection({ onSelectProject }: ProjectsSectionProps) {
  const prefersReduced = useReducedMotion();
  const [noticeProjectId, setNoticeProjectId] = useState<string | null>(null);

  const [featuredProject, ...additionalProjects] = portfolioConfig.projects.items;

  const handleContactJump = () => {
    const target = document.getElementById('contact');
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section
      id="work"
      className="relative py-20 md:py-28 bg-[#F4F1F8] bg-paper-grain border-b border-[#29272C]/12"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12">
        {/* Section Header */}
        <div className="pb-10 border-b border-[#29272C]/12">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                03
              </span>
              <span className="h-[1px] w-6 bg-[#29272C]/35" aria-hidden="true" />
              <p className="text-sm font-semibold tracking-[0.12em] uppercase text-[#4A4650]">
                {portfolioConfig.projects.sectionLabel}
              </p>
            </div>
            <h2 className="font-sans-display font-extrabold text-[clamp(1.85rem,3.4vw,2.95rem)] leading-[1.1] tracking-tight text-[#29272C]">
              {portfolioConfig.projects.heading}
            </h2>
          </div>
        </div>

        {/* Featured Project Lead (NutriTrack) */}
        {featuredProject && (
          <motion.article
            initial={prefersReduced ? false : { opacity: 0, clipPath: 'inset(0 0 12% 0)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.58, ease: portfolioEase }}
            className="mt-10 sm:mt-12 pb-14 border-b border-[#29272C]/14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-7 relative pt-2.5 pl-2.5">
              <div
                aria-hidden="true"
                style={{ backgroundColor: featuredProject.frameBg }}
                className="absolute top-0 left-0 right-3 bottom-3 rounded-xl border border-[#29272C]/14"
              />
              <button
                type="button"
                onClick={() => onSelectProject(featuredProject, 'overview')}
                aria-label={`Open details for ${featuredProject.name}`}
                onPointerMove={trackPointerSpotlight}
                onPointerLeave={resetPointerSpotlight}
                className="motion-spotlight motion-project-media group relative z-10 block w-full rounded-xl overflow-hidden bg-[#FAF8F3] border border-[#29272C]/15 aspect-[1877/907] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#29272C]"
              >
                <div className="w-full h-full">
                  <SafeImage
                    src={featuredProject.image}
                    alt={featuredProject.imageAlt}
                    fallbackTitle={featuredProject.name}
                    fallbackBg={featuredProject.frameBg}
                    className="motion-project-image w-full h-full object-cover"
                  />
                </div>
              </button>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#29272C]/12 pb-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#4A4650]">
                    {featuredProject.number}
                  </span>
                  {featuredProject.awardBadge ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#F7EED3] border border-[#8A6A24]/40 text-sm font-bold tracking-[0.04em] text-[#5C410C]">
                      <Trophy className="w-3.5 h-3.5 text-[#7D5B14] shrink-0" aria-hidden="true" />
                      <span>{featuredProject.awardBadge}</span>
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-md bg-[#C5D2B9] border border-[#29272C]/20 text-sm font-semibold text-[#29272C]">
                      Featured Project
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold text-[#4A4650]">
                  {featuredProject.statusLabel}
                </span>
              </div>

              <div>
                <h3 className="font-sans-display font-extrabold text-2xl sm:text-[1.85rem] leading-[1.2] text-[#29272C] tracking-tight">
                  {featuredProject.name}
                </h3>
                <p className="text-sm font-semibold uppercase tracking-wider text-[#4A4650] mt-2">
                  {featuredProject.category}
                </p>
              </div>

              {featuredProject.awardRecognition && (
                <div className="rounded-lg bg-[#FBF6E6] border border-[#8A6A24]/30 px-3.5 py-2.5 flex items-center gap-2.5">
                  <Trophy className="w-4 h-4 text-[#7D5B14] shrink-0" aria-hidden="true" />
                  <p className="text-sm sm:text-[15px] font-bold text-[#29272C]">
                    {featuredProject.awardRecognition}
                  </p>
                </div>
              )}

              <p className="text-base sm:text-[17px] leading-relaxed text-[#29272C]">
                {featuredProject.description}
              </p>

              <p className="text-sm sm:text-[15px] font-medium text-[#4A4650] pt-1 leading-relaxed">
                {featuredProject.technologies.join(' · ')}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectProject(featuredProject, 'overview')}
                  className="inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-2.5 rounded-lg bg-[#29272C] hover:bg-[#3A3740] text-[#FAF8F3] text-sm sm:text-[15px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <Eye className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
                  <span>View Project</span>
                </button>
              </div>
            </div>
          </motion.article>
        )}

        {/* Academic & System Projects Subsection (Projects 02–05) */}
        {additionalProjects.length > 0 && (
          <div className="mt-14">
            <div className="mb-8 space-y-1.5">
              <h3 className="font-sans-display font-bold text-xl sm:text-2xl text-[#29272C] tracking-tight">
                Academic &amp; System Projects
              </h3>
              <p className="text-base text-[#4A4650]">
                Developed web and desktop systems alongside academic system documentation projects.
              </p>
            </div>

            <motion.div
              variants={projectListVariants}
              initial={prefersReduced ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6"
            >
              {additionalProjects.map((project) => (
                <motion.article
                  key={project.id}
                  variants={projectCardVariants}
                  onPointerMove={trackPointerSpotlight}
                  onPointerLeave={resetPointerSpotlight}
                  className="motion-spotlight rounded-xl bg-[#FAF8F3]/85 hover:bg-[#FAF8F3] border border-[#29272C]/12 p-5 sm:p-6 flex flex-col justify-between gap-5 transition-colors"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                        {project.number}
                      </span>
                      <span className="px-2.5 py-1 rounded-md bg-[#F1EEE7] border border-[#29272C]/15 text-sm font-semibold text-[#29272C]">
                        {project.isDocumentationOnly ? 'Documentation Only' : project.statusLabel}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectProject(project, 'overview')}
                      aria-label={`Open details for ${project.name}`}
                      onPointerMove={trackPointerSpotlight}
                      onPointerLeave={resetPointerSpotlight}
                      className="motion-project-media group relative block w-full rounded-lg overflow-hidden bg-[#F1EEE7] border border-[#29272C]/12 aspect-[16/9] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                    >
                      <div className="w-full h-full">
                        <SafeImage
                          src={project.image}
                          alt={project.imageAlt}
                          fallbackTitle={project.name}
                          fallbackBg={project.frameBg}
                          className="motion-project-image w-full h-full object-cover opacity-90"
                        />
                      </div>
                    </button>

                    <div>
                      <h4 className="font-sans-display font-bold text-lg leading-snug text-[#29272C]">
                        {project.name}
                      </h4>
                      <p className="text-sm font-semibold uppercase tracking-wide text-[#4A4650] mt-1.5">
                        {project.category}
                      </p>
                    </div>

                    <p className="text-base leading-relaxed text-[#29272C]">
                      {project.description}
                    </p>

                    {project.technologies.length > 0 ? (
                      <p className="text-sm font-medium text-[#4A4650] leading-relaxed">
                        {project.technologies.join(' · ')}
                      </p>
                    ) : (
                      <p className="text-sm font-medium text-[#4A4650]">
                        Documentation only — not a developed website or application.
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#29272C]/10 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          if (!project.repoUrl && !project.isDocumentationOnly && project.filterKey === 'web') {
                            setNoticeProjectId(project.id);
                          }
                          onSelectProject(project, 'overview');
                        }}
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-[#F1EEE7] hover:bg-[#EFEBF8] border border-[#29272C]/15 text-sm font-semibold text-[#29272C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                      >
                        <span>View Project</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    {noticeProjectId === project.id && !project.repoUrl && (
                      <p role="status" className="text-sm font-medium text-[#4A4650]">
                        Link coming soon
                      </p>
                    )}
                  </div>
                </motion.article>
              ))}
            </motion.div>
          </div>
        )}

        {/* Clear Call to Action After Projects */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 rounded-2xl bg-[#FAF8F3] border border-[#29272C]/15 p-6 sm:p-8 lg:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs"
        >
          <div className="space-y-1.5">
            <h3 className="font-sans-display font-bold text-xl sm:text-2xl text-[#29272C] tracking-tight">
              Want to see how NutriTrack works?
            </h3>
            <p className="text-base text-[#4A4650]">
              Send a message to ask about the system, my contributions, or future IT opportunities.
            </p>
          </div>
          <button
            type="button"
            onClick={handleContactJump}
            className="w-full md:w-auto min-h-[48px] px-7 py-3 rounded-lg bg-[#29272C] hover:bg-[#3B3740] text-[#FAF8F3] text-base font-semibold inline-flex items-center justify-center gap-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
          >
            <span>Contact Me</span>
            <ArrowRight className="w-4 h-4 text-[#C9B8F0]" aria-hidden="true" />
          </button>
        </motion.div>
      </div>
    </section>
  );
}
