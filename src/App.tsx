/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MotionConfig, motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Download, Play, ChevronRight, ChevronLeft, Menu, X } from 'lucide-react';
import PixelTrail from './components/PixelTrail';
import CatMascot from './components/CatMascot';
import OdishaInteractiveHero from './components/OdishaInteractiveHero';
import {
  ScrollProgressLine,
  ScrambleText,
  KineticWordmark,
  RevealBlock,
  HeadlineLineReveal,
  ParallaxPhoto,
  SeamlessMarquee,
  InteractiveMosaic,
  PixelRibbon,
  MagneticButton,
  UNIVERSE_EASE,
} from './components/UniverseMotion';

const unsplashSrc = (base: string, width: number, quality = 78) =>
  `${base}&auto=format&fit=crop&w=${width}&q=${quality}`;

const unsplashSrcSet = (base: string, widths = [640, 960, 1280], quality = 78) =>
  widths.map((w) => `${unsplashSrc(base, w, quality)} ${w}w`).join(', ');

type PathTab = 'standard' | 'scholars' | 'partners';

const MEMBERSHIP_CONTENT: Record<
  PathTab,
  {
    primary: {
      title: string;
      desc: string;
      badgeMain: string;
      badgeSub?: string;
      cta: string;
      perks: string[];
    };
    secondary: {
      title: string;
      desc: string;
      badgeMain: string;
      badgeSub?: string;
      cta: string;
      perks: string[];
    };
  }
> = {
  standard: {
    primary: {
      title: 'founder/',
      desc: 'Join the core network to experience everything we offer and gain full access to the ecosystem.',
      badgeMain: 'Invite',
      badgeSub: 'Only',
      cta: 'Apply Now',
      perks: [
        'Access to Founder Network',
        'Exclusive Events',
        'Startup Showcases',
        'Intimate Founder Circles',
        'Partnership Opportunities',
        'All Community Resources',
      ],
    },
    secondary: {
      title: 'explorer/',
      desc: 'Perfect for aspiring entrepreneurs looking to learn, connect, and prepare for their startup journey.',
      badgeMain: 'Waitlist',
      cta: 'Join Waitlist',
      perks: [
        'Access to open community channels',
        'Community Resources',
        'Selected public events',
      ],
    },
  },
  scholars: {
    primary: {
      title: 'fellow/',
      desc: 'For high-potential student builders actively shipping products from campus with zero barriers.',
      badgeMain: 'Cohort',
      badgeSub: 'Grant',
      cta: 'Apply As Scholar',
      perks: [
        'Zero-fee Cohort Membership',
        '1-on-1 Operator Office Hours',
        'Early Builder Showcase Slot',
        'Dedicated Peer Accountability Pod',
        'Cloud & Design Partner Credits',
        'Direct Co-Founder Matching',
      ],
    },
    secondary: {
      title: 'observer/',
      desc: 'Shadow real startup sprints, founder AMAs, and product teardowns before launching your own.',
      badgeMain: 'Open',
      cta: 'Reserve Seat',
      perks: [
        'Monthly Live Founder AMAs',
        'Recorded Build Sprints Library',
        'Campus Meetup Invitations',
      ],
    },
  },
  partners: {
    primary: {
      title: 'mentor/',
      desc: 'Back the next generation of student founders with feedback, intros, and real-world playbooks.',
      badgeMain: 'Curated',
      badgeSub: 'Access',
      cta: 'Join As Mentor',
      perks: [
        'First Look at Cohort Startups',
        'Hosted Fireside Sessions',
        'Private Operator Dinners',
        'Curated Talent Introductions',
        'Quarterly Ecosystem Briefings',
        'Advisory Matching Opportunities',
      ],
    },
    secondary: {
      title: 'sponsor/',
      desc: 'Partner with LaunchPad to reach ambitious builders, developers, and early-stage teams across India.',
      badgeMain: 'Custom',
      cta: 'Partner With Us',
      perks: [
        'Branded Demo Day Tracks',
        'Direct Product Credits Distribution',
        'Featured Ecosystem Case Studies',
      ],
    },
  },
};

const STORIES = [
  {
    id: 'student_startups_launched.mp4',
    title: 'Community Spotlight',
    description:
      "Join us as we showcase the incredible journey of our latest cohort. Hear realistic founder success stories and see how we're helping student developers move faster and build with confidence.",
    imageBase: 'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?ixlib=rb-4.0.3',
    thumb:
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3&auto=format&fit=crop&w=240&q=75',
    bgClass: 'bg-gray-200',
  },
  {
    id: 'projects_built.mp4',
    title: 'From Idea To Production',
    description:
      'Inside the weekend build sprints where student teams go from rough sketches on a whiteboard to live, deployed products in front of real users.',
    imageBase: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3',
    thumb:
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&auto=format&fit=crop&w=240&q=75',
    bgClass: 'bg-gray-200',
  },
  {
    id: 'collaborations_formed.mp4',
    title: 'Cross-Campus Collaborations',
    description:
      'How designers, engineers, and growth builders from different colleges paired up through LaunchPad to close their first paying clients.',
    imageBase: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3',
    thumb: '',
    bgClass: 'bg-black',
  },
  {
    id: 'partnerships_created.mp4',
    title: 'Founder & Operator Partnerships',
    description:
      'Direct introductions to early customers, angel operators, and startup studios that turned side projects into full-fledged ventures.',
    imageBase: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3',
    thumb: '',
    bgClass: 'bg-gray-900',
  },
  {
    id: 'founders_connected.mp4',
    title: 'The Founder Network Effect',
    description:
      'Late-night feedback loops, candid pitch reviews, and lasting friendships built between founders who refuse to build alone.',
    imageBase: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?ixlib=rb-4.0.3',
    thumb: '',
    bgClass: 'bg-gray-800',
  },
];

const BUILDER_SLIDES = [
  {
    heading: 'Learn From People Who Are Actually Building.',
    body: 'Gain insights from startup founders, operators, marketers, designers, developers, and creators actively building businesses and products.',
    footer: 'Practical lessons. Real experiences. Actionable knowledge.',
    imageBase: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?ixlib=rb-4.0.3',
    label: 'dev.attendee-stories()',
  },
  {
    heading: 'Candid Playbooks. Zero Textbook Fluff.',
    body: 'Hear honest breakdowns of cold outreach, early pricing mistakes, hiring your first collaborator, and navigating college alongside a startup.',
    footer: 'Built on live feedback. Tested in real markets.',
    imageBase: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3',
    label: 'founder.field-notes()',
  },
  {
    heading: 'Turn Honest Feedback Into Faster Shipping.',
    body: 'Weekly founder circles give you a trusted room to demo rough builds, pressure-test your pitch, and get unstuck in days instead of months.',
    footer: 'High signal rooms. High accountability.',
    imageBase: 'https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3',
    label: 'cohort.demo-night()',
  },
];

