import React, { useState, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
} from 'lucide-react';
import { MakeEmblem } from '../components/MakeLogo';
import { BRAND_CONFIG, ProjectData } from '../config/brand';

import architecturalResidence from '../assets/images/architectural_residence_1791013875636.jpg';
import heroSunlitHome from '../assets/images/hero_sunlit_home_1791013817349.jpg';
import morningRitualBreakfast from '../assets/images/morning_ritual_breakfast_1791013841349.jpg';
import connectionLivingTerrace from '../assets/images/connection_living_terrace_1791013851990.jpg';
import domesticDetailReading from '../assets/images/domestic_detail_reading_1791013828318.jpg';
import solitudeQuietCorner from '../assets/images/solitude_quiet_corner_1791013863623.jpg';

interface ProjectsPageProps {
  onExploreProject: (project: ProjectData) => void;
  onOpenEnquiry: (projectName?: string) => void;
  onNavigateHome: () => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  onExploreProject,
  onOpenEnquiry,
  onNavigateHome,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'coming-soon' | 'completed'>('all');

  // Curated expressive projects portfolio
  const richProjects = [
    {
      id: 'make-yard',
      number: '01',
      name: 'Make Yard',
      category: 'Warehouse',
      tagline: 'Our first proper build. A warehouse is a great place to learn, because there’s nowhere to hide.',
      status: 'Completed',
      location: '',
      orientation: '',
      year: '',
      heroImage: architecturalResidence,
      gallery: [{ image: architecturalResidence, caption: 'A considered study in structure, light and material' }],
      essence: 'Get the structure right, the budget right and the timeline right. We did, and it’s been busy ever since.',
      metrics: [],
    },
    {
      id: 'make-nadidurga',
      number: '02',
      name: 'Make Nadidurga',
      category: 'Commercial',
      tagline: 'Next, an office building.',
      status: 'Completed',
      location: '',
      orientation: '',
      year: '',
      heroImage: domesticDetailReading,
      gallery: [{ image: domesticDetailReading, caption: 'A thoughtful approach to the spaces where people spend their day' }],
      essence: 'This time people would be spending their whole day inside, so we paid a lot more attention to light, air and how it feels to walk in. It filled up quickly, and it still feels good to walk past.',
      metrics: [],
    },
    {
      id: 'make-sampigehalli',
      number: '04',
      name: 'Make Sampigehalli',
      category: '',
      tagline: 'Our first homes.',
      status: 'Coming Soon',
      location: 'North Bengaluru',
      orientation: '',
      year: '',
      heroImage: architecturalResidence,
      gallery: [
        { image: architecturalResidence, caption: 'Central garden elevation and continuous eaves' },
        { image: morningRitualBreakfast, caption: 'Low morning sunlight over timber breakfast sills' },
        { image: connectionLivingTerrace, caption: 'Living room thresholds dissolving into the terrace' },
      ],
      essence: 'We’re still at the drawing stage, which mostly means long evenings arguing about where the light comes in and where the kids will play. Siddharth keeps asking the same question: “But would we live here?” So far, yes.',
      metrics: [],
    },
    {
      id: 'make-borough',
      number: '03',
      name: 'Make Borough',
      category: 'Plotted community',
      tagline: 'Then Borough, our first time building for families.',
      status: 'Completed',
      location: 'Doddaballapur',
      orientation: '',
      year: '',
      heroImage: heroSunlitHome,
      gallery: [
        { image: heroSunlitHome, caption: 'Completed residence basking in tranquil natural light' },
        { image: domesticDetailReading, caption: 'Deep solid oak window bench crafted for quiet hours' },
        { image: solitudeQuietCorner, caption: 'Natural lime plaster walls and bespoke joinery' },
      ],
      essence: 'Named streets, a zen garden and a lily pond. A few months after handover, kids were cycling around and neighbours were chatting by the pond. Anish said what we were all thinking: “We should be doing more of this.”',
      metrics: [],
    },
  ];

  const orderedProjects = [...richProjects].sort((a, b) => Number(a.number) - Number(b.number));

  const filteredProjects =
    activeFilter === 'all'
      ? orderedProjects
      : orderedProjects.filter((p) =>
          activeFilter === 'coming-soon'
            ? p.status.toLowerCase().includes('soon')
            : p.status.toLowerCase().includes('completed')
        );

