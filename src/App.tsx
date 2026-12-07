/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { LayoutGroup, MotionConfig } from 'motion/react';
import type { AchievementItem, ProjectItem } from './config/portfolioData';
import { ScrollProgress } from './components/ScrollProgress';
import { IntroSequence } from './components/IntroSequence';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturedAwardSection } from './components/FeaturedAwardSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { JourneySection } from './components/JourneySection';
import { InterestsSection } from './components/InterestsSection';
import { AchievementsSection } from './components/AchievementsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import {
  AchievementModal,
  ProjectModal,
  ResumeModal,
} from './components/PortfolioModals';

export default function App() {
  const [introPhase, setIntroPhase] = useState<'intro' | 'transitioning' | 'done'>('intro');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [projectTab, setProjectTab] = useState<'overview' | 'source'>('overview');
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const transitionAt = prefersReduced ? 1650 : 1450;
    const finishAt = 2000;

    const transitionTimer = window.setTimeout(() => {
      setIntroPhase('transitioning');
    }, transitionAt);

    const doneTimer = window.setTimeout(() => {
      setIntroPhase('done');
    }, finishAt);

    return () => {
      window.clearTimeout(transitionTimer);
      window.clearTimeout(doneTimer);
    };
  }, []);

  useEffect(() => {
    if (introPhase !== 'done') {
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
    } else {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }

    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [introPhase]);

  const handleOpenProject = (project: ProjectItem, tab: 'overview' | 'source' = 'overview') => {
    setProjectTab(tab);
    setSelectedProject(project);
  };

  const handleJumpToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isIntroBlocking = introPhase === 'intro';

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup>
        <div className="min-h-screen bg-[#FAF8F3] text-[#29272C]">
          <IntroSequence phase={introPhase} />
          <ScrollProgress />
          <Navbar
            onOpenResume={() => setResumeOpen(true)}
            navReady={introPhase === 'done'}
          />

          <main>
            <HeroSection
              heroReady={!isIntroBlocking}
              showOversizedLogo={!isIntroBlocking}
              isTransitioning={introPhase === 'transitioning'}
            />
            <FeaturedAwardSection
              onViewProject={(project) => handleOpenProject(project, 'overview')}
            />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection onSelectProject={handleOpenProject} />
            <JourneySection />
            <InterestsSection />
            <AchievementsSection onSelectAchievement={setSelectedAchievement} />
            <ContactSection />
          </main>

          <Footer />

          <ProjectModal
            project={selectedProject}
            initialTab={projectTab}
            onClose={() => setSelectedProject(null)}
          />

          <AchievementModal
            achievement={selectedAchievement}
            onClose={() => setSelectedAchievement(null)}
          />

          <ResumeModal
            open={resumeOpen}
            onClose={() => setResumeOpen(false)}
            onGoToContact={handleJumpToContact}
          />
        </div>
      </LayoutGroup>
    </MotionConfig>
  );
}