const TIMELINE_STEPS = [
  { title: 'Phase 1', desc: 'Applications Open. Early builders join.', position: 'left-0' },
  { title: 'Phase 2', desc: 'Review process. Invitations sent out.', position: 'left-1/3' },
  { title: 'Phase 3', desc: 'Founders are formally onboarded.', position: 'left-2/3' },
  { title: 'Cohort Launch', desc: 'The LaunchPad community opens.', position: 'right-0' },
];

const JOURNEY_STAGES = [
  {
    id: 'stage1_connect',
    tag: 'NETWORK',
    tagColor: 'text-[#1a7f37]',
    dotColor: 'bg-[#1a7f37]',
    title: 'Connect',
    desc: 'Meet ambitious founders and builders.',
  },
  {
    id: 'stage2_collab',
    tag: 'TEAMING',
    tagColor: 'text-blue-600',
    dotColor: 'bg-blue-600',
    title: 'Collaborate',
    desc: 'Find teammates, partners, and projects.',
  },
  {
    id: 'stage3_launch',
    tag: 'PRODUCT',
    tagColor: 'text-purple-600',
    dotColor: 'bg-purple-600',
    title: 'Launch',
    desc: 'Validate ideas and acquire customers.',
  },
  {
    id: 'stage4_scale',
    tag: 'GROWTH',
    tagColor: 'text-yellow-600',
    dotColor: 'bg-yellow-600',
    title: 'Scale',
    desc: 'Build systems, partnerships, and sustainable growth.',
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<PathTab>('standard');
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [activeBuilderIdx, setActiveBuilderIdx] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentMembership = MEMBERSHIP_CONTENT[activeTab];
  const currentStory = STORIES[activeStoryIdx];
  const currentBuilder = BUILDER_SLIDES[activeBuilderIdx];

  const nextStory = () => setActiveStoryIdx((prev) => (prev + 1) % STORIES.length);
  const prevStory = () => setActiveStoryIdx((prev) => (prev - 1 + STORIES.length) % STORIES.length);

  const nextBuilder = () => setActiveBuilderIdx((prev) => (prev + 1) % BUILDER_SLIDES.length);
  const prevBuilder = () =>
    setActiveBuilderIdx((prev) => (prev - 1 + BUILDER_SLIDES.length) % BUILDER_SLIDES.length);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-black font-sans selection:bg-[#1a7f37] selection:text-white overflow-x-clip">
        <PixelTrail />

        {/* Navbar with razor-thin GitHub Universe scroll progress bar */}
        <nav className="border-b border-black flex items-center justify-between gap-3 px-4 sm:px-6 py-3 sm:py-4 sticky top-0 bg-white/95 backdrop-blur-sm z-50">
          <div className="flex items-center space-x-6 min-w-0">
            <a
              href="#top"
              onClick={() => setMobileMenuOpen(false)}
              className="text-lg sm:text-lg lg:text-xl font-display font-bold tracking-tighter uppercase whitespace-nowrap shrink-0 hover:text-[#1a7f37] transition-colors flex items-center"
            >
              <span className="sm:hidden">YLOD</span>
              <span className="hidden sm:inline">Youth Launchpad Odisha</span>
            </a>
            <div className="hidden md:flex space-x-6 text-sm font-medium">
              <a
                href="#manifesto"
                className="hover:text-[#1a7f37] transition-colors whitespace-nowrap shrink-0"
              >
                <ScrambleText text="Manifesto" triggerOnHover speed={20} />
              </a>
              <a
                href="#ecosystem"
                className="hover:text-[#1a7f37] transition-colors whitespace-nowrap shrink-0"
              >
                <ScrambleText text="Ecosystem" triggerOnHover speed={20} />
              </a>
              <a
                href="#membership"
                className="hover:text-[#1a7f37] transition-colors whitespace-nowrap shrink-0"
              >
                <ScrambleText text="Membership" triggerOnHover speed={20} />
              </a>
              <a
                href="#journey"
                className="hover:text-[#1a7f37] transition-colors whitespace-nowrap shrink-0"
              >
                <ScrambleText text="Journey" triggerOnHover speed={20} />
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <a
              href="#membership"
              className="text-sm font-medium hover:underline hidden md:block whitespace-nowrap shrink-0"
            >
              Sign in
            </a>
            <a
              href="#apply"
              onClick={() => setMobileMenuOpen(false)}
              className="bg-[#1a7f37] text-white px-3 sm:px-4 py-2 min-h-[40px] sm:min-h-0 font-medium flex items-center text-xs sm:text-sm gap-1 hover:bg-green-800 transition-colors cursor-pointer border border-[#1a7f37] group whitespace-nowrap shrink-0"
            >
              <span>Apply To Join</span>
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-10 h-10 flex items-center justify-center border border-black bg-white text-black hover:bg-black hover:text-white transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: UNIVERSE_EASE }}
                className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-black shadow-lg z-40"
              >
                <div className="flex flex-col divide-y divide-black/15">
                  {[
                    { href: '#manifesto', label: 'Manifesto' },
                    { href: '#ecosystem', label: 'Ecosystem' },
                    { href: '#membership', label: 'Membership' },
                    { href: '#journey', label: 'Journey' },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-5 py-4 text-base font-display font-medium flex items-center justify-between hover:bg-gray-50 active:bg-gray-100 transition-colors"
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="w-4 h-4 text-gray-500" />
                    </a>
                  ))}
                  <div className="px-5 py-4 flex items-center justify-between bg-[#fcfcfc]">
                    <span className="font-mono text-xs uppercase tracking-widest text-gray-500">
                      Youth Launchpad Odisha
                    </span>
                    <a
                      href="#membership"
                      onClick={() => setMobileMenuOpen(false)}
                      className="text-sm font-bold text-[#1a7f37] hover:underline whitespace-nowrap"
                    >
                      Sign in
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <ScrollProgressLine />
        </nav>

        {/* S1: HERO */}
        <section id="top" className="border-b border-black">
          {/* Massive kinetic wordmark */}
          <div className="border-b border-black px-3 sm:px-6 pt-3 sm:pt-4 md:pt-5 pb-3 sm:pb-5 md:pb-6 bg-white overflow-hidden">
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05, ease: UNIVERSE_EASE }}
                className="font-editorial italic font-semibold tracking-tight leading-[0.88] text-[clamp(2rem,7vw,7rem)] text-black select-none pl-0.5 sm:pl-1"
              >
                <ScrambleText text="Youth" delay={100} speed={26} />
              </motion.span>
            </div>
            <KineticWordmark
              text="LAUNCHPAD"
              as="h1"
              parallaxDirection="hero"
              className="text-[14.2vw] sm:text-[15.5vw] lg:text-[16.2vw] leading-[0.86] font-display font-bold uppercase tracking-tighter w-full"
              renderChar={(char) =>
                char === 'H' ? (
                  <CatMascot
                    inline
                    variant="dark"
                    className="h-[0.76em] w-[0.76em] translate-y-[0.02em]"
                  />
                ) : undefined
              }
            />
            <div className="flex items-center justify-end mt-1 sm:mt-2">
              <motion.span
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.28, ease: UNIVERSE_EASE }}
                className="font-editorial italic font-semibold tracking-tight leading-[0.88] text-[clamp(2rem,7vw,7rem)] text-black select-none pr-1 sm:pr-3"
              >
                <ScrambleText text="Odisha" delay={360} speed={26} />
              </motion.span>
            </div>
          </div>

          {/* Split Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 md:min-h-[500px]">
            {/* Left Hero with Max-Size Odisha Sticker & Interactive Grayscale Pixel Grid */}
            <div className="border-b md:border-b-0 md:border-r border-black p-4 sm:p-6 relative flex flex-col justify-between min-h-[300px] sm:min-h-[380px] md:min-h-0 bg-[#fcfcfc] overflow-hidden">
              <OdishaInteractiveHero />

              <div className="relative z-20 pointer-events-none" />

              <div className="relative z-20 flex items-end justify-end w-full pointer-events-none">
                <CatMascot className="pointer-events-auto w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 -mb-2 -mr-1 sm:-mb-3 sm:-mr-2" />
              </div>
            </div>

            {/* Right Hero */}
            <div className="flex flex-col">
              <div className="border-b border-black p-4 sm:p-6 font-mono text-xs sm:text-sm uppercase tracking-wide leading-relaxed">
                <ScrambleText text="Built in Bhubaneswar." delay={200} speed={22} />
                <span className="mx-2 text-[#1a7f37] font-bold">/</span>
                <ScrambleText
                  text="Connecting Student Founders Across India."
                  delay={340}
                  speed={18}
                />
              </div>

              <RevealBlock
                delay={0.18}
                y={20}
                className="p-5 sm:p-8 md:p-14 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-display font-medium leading-[1.24] flex-grow bg-white"
              >
                Every student founder encounters the same obstacles:
                <br />
                <br />
                <span className="inline-block font-bold">Funding.</span>
                <br />
                <span className="inline-block font-bold">Clients.</span>
                <br />
                <span className="inline-block font-bold">The Right Team.</span>
                <br />
                <br />
                We've experienced those challenges ourselves. That's why we created Youth Launchpad
                Odisha (YLOD) — a founder-first ecosystem helping ambitious student entrepreneurs
                connect, collaborate, and grow faster.
              </RevealBlock>

              {/* CTAs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 border-t border-black">
                <motion.a
                  href="#apply"
                  whileTap={{ scale: 0.98 }}
                  className="bg-[#1a7f37] text-white p-4 sm:p-6 min-h-[56px] font-display font-bold text-lg sm:text-xl flex justify-between items-center hover:bg-green-800 transition-colors group cursor-pointer w-full"
                >
                  <span>Apply To Join</span>
                  <ArrowUpRight className="transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-200" />
                </motion.a>
                <motion.a
                  href="#ecosystem"
                  whileTap={{ scale: 0.98 }}
                  className="bg-black text-white p-4 sm:p-6 min-h-[56px] font-display font-bold text-lg sm:text-xl flex justify-between items-center hover:bg-gray-900 transition-colors group cursor-pointer border-t sm:border-t-0 sm:border-l border-black w-full"
                >
                  <span>Explore Community</span>
                  <ChevronRight className="transform group-hover:translate-x-1.5 transition-transform duration-200" />
                </motion.a>
              </div>
            </div>
          </div>
        </section>

        {/* TRUE INFINITE MARQUEE */}
        <section className="border-b border-black bg-blue-600 text-white py-2.5 sm:py-3 font-mono text-xs sm:text-sm tracking-widest uppercase">
          <SeamlessMarquee durationSec={24}>
            <span>
              A private founder ecosystem designed exclusively for Student Founders and Early Stage
              Startup Builders
            </span>
            <span className="inline-block w-2 h-2 bg-yellow-400" aria-hidden="true" />
            <span>
              A private founder ecosystem designed exclusively for Student Founders and Early Stage
              Startup Builders
            </span>
            <span className="inline-block w-2 h-2 bg-[#4ade80]" aria-hidden="true" />
            <span>
              Built in Bhubaneswar · Connecting Student Founders Across India
            </span>
            <span className="inline-block w-2 h-2 bg-white" aria-hidden="true" />
          </SeamlessMarquee>
        </section>

        {/* S2: VISION AND ALTERNATING GRID */}
        <section id="manifesto" className="bg-white">
          {/* Massive Vision Title */}
          <div className="border-b border-black p-5 sm:p-8 md:p-16 pb-0 md:pb-16 relative overflow-hidden">
            <h2 className="relative z-10 text-4xl sm:text-5xl md:text-7xl lg:text-[100px] font-display font-bold tracking-tighter leading-[0.94] mb-6 md:mb-8 md:max-w-[75%]">
              <HeadlineLineReveal>The Problem Was</HeadlineLineReveal>
              <HeadlineLineReveal delay={0.1}>Never The Idea.</HeadlineLineReveal>
            </h2>
            <RevealBlock
              delay={0.16}
              className="relative z-10 md:w-1/2 text-base sm:text-xl md:text-2xl font-medium leading-relaxed mt-6 md:mt-12 text-gray-800 max-w-2xl"
            >
              Most student founders don't fail because they lack ambition.
              <br />
              They struggle because they lack access.
              <br />
              <br />
              Access to clients.
              <br />
              Access to talent.
              <br />
              Access to opportunities.
              <br />
              <br />
              Youth Launchpad Odisha (YLOD) exists to bridge that gap.
            </RevealBlock>

            {/* Single responsive WebP thinking founder sticker (94-98% smaller than PNG) with PNG fallback */}
            <picture className="contents">
              <source
                type="image/webp"
                srcSet="/assets/aistudio/founder_sticker_sm.webp 600w, /assets/aistudio/founder_sticker.webp 960w"
                sizes="(max-width: 767px) 84vw, 46vw"
              />
              <motion.img
                src="/assets/aistudio/25dcd947-6000-465a-9c29-fd44c8727e81_8ce2db8b.png"
                alt="Thinking student founder illustration"
                loading="lazy"
                decoding="async"
                draggable={false}
                initial={{ opacity: 0, y: 24, rotate: 1.5 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 'some' }}
                whileHover={{ scale: 1.03, rotate: -1, transition: { duration: 0.24, ease: UNIVERSE_EASE } }}
                transition={{ duration: 0.65, delay: 0.1, ease: UNIVERSE_EASE }}
                className="block mx-auto mt-6 w-[84%] max-w-[310px] h-auto md:mx-0 md:mt-0 md:absolute md:bottom-0 md:right-4 lg:right-12 md:h-[88%] lg:h-[94%] md:w-auto md:max-w-[46%] lg:max-w-[44%] object-contain object-bottom drop-shadow-[0_12px_20px_rgba(0,0,0,0.12)] md:drop-shadow-[0_14px_24px_rgba(0,0,0,0.12)] select-none cursor-pointer z-0"
              />
            </picture>
          </div>

          {/* S3: The Three Roadblocks */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-black">
            <div className="p-5 sm:p-8 md:p-16 border-b md:border-b-0 md:border-r border-black flex flex-col justify-center bg-gray-50">
              <div className="font-mono text-xs uppercase mb-5 sm:mb-8 tracking-widest text-[#1a7f37] font-bold">
                <ScrambleText text="founder.roadblocks()" speed={24} />
              </div>
              <RevealBlock>
                <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium tracking-tight mb-7 sm:mb-10">
                  Three Challenges Every Student Founder Knows
                </h3>
              </RevealBlock>
              <ul className="space-y-5 sm:space-y-8">
                {[
                  {
                    title: 'Funding',
                    desc: "Finding capital is difficult when you're still in college and building credibility.",
                    accent: 'hover:border-[#1a7f37]',
                  },
                  {
                    title: 'Clients',
                    desc: 'Great products mean little without people willing to pay for them.',
                    accent: 'hover:border-blue-600',
                  },
                  {
                    title: 'Team',
                    desc: 'Finding committed people who share your vision is often the hardest challenge of all.',
                    accent: 'hover:border-black',
                  },
                ].map((item, idx) => (
                  <motion.li
                    key={item.title}
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.52, delay: idx * 0.1, ease: UNIVERSE_EASE }}
                    whileHover={{ x: 8, transition: { duration: 0.18, ease: UNIVERSE_EASE } }}
                    className={`border-l-[6px] border-gray-200 ${item.accent} transition-colors duration-200 cursor-default pl-4 sm:pl-6 py-2 bg-white`}
                  >
                    <h4 className="font-bold text-lg sm:text-xl mb-1.5 sm:mb-2 font-display">{item.title}</h4>
                    <p className="text-gray-700 leading-relaxed text-base sm:text-lg">{item.desc}</p>
                  </motion.li>
                ))}
              </ul>
              <RevealBlock delay={0.3}>
                <p className="mt-8 sm:mt-12 font-medium italic text-gray-500 border-t border-gray-300 pt-5 sm:pt-6 text-sm sm:text-base">
                  We've faced every one of these obstacles ourselves.
                </p>
              </RevealBlock>
            </div>

            <ParallaxPhoto
              src={unsplashSrc('https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?ixlib=rb-4.0.3', 1080)}
              srcSet={unsplashSrcSet('https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?ixlib=rb-4.0.3', [640, 960, 1280])}
              sizes="(max-width: 767px) 100vw, 50vw"
              alt="Audience"
              className="h-[280px] sm:h-[400px] md:h-auto md:min-h-[420px]"
              imgClassName="filter grayscale hover:grayscale-0 transition-all duration-700"
              accentColor="#1a7f37"
            />
          </div>

          {/* S4: Our Solution */}
          <div id="ecosystem" className="grid grid-cols-1 md:grid-cols-2 border-b border-black">
            <div className="h-[280px] sm:h-[400px] md:h-auto order-2 md:order-1 border-r-0 md:border-r border-black border-t md:border-t-0 flex items-center justify-center p-4 sm:p-8 bg-black">
              <ParallaxPhoto
                src={unsplashSrc('https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3', 1080)}
                srcSet={unsplashSrcSet('https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3', [640, 960, 1280])}
                sizes="(max-width: 767px) 100vw, 50vw"
                alt="Team meeting"
                darkBg
                accentColor="#facc15"
                className="w-full h-full min-h-[220px] sm:min-h-[320px]"
                imgClassName="filter grayscale opacity-75 hover:opacity-100 hover:grayscale-0 transition-all duration-700"
              />
            </div>

            <div className="p-5 sm:p-8 md:p-16 order-1 md:order-2 flex flex-col justify-center">
              <div className="font-mono text-xs uppercase mb-5 sm:mb-8 tracking-widest text-[#1a7f37] font-bold">
                <ScrambleText text="ecosystem.build()" speed={24} />
              </div>
              <h3 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-medium tracking-tight leading-[1.1] mb-6 sm:mb-8">
                <HeadlineLineReveal>So We Built The Community</HeadlineLineReveal>
                <HeadlineLineReveal delay={0.09}>We Wish Existed Earlier.</HeadlineLineReveal>
              </h3>
              <RevealBlock delay={0.14}>
                <p className="text-base sm:text-xl md:text-2xl leading-relaxed text-gray-800 mb-8 sm:mb-12">
                  LaunchPad brings together founders, builders, designers, developers, marketers,
                  creators, and startup enthusiasts into one ecosystem.
                  <br />
                  <br />
                  A place where opportunities travel faster than algorithms.
                </p>
              </RevealBlock>
              <MagneticButton className="bg-black text-white w-full sm:w-fit px-6 sm:px-8 py-4 sm:py-5 font-bold flex items-center justify-between sm:justify-start gap-3 hover:bg-[#1a7f37] transition-colors cursor-pointer text-base sm:text-lg group">
                <span>Join The Ecosystem</span>
                <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </MagneticButton>
            </div>
          </div>

          {/* S5 & S6: Network & Community */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-black">
            <div className="p-5 sm:p-8 md:p-16 border-b md:border-b-0 md:border-r border-black flex flex-col justify-center">
              <div className="font-mono text-xs uppercase mb-4 sm:mb-6 tracking-widest text-blue-600 font-bold">
                <ScrambleText text="network.expand()" speed={24} />
              </div>
              <RevealBlock>
                <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium tracking-tight mb-4 sm:mb-6">
                  Expand Beyond Your Campus
                </h3>
                <p className="text-base sm:text-xl leading-relaxed text-gray-800 mb-8 sm:mb-12">
                  Your next co-founder, client, mentor, investor, collaborator, or growth
                  opportunity may not be sitting in your classroom.
                  <br />
                  <br />
                  LaunchPad helps founders connect with ambitious people beyond geographical
                  boundaries.
                </p>
              </RevealBlock>

              <motion.hr
                className="border-black mb-8 sm:mb-12 border-t origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.75, ease: UNIVERSE_EASE }}
              />

              <div className="font-mono text-xs uppercase mb-4 sm:mb-6 tracking-widest text-purple-600 font-bold">
                <ScrambleText text="community.experience()" speed={24} />
              </div>
              <RevealBlock delay={0.1}>
                <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium tracking-tight mb-4 sm:mb-6">
                  Built By Student Founders.
                  <br />
                  For Student Founders.
                </h3>
                <p className="text-base sm:text-lg leading-relaxed text-gray-700">
                  Every initiative inside LaunchPad is designed around real founder challenges. No
                  theory. No fluff. Just meaningful conversations, valuable introductions, practical
                  opportunities, and startup-focused growth.
                </p>
              </RevealBlock>
            </div>

            <div className="h-[460px] sm:h-[580px] md:h-auto overflow-hidden flex flex-col">
              <ParallaxPhoto
                src={unsplashSrc('https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3', 1080)}
                srcSet={unsplashSrcSet('https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3', [640, 960, 1280])}
                sizes="(max-width: 767px) 100vw, 50vw"
                alt="Students sitting and working"
                className="h-1/2 w-full"
                imgClassName="filter grayscale hover:grayscale-0 transition-all duration-700"
                accentColor="#2563eb"
                speed={28}
              />
              {/* Interactive animated mosaic */}
              <InteractiveMosaic className="h-1/2 w-full" />
            </div>
          </div>
        </section>

        {/* S7: MEMBERSHIP */}
        <section id="membership" className="bg-white border-b border-black pt-12 sm:pt-16 pb-14 sm:pb-20">
          <div className="px-5 sm:px-8 md:px-16 mb-8 sm:mb-12">
            <h2 className="text-[10vw] sm:text-5xl md:text-[80px] font-display tracking-tighter font-medium leading-none break-words">
              <ScrambleText text="choose-your-path/" speed={26} />
            </h2>
          </div>

          {/* Animated Visual Timeline Tracker */}
          <div className="px-8 md:px-16 mb-16 hidden md:block max-w-5xl">
            <div className="relative w-full pt-5">
              <div className="absolute top-0 left-0 right-0 h-[1px] bg-gray-200" />
              <motion.div
                className="absolute top-0 left-0 right-0 h-[2px] bg-[#1a7f37] origin-left"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 1.05, ease: UNIVERSE_EASE }}
              />
              <div className="flex justify-between relative">
                {TIMELINE_STEPS.map((step, idx) => (
                  <div
                    key={step.title}
                    className={`w-1/4 ${idx === 3 ? 'text-right' : 'pr-4'} relative`}
                  >
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      whileInView={{ scale: 1, opacity: 1 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.35, delay: 0.18 + idx * 0.18, ease: UNIVERSE_EASE }}
                      className={`absolute top-[-27px] ${idx === 3 ? 'right-0' : 'left-0'} w-4 h-4 rounded-full border-2 ${
                        idx === 0
                          ? 'bg-[#1a7f37] border-[#1a7f37]'
                          : 'bg-white border-black'
                      }`}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 'some' }}
                      transition={{ duration: 0.45, delay: 0.25 + idx * 0.12, ease: UNIVERSE_EASE }}
                    >
                      <div className="font-bold text-sm tracking-wide font-mono">{step.title}</div>
                      <div className="text-gray-500 text-sm mt-2">{step.desc}</div>
                    </motion.div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Interactive Tab Buttons with layoutId sliding indicator */}
          <div className="px-4 sm:px-8 md:px-16 flex gap-2.5 sm:space-x-3 mb-8 sm:mb-12 overflow-x-auto pb-2">
            {(
              [
                { id: 'standard', label: 'Standard' },
                { id: 'scholars', label: 'Scholars' },
                { id: 'partners', label: 'Partners' },
              ] as const
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative rounded-full px-5 sm:px-8 py-2.5 sm:py-3 min-h-[44px] text-sm sm:text-base font-bold flex items-center space-x-2 shrink-0 cursor-pointer border transition-colors ${
                    isActive
                      ? 'text-black border-black'
                      : 'text-gray-500 border-gray-200 hover:border-black hover:text-black'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="universe-active-tab"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[#f4f4f4] rounded-full -z-10"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                  <span
                    className={`relative z-10 rounded-full transition-all duration-200 ${
                      isActive
                        ? 'w-3 h-3 bg-[#1a7f37]'
                        : 'w-2 h-2 border border-gray-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Two Membership Cards with AnimatePresence transition */}
          <div className="mx-4 sm:mx-8 md:mx-16 border border-black overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.28, ease: UNIVERSE_EASE }}
                className="grid grid-cols-1 md:grid-cols-2"
              >
                {/* Primary Card */}
                <div className="p-5 sm:p-8 md:p-12 border-b md:border-b-0 md:border-r border-black flex flex-col justify-between bg-white">
                  <div>
                    <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium mb-4 sm:mb-6">
                      {currentMembership.primary.title}
                    </h3>
                    <p className="text-gray-700 text-base sm:text-lg leading-relaxed md:min-h-[60px] max-w-sm">
                      {currentMembership.primary.desc}
                    </p>

                    <div className="my-7 sm:my-10 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="text-5xl sm:text-6xl md:text-[80px] font-display font-bold leading-none tracking-tight">
                        {currentMembership.primary.badgeMain}
                      </span>
                      {currentMembership.primary.badgeSub && (
                        <span className="text-xl sm:text-3xl text-gray-500 font-medium">
                          {currentMembership.primary.badgeSub}
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <MagneticButton
                      strength={0.08}
                      className="bg-[#1a7f37] text-white w-full py-4 sm:py-5 px-5 sm:px-6 font-bold flex justify-between items-center text-lg sm:text-xl hover:bg-green-800 transition-colors cursor-pointer group mb-8 sm:mb-12"
                    >
                      <span>{currentMembership.primary.cta}</span>
                      <ArrowUpRight className="transform group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform w-5 h-5 sm:w-6 sm:h-6" />
                    </MagneticButton>

                    <div>
                      <h4 className="font-bold text-xs sm:text-sm mb-5 sm:mb-6 flex items-center justify-between uppercase tracking-widest border-b border-gray-200 pb-3 sm:pb-4">
                        What's included
                        <ChevronRight className="w-5 h-5" />
                      </h4>
                      <ul className="space-y-4 sm:space-y-5 text-sm sm:text-base text-gray-800">
                        {currentMembership.primary.perks.map((perk, idx) => (
                          <motion.li
                            key={perk}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25, delay: idx * 0.04, ease: UNIVERSE_EASE }}
                            className="flex gap-3 sm:gap-4 items-start font-medium"
                          >
                            <span className="font-mono font-bold text-gray-400 w-4 tabular-nums shrink-0">
                              {idx + 1}
                            </span>
                            {perk}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Secondary Card */}
                <div className="p-5 sm:p-8 md:p-12 bg-gray-50 flex flex-col justify-between">
                  <div>
                    <h3 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium mb-4 sm:mb-6">
                      {currentMembership.secondary.title}
                    </h3>
                    <p className="text-gray-700 text-base sm:text-lg leading-relaxed md:min-h-[60px] max-w-sm">
                      {currentMembership.secondary.desc}
                    </p>

                    <div className="my-7 sm:my-10">
                      <span className="text-5xl sm:text-6xl md:text-[80px] font-display font-bold leading-none tracking-tight">
                        {currentMembership.secondary.badgeMain}
                      </span>
                    </div>
                  </div>

                  <div>
                    <MagneticButton
                      strength={0.08}
                      className="bg-gray-200 text-black w-full py-4 sm:py-5 px-5 sm:px-6 font-bold flex justify-between items-center text-lg sm:text-xl hover:bg-gray-300 transition-colors cursor-pointer group mb-8 sm:mb-12 border border-transparent hover:border-black"
                    >
                      <span>{currentMembership.secondary.cta}</span>
                      <ArrowUpRight className="transform group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform w-5 h-5 sm:w-6 sm:h-6" />
                    </MagneticButton>

                    <div>
                      <h4 className="font-bold text-xs sm:text-sm mb-5 sm:mb-6 flex items-center justify-between uppercase tracking-widest border-b border-gray-200 pb-3 sm:pb-4">
                        What's included
                        <ChevronRight className="w-5 h-5" />
                      </h4>
                      <ul className="space-y-4 sm:space-y-5 text-sm sm:text-base text-gray-800">
                        {currentMembership.secondary.perks.map((perk, idx) => (
                          <motion.li
                            key={perk}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.25, delay: idx * 0.04, ease: UNIVERSE_EASE }}
                            className="flex gap-4 items-start font-medium"
                          >
                            <span className="font-mono font-bold text-gray-400 w-4 tabular-nums">
                              {idx + 1}
                            </span>
                            {perk}
                          </motion.li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* S8: WHY JOIN & S9: JOURNEY */}
        <section id="journey" className="bg-white">
          {/* Why Join */}
          <div className="grid grid-cols-1 md:grid-cols-2 border-b border-black">
            <div className="p-5 sm:p-8 md:p-16 border-b md:border-b-0 md:border-r border-black">
              <div className="font-mono text-xs font-bold text-[#1a7f37] mb-5 sm:mb-8 uppercase tracking-widest flex items-center gap-2">
                <ScrambleText text="growth-engine" speed={24} />
                <span className="w-2 h-2 bg-[#1a7f37] universe-pixel-dot" />
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight leading-[1.1]">
                <HeadlineLineReveal>More Than A Community.</HeadlineLineReveal>
                <HeadlineLineReveal delay={0.1}>
                  <span className="text-gray-500">A Startup Growth Engine.</span>
                </HeadlineLineReveal>
              </h2>
            </div>
            <RevealBlock
              delay={0.12}
              className="p-5 sm:p-8 md:p-16 flex flex-col justify-center bg-[#fcfcfc]"
            >
              <p className="text-base sm:text-xl md:text-2xl leading-relaxed text-gray-800">
                Meet founders. Find collaborators. Discover opportunities. Share ideas. Get
                feedback. Build momentum.
                <br />
                <br />
                Everything is easier when you're surrounded by people moving in the same direction.
              </p>
              <MagneticButton
                strength={0.1}
                className="mt-8 sm:mt-12 flex items-center justify-between border border-black bg-white px-5 sm:px-6 py-4 sm:py-5 font-bold text-base sm:text-lg hover:bg-black hover:text-white transition-colors cursor-pointer w-full max-w-md shadow-sm group"
              >
                <span>Download Manifesto</span>
                <Download className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 group-hover:translate-y-0.5" />
              </MagneticButton>
            </RevealBlock>
          </div>

          {/* Journey Heading */}
          <div className="p-5 sm:p-8 md:p-16 border-b border-black">
            <h2 className="text-4xl sm:text-5xl md:text-[80px] font-display font-medium tracking-tighter leading-none">
              <ScrambleText text="journey/" speed={28} />
            </h2>
          </div>

          {/* Journey Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 border-b border-black">
            <div className="p-5 sm:p-8 md:p-16 border-b lg:border-b-0 lg:border-r border-black flex items-start">
              <MagneticButton
                strength={0.1}
                className="w-full flex items-center justify-between bg-gray-100 border border-transparent hover:border-black p-4 sm:p-5 min-h-[52px] font-bold transition-colors cursor-pointer text-sm sm:text-base group"
              >
                <span>Get notified for events</span>
                <ArrowUpRight className="w-5 h-5 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </MagneticButton>
            </div>
            <div className="lg:col-span-2 divide-y divide-black">
              {JOURNEY_STAGES.map((stage, idx) => (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, x: 24 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 'some' }}
                  transition={{ duration: 0.5, delay: idx * 0.08, ease: UNIVERSE_EASE }}
                  whileHover={{ backgroundColor: 'rgba(239, 246, 255, 1)' }}
                  className="p-5 sm:p-8 md:p-12 lg:p-16 grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6 md:gap-8 transition-colors group cursor-default"
                >
                  <div className="font-mono font-bold text-base sm:text-xl text-gray-800 group-hover:text-black break-words">
                    <ScrambleText text={stage.id} speed={18} />
                  </div>
                  <div className="md:col-span-2">
                    <div
                      className={`text-xs font-mono font-bold ${stage.tagColor} mb-2 sm:mb-3 uppercase tracking-widest flex items-center gap-2`}
                    >
                      {stage.tag}
                      <span className={`w-1.5 h-1.5 ${stage.dotColor} rounded-full`} />
                    </div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-display mb-2 sm:mb-3 transition-transform duration-200 group-hover:translate-x-1.5">
                      {stage.title}
                    </h3>
                    <p className="text-gray-700 text-base sm:text-lg leading-relaxed">{stage.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Animated Color Mosaic Divider Ribbon */}
        <PixelRibbon />

        {/* S10: COMMUNITY HIGHLIGHTS */}
        <section id="stories" className="bg-white border-b border-black">
          <div className="p-5 sm:p-8 md:p-16 border-b border-black">
            <h2 className="text-[9.2vw] sm:text-5xl md:text-[80px] font-display font-medium tracking-tighter leading-none break-words">
              <ScrambleText text="ecosystem-stories/" speed={26} />
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5">
            {/* Left interactive playlist */}
            <div className="lg:col-span-2 border-b lg:border-b-0 lg:border-r border-black p-5 sm:p-8 md:p-16 flex flex-col justify-between bg-[#fcfcfc]">
              <div className="space-y-4 sm:space-y-6">
                {STORIES.map((story, idx) => {
                  const isActive = idx === activeStoryIdx;
                  return (
                    <motion.button
                      key={story.id}
                      onClick={() => setActiveStoryIdx(idx)}
                      whileHover={{ x: 6 }}
                      transition={{ duration: 0.16, ease: UNIVERSE_EASE }}
                      className={`w-full flex items-center gap-3.5 sm:gap-5 cursor-pointer group text-left p-2 -mx-2 transition-colors ${
                        isActive ? 'bg-gray-100' : 'hover:bg-gray-100/70'
                      }`}
                    >
                      <div
                        className={`w-20 h-14 sm:w-28 sm:h-20 ${story.bgClass} relative overflow-hidden border ${
                          isActive ? 'border-[#1a7f37] border-2' : 'border-black'
                        } shrink-0 shadow-sm transition-transform duration-200 group-hover:scale-105`}
                      >
                        {story.thumb && (
                          <img
                            src={story.thumb}
                            alt={story.title}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover transition-all duration-300 ${
                              isActive
                                ? 'grayscale-0 opacity-100'
                                : 'filter grayscale opacity-70 group-hover:opacity-100 group-hover:grayscale-0'
                            }`}
                          />
                        )}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Play
                            className={`w-5 h-5 sm:w-6 sm:h-6 text-white fill-current p-1 sm:p-1.5 rounded ${
                              isActive ? 'bg-[#1a7f37]' : 'bg-black/60'
                            }`}
                          />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <div
                          className={`font-mono text-xs sm:text-sm md:text-base font-semibold truncate transition-colors ${
                            isActive
                              ? 'text-black underline underline-offset-4 decoration-[#1a7f37]'
                              : 'text-gray-500 group-hover:text-black'
                          }`}
                        >
                          {story.id}
                        </div>
                        {isActive && (
                          <div className="text-[11px] sm:text-xs font-mono text-[#1a7f37] mt-1 font-bold uppercase tracking-wider">
                            Now Playing
                          </div>
                        )}
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              <div className="mt-8 sm:mt-12 pt-6 sm:pt-8 border-t border-gray-200">
                <MagneticButton
                  strength={0.08}
                  className="flex items-center justify-between w-full bg-gray-100 p-4 sm:p-5 min-h-[52px] font-bold text-sm sm:text-base border border-transparent hover:border-black transition-colors cursor-pointer group"
                >
                  <span>Browse all ecosystem stories</span>
                  <ArrowUpRight className="w-5 h-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </MagneticButton>
              </div>
            </div>

            {/* Right Main Video Spotlight with AnimatePresence */}
            <div className="lg:col-span-3 p-5 sm:p-8 md:p-16 flex flex-col justify-center">
              <div className="relative aspect-video bg-black w-full border border-black overflow-hidden group cursor-pointer shadow-2xl mb-6 sm:mb-10">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={currentStory.id}
                    src={unsplashSrc(currentStory.imageBase, 1080)}
                    srcSet={unsplashSrcSet(currentStory.imageBase, [640, 960, 1280])}
                    sizes="(max-width: 1023px) 100vw, 60vw"
                    alt={currentStory.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0.25, scale: 1.06 }}
                    animate={{ opacity: 0.85, scale: 1 }}
                    exit={{ opacity: 0.2, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: UNIVERSE_EASE }}
                    className="w-full h-full object-cover group-hover:opacity-100 transition-opacity duration-500"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    whileHover={{ scale: 1.12 }}
                    whileTap={{ scale: 0.94 }}
                    className="w-16 h-16 sm:w-24 sm:h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center border border-white/40 group-hover:bg-white transition-colors duration-300"
                  >
                    <Play className="w-7 h-7 sm:w-10 sm:h-10 text-white group-hover:text-black ml-1 fill-current" />
                  </motion.div>
                </div>
              </div>

              <div className="flex justify-between items-start sm:items-end mb-4 sm:mb-6 gap-3 sm:gap-4">
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={currentStory.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.28, ease: UNIVERSE_EASE }}
                    className="text-2xl sm:text-4xl lg:text-5xl font-display font-medium leading-tight"
                  >
                    {currentStory.title}
                  </motion.h3>
                </AnimatePresence>
                <div className="flex gap-2 shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={prevStory}
                    aria-label="Previous story"
                    className="w-11 h-11 flex items-center justify-center bg-gray-200 hover:bg-black hover:text-white transition-colors border border-transparent rounded-sm cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={nextStory}
                    aria-label="Next story"
                    className="w-11 h-11 flex items-center justify-center bg-gray-200 hover:bg-black hover:text-white transition-colors border border-transparent rounded-sm cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.p
                  key={currentStory.description}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.26, ease: UNIVERSE_EASE }}
                  className="text-gray-700 max-w-2xl text-base sm:text-xl leading-relaxed"
                >
                  {currentStory.description}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* S11: LEARNING */}
        <section className="bg-white border-b border-black">
          <div className="font-mono text-xs sm:text-sm font-bold text-[#1a7f37] uppercase tracking-widest p-5 sm:p-8 md:px-16 pt-10 sm:pt-16 pb-5 sm:pb-8 border-b border-black w-full bg-[#fcfcfc] flex items-center gap-2">
            <ScrambleText text="learn-from-builders" speed={24} />
            <span className="inline-block w-2.5 h-2.5 bg-[#1a7f37] universe-pixel-dot" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 lg:min-h-[600px]">
            {/* Left Quote */}
            <div className="p-5 sm:p-8 md:p-16 lg:p-20 flex flex-col justify-center items-start border-b lg:border-b-0 border-black bg-[#f2ebd9] lg:border-r relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute top-6 left-6 sm:top-10 sm:left-10 text-[120px] sm:text-[200px] leading-none text-[#d6cba6] font-display font-bold opacity-30 select-none"
              >
                "
              </div>
              <div className="relative z-10 w-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBuilderIdx}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -24 }}
                    transition={{ duration: 0.34, ease: UNIVERSE_EASE }}
                  >
                    <h3 className="text-2xl sm:text-3xl md:text-5xl lg:text-[50px] font-display font-bold leading-[1.12] mb-6 sm:mb-12 tracking-tight">
                      {currentBuilder.heading}
                    </h3>
                    <p className="text-gray-800 text-base sm:text-xl md:text-2xl font-medium leading-relaxed max-w-xl">
                      {currentBuilder.body}
                      <br />
                      <br />
                      {currentBuilder.footer}
                    </p>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Right Image with Interactive Slide Switcher */}
            <div className="h-[300px] sm:h-[400px] lg:h-auto relative overflow-hidden bg-black flex items-end">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentBuilder.imageBase}
                  src={unsplashSrc(currentBuilder.imageBase, 1080)}
                  srcSet={unsplashSrcSet(currentBuilder.imageBase, [640, 960, 1280])}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  alt={currentBuilder.heading}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  initial={{ opacity: 0.2, scale: 1.08 }}
                  animate={{ opacity: 0.65, scale: 1 }}
                  exit={{ opacity: 0.15, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: UNIVERSE_EASE }}
                  className="absolute inset-0 w-full h-full object-cover filter grayscale hover:grayscale-0 transition-all duration-700 hover:opacity-85 mix-blend-screen"
                />
              </AnimatePresence>
              <div className="relative z-10 flex w-full justify-between items-end p-4 sm:p-8 md:p-16 gap-3 sm:gap-4">
                <div className="font-mono text-xs sm:text-base text-yellow-400 font-bold bg-black/60 backdrop-blur-sm px-2.5 sm:px-3 py-1.5 truncate">
                  <ScrambleText text={currentBuilder.label} speed={20} />
                  <span className="universe-cursor ml-0.5">|</span>
                </div>
                <div className="flex gap-2 text-white shrink-0">
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={prevBuilder}
                    aria-label="Previous builder story"
                    className="w-11 h-11 flex items-center justify-center border border-white/30 backdrop-blur hover:bg-white/20 transition-colors bg-black/20 cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                  <motion.button
                    whileTap={{ scale: 0.92 }}
                    onClick={nextBuilder}
                    aria-label="Next builder story"
                    className="w-11 h-11 flex items-center justify-center border border-white/30 backdrop-blur hover:bg-white/20 transition-colors bg-black/20 cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* S12: FINAL CTA */}
        <section
          id="apply"
          className="bg-white border-b border-black py-14 sm:py-24 md:py-32 px-5 sm:px-8 md:px-16 text-left bg-gradient-to-b from-white to-gray-50"
        >
          <div className="max-w-[1400px] mx-auto lg:flex lg:items-end lg:justify-between lg:gap-24">
            <h2 className="text-[10.5vw] sm:text-5xl md:text-7xl lg:text-[90px] font-display font-bold leading-[0.94] tracking-tighter mb-8 sm:mb-14 lg:mb-0 lg:w-3/5 text-black">
              <HeadlineLineReveal>Your Startup Journey</HeadlineLineReveal>
              <HeadlineLineReveal delay={0.08}>Doesn't Need To Be A</HeadlineLineReveal>
              <HeadlineLineReveal delay={0.16}>Solo Mission.</HeadlineLineReveal>
            </h2>
            <RevealBlock
              delay={0.14}
              className="lg:w-2/5 flex flex-col items-start text-left"
            >
              <p className="text-base sm:text-xl md:text-2xl text-gray-700 mb-8 sm:mb-10 leading-relaxed font-medium">
                Join the next generation of student founders building meaningful companies,
                meaningful relationships, and meaningful impact.
                <br />
                <br />
                <span className="font-bold text-black border-l-[4px] pl-4 sm:pl-5 border-[#1a7f37] py-1 block">
                  One conversation can change the trajectory of a startup.
                </span>
              </p>
              <MagneticButton
                strength={0.14}
                className="bg-[#1a7f37] text-white px-6 sm:px-10 py-4 sm:py-5 min-h-[56px] font-bold text-lg sm:text-xl flex items-center justify-center gap-3 sm:gap-4 hover:bg-green-800 transition-colors w-full lg:w-auto shadow-2xl shadow-green-900/20 cursor-pointer group"
              >
                <span>Apply For YLOD</span>
                <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1" />
              </MagneticButton>
            </RevealBlock>
          </div>
        </section>

        {/* FOOTER */}
        <footer className="bg-white overflow-hidden text-black pt-14 sm:pt-20">
          <RevealBlock className="px-5 sm:px-8 md:px-16 mb-12 sm:mb-20 max-w-4xl">
            <h3 className="font-mono text-xs sm:text-sm tracking-widest uppercase mb-4 sm:mb-6 text-[#1a7f37] font-bold">
              <ScrambleText text="Youth Launchpad Odisha (YLOD)" speed={22} />
            </h3>
            <p className="text-2xl sm:text-3xl md:text-4xl font-display font-bold leading-tight mb-5 sm:mb-8">
              Connecting Student Founders.
              <br />
              Accelerating Startup Growth.
            </p>
            <p className="text-gray-600 text-base sm:text-xl leading-relaxed max-w-2xl font-medium">
              Youth Launchpad Odisha (YLOD) is a founder ecosystem dedicated to helping ambitious
              student entrepreneurs build stronger networks, unlock opportunities, and grow together.
            </p>
          </RevealBlock>

          <div className="border-t border-black flex flex-col md:flex-row justify-between items-center gap-5 px-5 sm:px-8 md:px-16 py-6 sm:py-8 text-xs sm:text-sm font-bold tracking-wide font-mono">
            <div className="flex flex-wrap justify-center gap-6 sm:gap-10">
              <a href="#" className="hover:underline hover:text-[#1a7f37] transition-colors whitespace-nowrap">
                X / Twitter
              </a>
              <a href="#" className="hover:underline hover:text-[#1a7f37] transition-colors whitespace-nowrap">
                LinkedIn
              </a>
              <a href="#" className="hover:underline hover:text-[#1a7f37] transition-colors whitespace-nowrap">
                Instagram
              </a>
            </div>
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 sm:gap-8 text-gray-500 uppercase text-center">
              <a href="#" className="hover:text-black transition-colors whitespace-nowrap">
                Privacy
              </a>
              <a href="#" className="hover:text-black transition-colors whitespace-nowrap">
                Terms
              </a>
              <span>© 2026 Youth Launchpad Odisha (YLOD)</span>
            </div>
          </div>

          <div className="border-t border-black overflow-hidden px-3 sm:px-6 pt-3 sm:pt-4 md:pt-5 pb-3 sm:pb-5 md:pb-6 bg-black text-white">
            <div className="flex items-center justify-between mb-1 sm:mb-2">
              <span className="font-editorial italic font-semibold tracking-tight leading-[0.88] text-[clamp(2rem,7vw,7rem)] text-white select-none pl-0.5 sm:pl-1">
                <ScrambleText text="Youth" speed={26} />
              </span>
            </div>
            <KineticWordmark
              text="LAUNCHPAD"
              as="div"
              parallaxDirection="footer"
              className="text-[14.2vw] sm:text-[15.5vw] lg:text-[16.2vw] leading-[0.86] font-display font-bold uppercase tracking-tighter w-full text-center whitespace-nowrap"
              renderChar={(char) =>
                char === 'H' ? (
                  <CatMascot
                    inline
                    variant="light"
                    className="h-[0.76em] w-[0.76em] translate-y-[0.02em]"
                  />
                ) : undefined
              }
            />
            <div className="flex items-center justify-end mt-1 sm:mt-2">
              <span className="font-editorial italic font-semibold tracking-tight leading-[0.88] text-[clamp(2rem,7vw,7rem)] text-white select-none pr-1 sm:pr-3">
                <ScrambleText text="Odisha" speed={26} />
              </span>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