  return (
    <div className="w-full bg-[#E0D9C9] text-[#242D36] paper-grain plaster-surface min-h-screen overflow-x-hidden selection:bg-[#59212C] selection:text-[#E0D9C9]">
      {/* Background Architectural Emblem Impression */}
      <div
        className="fixed -right-24 top-1/4 w-[600px] h-[600px] opacity-[0.022] pointer-events-none select-none z-0"
        aria-hidden="true"
      >
        <MakeEmblem className="w-full h-full text-[#59212C]" />
      </div>

      {/* Hero Header Section */}
      <header className="relative z-10 pt-32 sm:pt-36 pb-16 sm:pb-20 border-b border-[#242D36]/12 max-w-7xl mx-auto px-6 md:px-12 lg:px-20">
        <div className="mb-7 flex items-center justify-between border-y border-[#242D36]/15 py-3">
          <span className="font-accent text-[10px] uppercase tracking-[0.22em] text-[#59212C] sm:text-[11px]">01 / Our work</span>
          <span className="font-accent text-[10px] uppercase tracking-[0.18em] text-[#242D36]/50 sm:text-[11px]">How we got here</span>
        </div>
        <div className="flex items-center justify-end gap-4 mb-8">
          {/* Quick Filter Switchers */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-[#242D36]/5 border border-[#242D36]/10 text-xs font-accent tracking-wider uppercase">
            <button
              onClick={() => setActiveFilter('coming-soon')}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                activeFilter === 'coming-soon'
                  ? 'bg-[#59212C] text-[#E0D9C9] font-semibold shadow-xs'
                  : 'text-[#242D36]/65 hover:text-[#242D36]'
              }`}
            >
              Coming Soon
            </button>
            <button
              onClick={() => setActiveFilter('completed')}
              className={`px-3.5 py-1.5 rounded-full transition-all cursor-pointer ${
                activeFilter === 'completed'
                  ? 'bg-[#59212C] text-[#E0D9C9] font-semibold shadow-xs'
                  : 'text-[#242D36]/65 hover:text-[#242D36]'
              }`}
            >
              Completed
            </button>
          </div>
        </div>

        {/* Hero Title & Subtle Statement */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-serif-display text-[clamp(2.35rem,4.2vw,4.35rem)] font-normal leading-[0.98] text-[#242D36] tracking-[-0.045em]"
            >
              <span className="block">We’ve built a few things.</span>
              <span className="block italic font-light text-[#59212C]">Homes turned out to be our favourite.</span>
            </motion.h1>
          </div>

          <div className="lg:col-span-4">
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-base sm:text-lg text-[#242D36]/75 font-light leading-relaxed"
            >
              A warehouse, then an office building, then a plotted community. Each one went well, and each one nudged us a bit closer to homes. Here’s how it went.
            </motion.p>
            <div className="mt-5 flex items-center gap-3 font-accent text-[9px] uppercase tracking-[0.2em] text-[#59212C]/75 sm:text-[10px]">
              <span className="h-px w-7 bg-[#59212C]/55" /> Four projects so far
            </div>
          </div>
        </div>
      </header>

      {/* Main Expressive Projects Showcase */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 lg:px-20 py-16 sm:py-24 space-y-28 sm:space-y-36">
        {filteredProjects.map((project) => {
          const showcase = (
            <ProjectShowcaseBlock
              project={project}
              onExploreProject={(() => {
                const found = BRAND_CONFIG.projects.find((p) => p.id === project.id);
                return found ? () => onExploreProject(found) : undefined;
              })()}
              onOpenEnquiry={() => onOpenEnquiry(project.name)}
            />
          );

          return (
            <React.Fragment key={project.id}>
              {project.id === 'make-sampigehalli' && activeFilter === 'all' ? (
                <div className="space-y-8">
                  <p className="font-serif-display text-3xl italic text-[#59212C] sm:text-4xl">So we did.</p>
                  {showcase}
                </div>
              ) : showcase}
            </React.Fragment>
          );
        })}
      </main>

      {/* Closing note */}
      <section className="paper-grain plaster-surface relative z-10 border-y border-[#242D36]/12 bg-[#E0D9C9] px-6 py-14 text-[#242D36] sm:py-18 md:px-12 lg:px-20 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex items-center justify-between border-b border-[#242D36]/15 pb-4 sm:mb-12">
            <span className="inline-flex items-center gap-3 font-accent text-[10px] uppercase tracking-[0.22em] text-[#59212C] sm:text-xs">
              <span className="h-px w-7 bg-[#59212C]/55" /> Keep in touch
            </span>
            <span className="font-accent text-[10px] uppercase tracking-[0.2em] text-[#242D36]/50 sm:text-xs">More soon.</span>
          </div>

          <div className="grid items-center gap-9 sm:gap-12 lg:grid-cols-12 lg:gap-14">
            <h2 className="max-w-4xl font-serif-display text-[clamp(3.2rem,5.5vw,5.8rem)] font-normal leading-[0.92] tracking-[-0.045em] lg:col-span-8">
              That’s us <span className="italic text-[#59212C]">so far.</span>
            </h2>
            <div className="max-w-md border-l border-[#59212C]/25 pl-6 sm:pl-8 lg:col-span-4">
              <p className="max-w-sm text-base font-light leading-relaxed text-[#242D36]/75 sm:text-lg">
                  If you’d like to keep up, just say hello.
              </p>
              <button
                onClick={() => onOpenEnquiry()}
                className="group mt-7 inline-flex min-h-12 items-center gap-5 rounded-full bg-[#59212C] px-6 py-3 text-xs font-accent font-medium uppercase tracking-[0.16em] text-[#E0D9C9] shadow-sm transition-[background-color,transform,gap] duration-300 hover:-translate-y-0.5 hover:gap-7 hover:bg-[#431821] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#59212C]"
              >
                <span>Say hello</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

// Expressive individual project block with interactive filmic gallery and parallax
const ProjectShowcaseBlock: React.FC<{
  project: {
    id: string;
    number: string;
    name: string;
    category: string;
    tagline: string;
    status: string;
    location: string;
    orientation: string;
    year: string;
    heroImage: string;
    gallery: Array<{ image: string; caption: string }>;
    essence: string;
    metrics: Array<{ label: string; value: string }>;
  };
  onExploreProject?: () => void;
  onOpenEnquiry: () => void;
}> = ({ project, onExploreProject, onOpenEnquiry }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const photoScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.04]);
  const photoY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  const activePhoto = project.gallery[0];
  const projectLabels = [project.category, project.status, project.location].filter(Boolean);

  return (
    <article
      ref={containerRef}
      id={project.id}
      className="scroll-mt-28"
    >
      <div className="mb-8 flex flex-col gap-4 border-y border-[#242D36]/15 py-5 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-end gap-4 sm:gap-6">
          <span className="font-serif-display text-5xl leading-none text-[#59212C]/40 sm:text-6xl">{project.number}</span>
          <div className="border-l border-[#59212C]/25 pl-4 sm:pl-6">
            <h2 className="font-serif-display text-3xl tracking-tight text-[#242D36] sm:text-4xl lg:text-5xl">{project.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-accent uppercase tracking-[0.14em] text-[#242D36]/60 sm:text-xs">
              {projectLabels.map((label, labelIndex) => (
                <React.Fragment key={label}>
                  {labelIndex > 0 && <span aria-hidden="true" className="text-[#59212C]/55">·</span>}
                  <span className={label === project.status ? 'text-[#59212C] font-semibold' : undefined}>{label}</span>
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>
        <span className="font-accent text-[10px] uppercase tracking-[0.18em] text-[#242D36]/50 sm:text-xs">Project {project.number} / 04</span>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-14">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative lg:col-span-5 lg:py-5"
        >
          <p className="max-w-xl font-serif-display text-2xl italic leading-[1.2] tracking-tight text-[#242D36] sm:text-3xl lg:text-[2.35rem]">
            {project.tagline}
          </p>
          <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-[#242D36]/78 sm:text-lg sm:leading-8">
            {project.essence}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            {onExploreProject && <button
              onClick={onExploreProject}
              className="inline-flex min-h-10 items-center border-b border-[#59212C]/45 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#59212C] transition-colors hover:border-[#59212C] hover:text-[#431821] sm:text-xs"
            >
              Explore the project
            </button>}
            <button
              onClick={onOpenEnquiry}
              className="inline-flex min-h-10 items-center border-b border-[#242D36]/25 py-2 text-[10px] uppercase tracking-[0.16em] text-[#242D36]/75 transition-colors hover:border-[#59212C]/70 hover:text-[#59212C] sm:text-xs"
            >
              Enquire
            </button>
          </div>
        </motion.div>

        <div className="relative lg:col-span-7">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-[#242D36]/15 bg-[#D8D0BF] shadow-[0_18px_48px_rgba(36,45,54,0.12)] sm:rounded-[2rem]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePhoto.image}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
              >
                <motion.img
                  src={activePhoto.image}
                  alt={activePhoto.caption}
                  style={{ scale: photoScale, y: photoY }}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </article>
  );
};
