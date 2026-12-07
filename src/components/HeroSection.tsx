import type { MouseEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import { portfolioConfig } from '../config/portfolioData';
import { BrandLogo } from './BrandLogo';
import Nexa, { type NexaTheme } from './ui/nexa-canvas-hero';

interface HeroSectionProps {
  heroReady?: boolean;
  showOversizedLogo?: boolean;
  isTransitioning?: boolean;
}

const PORTFOLIO_THEMES: NexaTheme[] = [
  { id: 'lavender', label: 'Lavender', accent: '#C9B8F0', ink: '#29272C' },
  { id: 'violet', label: 'Deep Lavender', accent: '#A994DC', ink: '#29272C' },
  { id: 'sage', label: 'Sage', accent: '#C5D2B9', ink: '#29272C' },
  { id: 'rose', label: 'Blush Rose', accent: '#E9C6CD', ink: '#29272C' },
  { id: 'butter', label: 'Warm Cream', accent: '#F1E7B9', ink: '#29272C' },
];

export function HeroSection({
  heroReady = true,
}: HeroSectionProps) {
  const prefersReduced = useReducedMotion();

  const handleScrollTo = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  return (
    <section
      id='hero'
      className='relative pt-[72px] lg:pt-[62px] border-b border-[#29272C]/14 bg-[#FAF8F3] overflow-x-clip'
    >
      <Nexa
        title={'CHRISTINE\nBALBUENA'}
        subtitle={portfolioConfig.identity.role}
        description={portfolioConfig.identity.heroDescription}
        craftLabel='Exploring'
        disciplines={[
          'Web Development',
          'Information Systems',
          'ML Integration',
          'Database Design',
        ]}
        craftInterval={2600}
        primaryAction={{
          label: 'Explore My Work',
          href: '#work',
          onClick: handleScrollTo('work'),
        }}
        secondaryAction={{
          label: 'Get in Touch',
          href: '#contact',
          onClick: handleScrollTo('contact'),
        }}
        stats={[
          {
            id: 'projects',
            icon: 'folder',
            label: 'Projects',
            value: '05',
            caption: 'Academic & System Works',
          },
          {
            id: 'graduation',
            icon: 'calendar',
            label: 'Class',
            value: '2027',
            caption: 'Expected BSIS Graduation',
          },
          {
            id: 'certificates',
            icon: 'globe',
            label: 'Credentials',
            value: '04',
            caption: 'Cisco, TESDA & SkillFront',
          },
        ]}
        greeting="Hi, I'm Christine"
        portrait={{
          src: portfolioConfig.identity.heroPortrait,
          alt: portfolioConfig.identity.heroPortraitAlt,
          caption: 'BS Information Systems',
          badge: <BrandLogo className='size-full' />,
        }}
        themes={PORTFOLIO_THEMES}
        defaultThemeId='lavender'
        grid={{ cell: 72, line: 0.17, reach: 2.75, glow: 0.9, fade: 720 }}
        displayFontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        bodyFontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
        viewportHeight='calc(100dvh - 64px)'
      />
    </section>
  );
}
