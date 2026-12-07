import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Award, Code2, ExternalLink, Printer, Trophy, X } from 'lucide-react';
import {
  portfolioConfig,
  type AchievementItem,
  type ProjectItem,
} from '../config/portfolioData';
import { SafeImage } from './SafeImage';

interface ProjectModalProps {
  project: ProjectItem | null;
  initialTab: 'overview' | 'source';
  onClose: () => void;
}

export function ProjectModal({ project, initialTab, onClose }: ProjectModalProps) {
  const prefersReduced = useReducedMotion();
  const [showLinkComingSoon, setShowLinkComingSoon] = useState(false);

  useEffect(() => {
    setShowLinkComingSoon(initialTab === 'source' && project?.statusLabel === 'Local Development Only' && !project?.repoUrl);
  }, [initialTab, project]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-[#29272C]/55 backdrop-blur-sm p-3 sm:p-5 lg:p-8 flex items-center justify-center overflow-y-auto"
        >
            <motion.div
              initial={prefersReduced ? false : { opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 shadow-2xl"
            >
              {/* Top Bar (matching portfolio modal header) */}
              <div className="sticky top-0 z-20 bg-[#FAF8F3]/95 backdrop-blur-md px-5 sm:px-7 py-3.5 border-b border-[#29272C]/12 flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                    PROJECT {project.number}
                  </span>
                  <span aria-hidden="true" className="text-[#4A4650]">
                    ·
                  </span>
                  <span className="text-sm font-semibold text-[#29272C]">
                    {project.statusLabel}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close project modal"
                  className="w-11 h-11 rounded-xl bg-[#F1EEE7] hover:bg-[#E9C6CD]/60 border border-[#29272C]/15 flex items-center justify-center text-[#29272C] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Compact Two-Column Body */}
              <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
                {/* Left Column: Preview + Status & Scope */}
                <div className="lg:col-span-5 space-y-4">
                  <div
                    style={{ backgroundColor: project.frameBg }}
                    className={`rounded-xl overflow-hidden border border-[#29272C]/14 shadow-xs ${
                      project.id === 'nutritrack' ? 'aspect-[1877/907]' : 'aspect-[16/9]'
                    }`}
                  >
                    <SafeImage
                      src={project.image}
                      alt={project.imageAlt}
                      fallbackTitle={project.name}
                      fallbackBg={project.frameBg}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4 rounded-xl bg-[#F1EEE7] border border-[#29272C]/14 space-y-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#29272C]">
                      <Code2 className="w-4 h-4 text-[#4A4650]" aria-hidden="true" />
                      <span>Project Status &amp; Scope</span>
                    </div>
                    <p className="text-sm sm:text-[15px] text-[#29272C] leading-snug">
                      {project.statusNote}
                    </p>
                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-[#29272C] underline underline-offset-4 pt-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                      >
                        <span>Open Repository</span>
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                      </a>
                    ) : project.privateDeploymentNote ? (
                      <p className="text-sm font-medium text-[#4A4650] leading-snug">
                        {project.privateDeploymentNote}
                      </p>
                    ) : (
                      !project.isDocumentationOnly && project.filterKey === 'web' && (
                        <div className="pt-1 flex flex-wrap items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setShowLinkComingSoon(true)}
                            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-[#FAF8F3] hover:bg-[#EFEBF8] border border-[#29272C]/20 text-sm font-semibold text-[#29272C] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                          >
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                            <span>Public Link (Placeholder)</span>
                          </button>
                          {showLinkComingSoon && (
                            <p role="status" className="text-sm font-medium text-[#4A4650]">
                              Link coming soon
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Right Column: Title, Description, Highlights & Technologies */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="pb-3.5 border-b border-[#29272C]/12">
                    <p className="text-sm font-semibold uppercase tracking-wider text-[#4A4650]">
                      {project.category}
                    </p>
                    <h3
                      id="project-modal-title"
                      className="font-sans-display font-extrabold text-xl sm:text-2xl leading-snug text-[#29272C] mt-1"
                    >
                      {project.name}
                    </h3>
                    {project.awardRecognition && (
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded-lg bg-[#FBF6E6] border border-[#8A6A24]/35 px-3 py-1.5 text-sm font-bold text-[#5C410C]">
                        <Trophy className="w-4 h-4 text-[#7D5B14] shrink-0" aria-hidden="true" />
                        <span>{project.awardRecognition}</span>
                      </div>
                    )}
                  </div>

                  <p className="text-[15px] sm:text-base leading-relaxed text-[#29272C]">
                    {project.description}
                  </p>

                  <div>
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-[#4A4650] mb-2">
                      {project.highlightsTitle}
                    </h4>
                    <ul className="space-y-2">
                      {project.highlights.map((hl, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-[15px] leading-snug text-[#29272C]"
                        >
                          <span className="font-mono-tabular text-sm text-[#4A4650] font-bold pt-0.5 shrink-0">
                            0{idx + 1}
                          </span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {project.technologies.length > 0 && (
                    <div className="pt-2 border-t border-[#29272C]/10">
                      <h4 className="text-sm font-semibold uppercase tracking-wider text-[#4A4650] mb-1.5">
                        Technologies Used
                      </h4>
                      <p className="text-[15px] font-medium text-[#29272C] leading-relaxed">
                        {project.technologies.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface AchievementModalProps {
  achievement: AchievementItem | null;
  onClose: () => void;
}

export function AchievementModal({ achievement, onClose }: AchievementModalProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!achievement) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [achievement, onClose]);

  return (
    <AnimatePresence>
      {achievement && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievement-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-[#29272C]/55 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-3.5 border-b border-[#29272C]/12 flex items-center justify-between gap-3">
              <span className="font-mono-tabular text-sm font-semibold text-[#4A4650]">
                MILESTONE {achievement.index} · {achievement.category}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close milestone modal"
                className="w-11 h-11 rounded-xl bg-[#F1EEE7] hover:bg-[#E9C6CD]/60 border border-[#29272C]/15 flex items-center justify-center text-[#29272C] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-5">
              <div
                style={{ backgroundColor: achievement.accentBg }}
                className="p-6 rounded-2xl border border-[#29272C]/15 text-center"
              >
                <div className="w-11 h-11 rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 flex items-center justify-center mx-auto mb-3">
                  {achievement.isFeaturedAward ? (
                    <Trophy className="w-5 h-5 text-[#7D5B14]" aria-hidden="true" />
                  ) : (
                    <Award className="w-5 h-5 text-[#29272C]" aria-hidden="true" />
                  )}
                </div>
                <p className="text-sm font-semibold text-[#3B3741]">{achievement.issuerLabel}</p>
                <h3
                  id="achievement-modal-title"
                  className="font-editorial italic text-2xl sm:text-3xl text-[#29272C] mt-1"
                >
                  {achievement.title}
                </h3>
                {achievement.subtitle && (
                  <p className="font-sans-display font-semibold text-base text-[#29272C] mt-2 leading-snug">
                    {achievement.subtitle}
                  </p>
                )}
                {achievement.dateLabel && (
                  <p className="text-sm font-semibold text-[#3B3741] mt-2">
                    {achievement.dateLabel}
                  </p>
                )}
              </div>

              <ul className="space-y-2.5 pt-2">
                {achievement.details.map((detail, idx) => (
                  <li key={idx} className="text-base text-[#29272C] flex items-start gap-2.5">
                    <span className="font-mono-tabular font-bold text-[#4A4650]">·</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
  onGoToContact: () => void;
}

export function ResumeModal({ open, onClose, onGoToContact }: ResumeModalProps) {
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="resume-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-[#29272C]/55 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center overflow-y-auto"
        >
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl bg-[#FAF8F3] border border-[#29272C]/15 shadow-2xl"
          >
            <div className="sticky top-0 bg-[#FAF8F3]/95 backdrop-blur-md px-6 sm:px-8 py-3.5 border-b border-[#29272C]/12 flex items-center justify-between">
              <span className="text-sm font-semibold uppercase tracking-wider text-[#4A4650]">
                Portfolio Resume Summary
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close resume preview"
                className="w-11 h-11 rounded-xl bg-[#F1EEE7] hover:bg-[#E9C6CD]/60 border border-[#29272C]/15 flex items-center justify-center text-[#29272C] cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <div className="pb-5 border-b border-[#29272C]/12">
                <h3
                  id="resume-modal-title"
                  className="font-sans-display font-extrabold text-2xl sm:text-3xl text-[#29272C]"
                >
                  {portfolioConfig.identity.name}
                </h3>
                <p className="font-editorial italic text-lg text-[#4A4650] mt-1">
                  {portfolioConfig.identity.role}
                </p>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-[#4A4650]">
                  Profile Summary
                </h4>
                <p className="text-base leading-relaxed text-[#29272C]">
                  {portfolioConfig.about.paragraphs[0]} {portfolioConfig.about.paragraphs[1]}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-[#F1EEE7] border border-[#29272C]/12">
                  <p className="text-sm font-semibold text-[#4A4650] mb-2">Core Technologies</p>
                  <p className="text-base font-medium text-[#29272C] leading-relaxed">
                    Python · JavaScript · Java · Dart · HTML · CSS · React · Flutter · Bootstrap · Django · DRF · PostgreSQL · Supabase · Firebase · Scikit-learn · Git · NetBeans
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-[#C5D2B9]/55 border border-[#29272C]/12">
                  <p className="text-sm font-semibold text-[#3B3741] mb-2">Featured Capstone</p>
                  <p className="text-base font-bold text-[#29272C]">NutriTrack</p>
                  <p className="text-base text-[#29272C] mt-1 leading-relaxed">
                    AI-assisted web and mobile (APK) nutrition monitoring and growth prediction system deployed and turned over to a community health center.
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#29272C]/12 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F1EEE7] hover:bg-[#C9B8F0]/40 border border-[#29272C]/20 text-sm sm:text-[15px] font-semibold text-[#29272C] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>Print Summary</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToContact();
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#29272C] hover:bg-[#3A3740] text-sm sm:text-[15px] font-semibold text-[#FAF8F3] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#29272C]"
                >
                  <span>Request Full CV via Contact</span>
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
