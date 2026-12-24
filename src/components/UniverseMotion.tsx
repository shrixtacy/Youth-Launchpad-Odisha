import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useReducedMotion,
  useMotionValue,
} from 'motion/react';

export const UNIVERSE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const PIXEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Razor-thin scroll progress rail pinned along the bottom of the sticky navbar.
 */
export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#1a7f37] origin-left pointer-events-none z-50"
      style={{ scaleX }}
    />
  );
}

/**
 * Cryptographic / glyph-decode text reveal inspired by githubuniverse.com mono labels.
 * Triggers once when scrolled into view and optionally re-scrambles on hover.
 */
interface ScrambleTextProps {
  text: string;
  className?: string;
  triggerOnHover?: boolean;
  speed?: number;
  delay?: number;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/_()[]{}+-*=#';

export function ScrambleText({
  text,
  className = '',
  triggerOnHover = true,
  speed = 26,
  delay = 0,
}: ScrambleTextProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);
  const hasPlayedRef = useRef(false);

  const runScramble = useCallback(() => {
    if (prefersReduced) {
      setDisplay(text);
      return;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
    }
    let iteration = 0;
    const total = text.length;

    timerRef.current = window.setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((char, idx) => {
            if (char === ' ' || char === '\n') return char;
            if (idx < iteration) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join('')
      );

      iteration += Math.max(0.45, total / 22);

      if (iteration >= total) {
        setDisplay(text);
        if (timerRef.current) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
      }
    }, speed);
  }, [prefersReduced, speed, text]);

  useEffect(() => {
    if (isInView && !hasPlayedRef.current) {
      hasPlayedRef.current = true;
      const t = window.setTimeout(runScramble, delay);
      return () => window.clearTimeout(t);
    }
  }, [delay, isInView, runScramble]);

  useEffect(() => {
    setDisplay(text);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [text]);

  return (
    <span
      ref={ref}
      onMouseEnter={triggerOnHover ? runScramble : undefined}
      className={className}
      aria-label={text}
    >
      {display}
    </span>
  );
}

/**
 * Massive masked letter-by-letter display wordmark with scroll-linked kinetic drift
 * and interactive per-letter hover jump.
 */
interface KineticWordmarkProps {
  text: string;
  className?: string;
  parallaxDirection?: 'hero' | 'footer';
  as?: 'h1' | 'div';
  renderChar?: (char: string, idx: number) => React.ReactNode | undefined;
}

export function KineticWordmark({
  text,
  className = '',
  parallaxDirection = 'hero',
  as = 'h1',
  renderChar,
}: KineticWordmarkProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();
  const isInView = useInView(containerRef, { once: true, amount: 'some' });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset:
      parallaxDirection === 'hero'
        ? ['start start', 'end start']
        : ['start end', 'end end'],
  });

  const yOffset = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced
      ? [0, 0]
      : parallaxDirection === 'hero'
        ? [0, 48]
        : [-32, 0]
  );

  const scaleVal = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced
      ? [1, 1]
      : parallaxDirection === 'hero'
        ? [1, 0.96]
        : [0.97, 1]
  );

  const chars = text.split('');
  const Tag = as === 'h1' ? motion.h1 : motion.div;

  return (
    <div ref={containerRef} className="overflow-hidden w-full">
      <Tag
        className={`${className} flex justify-between items-baseline select-none`}
        style={{ y: yOffset, scale: scaleVal }}
        aria-label={text}
      >
        {chars.map((char, idx) => {
          const customNode = renderChar ? renderChar(char, idx) : undefined;
          return (
            <span
              key={`${char}-${idx}`}
              className={`inline-block align-bottom ${
                customNode !== undefined ? 'overflow-visible' : 'overflow-hidden'
              }`}
            >
              <motion.span
                className="inline-block will-change-transform"
                initial={prefersReduced ? { y: 0, opacity: 1 } : { y: '108%', opacity: 0.2 }}
                animate={
                  isInView
                    ? { y: '0%', opacity: 1 }
                    : prefersReduced
                      ? { y: 0, opacity: 1 }
                      : { y: '108%', opacity: 0.2 }
                }
                transition={{
                  duration: 0.72,
                  delay: idx * 0.045,
                  ease: UNIVERSE_EASE,
                }}
                whileHover={
                  prefersReduced || customNode !== undefined
                    ? undefined
                    : {
                        y: '-8%',
                        color: parallaxDirection === 'hero' ? '#1a7f37' : '#4ade80',
                        transition: { duration: 0.16, ease: UNIVERSE_EASE },
                      }
                }
              >
                {customNode !== undefined ? customNode : char}
              </motion.span>
            </span>
          );
        })}
      </Tag>
    </div>
  );
}

/**
 * Crisp Swiss-grid reveal wrapper using compositor-only transform/opacity.
 */
interface RevealBlockProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  direction?: 'up' | 'left' | 'right' | 'none';
}

export function RevealBlock({
  children,
  className = '',
  delay = 0,
  y = 26,
  direction = 'up',
}: RevealBlockProps) {
  const prefersReduced = useReducedMotion();

  const initialOffset = prefersReduced
    ? { x: 0, y: 0 }
    : direction === 'left'
      ? { x: -24, y: 0 }
      : direction === 'right'
        ? { x: 24, y: 0 }
        : direction === 'none'
          ? { x: 0, y: 0 }
          : { x: 0, y };

  return (
    <motion.div
      className={className}
      initial={{ opacity: prefersReduced ? 1 : 0, ...initialOffset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.62, delay, ease: UNIVERSE_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Masked headline wipe reveal (slides text up out of an invisible horizontal clip edge).
 */
interface HeadlineLineRevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export function HeadlineLineReveal({
  children,
  className = '',
  delay = 0,
}: HeadlineLineRevealProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div className="overflow-hidden">
      <motion.div
        className={className}
        initial={prefersReduced ? { y: 0, opacity: 1 } : { y: '100%', opacity: 0.15 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.72, delay, ease: UNIVERSE_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked parallax photo container with a GitHub Universe pixel-tile reveal curtain.
 */
interface ParallaxPhotoProps {
  src: string;
  srcSet?: string;
  sizes?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  speed?: number;
  darkBg?: boolean;
  accentColor?: string;
  loading?: 'lazy' | 'eager';
}

export function ParallaxPhoto({
  src,
  srcSet,
  sizes,
  alt,
  className = '',
  imgClassName = '',
  speed = 36,
  darkBg = false,
  accentColor = '#1a7f37',
  loading = 'lazy',
}: ParallaxPhotoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReduced ? [0, 0] : [-speed, speed]
  );

  const scale = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    prefersReduced ? [1, 1, 1] : [1.14, 1.09, 1.14]
  );

  const tileIndices = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${darkBg ? 'bg-black' : 'bg-gray-100'} ${className}`}
    >
      <motion.img
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        style={{ y, scale }}
        className={`w-full h-full object-cover will-change-transform ${imgClassName}`}
      />

      {/* Signature GitHub Universe pixel-block shutter wipe on scroll entry */}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="absolute inset-0 grid grid-cols-4 grid-rows-3 pointer-events-none z-10"
        >
          {tileIndices.map((idx) => {
            const col = idx % 4;
            const row = Math.floor(idx / 4);
            const tileDelay = (col + row) * 0.055;
            const tileBg =
              idx === 2 || idx === 9
                ? accentColor
                : idx === 5
                  ? '#000000'
                  : idx === 7
                    ? '#2563eb'
                    : darkBg
                      ? '#111111'
                      : '#0a0a0a';

            return (
              <motion.div
                key={idx}
                style={{ backgroundColor: tileBg, originY: row % 2 === 0 ? 0 : 1 }}
                initial={{ scaleY: 1, opacity: 1 }}
                animate={
                  isInView
                    ? { scaleY: 0, opacity: 0.92 }
                    : { scaleY: 1, opacity: 1 }
                }
                transition={{
                  duration: 0.5,
                  delay: tileDelay,
                  ease: PIXEL_EASE,
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Infinite smooth horizontal marquee (GPU transform-based, pauses on hover).
 */
interface SeamlessMarqueeProps {
  children: React.ReactNode;
  className?: string;
  durationSec?: number;
}

export function SeamlessMarquee({
  children,
  className = '',
  durationSec = 26,
}: SeamlessMarqueeProps) {
  return (
    <div className={`universe-marquee-wrapper overflow-hidden flex whitespace-nowrap ${className}`}>
      <div
        className="universe-marquee-track flex shrink-0 items-center"
        style={{ ['--marquee-duration' as string]: `${durationSec}s` }}
      >
        <div className="flex shrink-0 items-center gap-12 pr-12">{children}</div>
        <div className="flex shrink-0 items-center gap-12 pr-12" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Interactive geometric pixel grid inside the Hero left column (responds to cursor position).
 */
export function HeroPixelGrid() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [trails, setTrails] = useState<Record<number, string>>({});
  const prefersReduced = useReducedMotion();

  const cols = 8;
  const rows = 8;
  const total = cols * rows;
  const accentPalette = ['#1a7f37', '#2563eb', '#facc15', '#000000', '#9333ea'];

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    const col = Math.min(cols - 1, Math.max(0, Math.floor(relX * cols)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor(relY * rows)));
    const index = row * cols + col;

    if (index !== activeCell) {
      setActiveCell(index);
      const color = accentPalette[index % accentPalette.length];
      setTrails((prev) => ({ ...prev, [index]: color }));
      window.setTimeout(() => {
        setTrails((prev) => {
          const next = { ...prev };
          delete next[index];
          return next;
        });
      }, 650);
    }
  };

  // Subtle ambient boot pixels matching GitHub Universe's living grid
  const staticPattern: Record<number, string> = {
    3: '#1a7f37',
    11: '#facc15',
    19: '#000000',
    26: '#2563eb',
    37: '#1a7f37',
    45: '#000000',
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setActiveCell(null)}
      className="absolute inset-0 grid grid-cols-8 grid-rows-8 pointer-events-auto"
      aria-hidden="true"
    >
      {Array.from({ length: total }).map((_, idx) => {
        const trailColor = trails[idx];
        const ambientColor = staticPattern[idx];
        return (
          <div
            key={idx}
            className="border-r border-b border-black/[0.045] relative overflow-hidden"
          >
            {ambientColor && (
              <motion.div
                className="absolute inset-[18%]"
                style={{ backgroundColor: ambientColor }}
                animate={
                  prefersReduced
                    ? { opacity: 0.14 }
                    : {
                        opacity: [0.06, 0.22, 0.06],
                        scale: [0.82, 1, 0.82],
                      }
                }
                transition={{
                  duration: 3.8 + (idx % 5) * 0.65,
                  repeat: Infinity,
                  delay: (idx % 7) * 0.35,
                  ease: 'easeInOut',
                }}
              />
            )}
            <motion.div
              className="absolute inset-0"
              initial={false}
              animate={{
                backgroundColor: trailColor || 'rgba(0,0,0,0)',
                opacity: trailColor ? 0.88 : 0,
                scale: trailColor ? 1 : 0.7,
              }}
              transition={{ duration: 0.22, ease: UNIVERSE_EASE }}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Interactive animated 6x3 pixel mosaic matching the original LaunchPad artwork.
 */
interface MosaicTile {
  className: string;
  baseColor: string;
  hoverColor: string;
  label?: string;
  delay: number;
}

const MOSAIC_TILES: MosaicTile[] = [
  {
    className: 'row-span-1 col-span-2 border-r border-black',
    baseColor: '#1a7f37',
    hoverColor: '#15803d',
    delay: 0.02,
  },
  {
    className: 'row-span-2 col-span-1 border-r border-black',
    baseColor: '#facc15',
    hoverColor: '#000000',
    delay: 0.08,
  },
  {
    className: 'row-span-1 col-span-1 border-r border-black',
    baseColor: '#000000',
    hoverColor: '#1a7f37',
    delay: 0.14,
  },
  {
    className: 'row-span-1 col-span-2',
    baseColor: '#2563eb',
    hoverColor: '#9333ea',
    delay: 0.2,
  },
  {
    className: 'row-span-1 col-span-1 border-y border-r border-black flex items-center justify-center font-bold font-mono text-black',
    baseColor: '#ffffff',
    hoverColor: '#facc15',
    label: '1',
    delay: 0.24,
  },
  {
    className: 'row-span-1 col-span-2 border-y border-black',
    baseColor: '#1a7f37',
    hoverColor: '#2563eb',
    delay: 0.28,
  },
  {
    className: 'row-span-2 col-span-1 border-r border-y border-black',
    baseColor: '#000000',
    hoverColor: '#facc15',
    delay: 0.32,
  },
  {
    className: 'row-span-1 col-span-1 border-r border-y border-black flex items-center justify-center font-bold font-mono text-black',
    baseColor: '#ffffff',
    hoverColor: '#1a7f37',
    label: '2',
    delay: 0.36,
  },
  {
    className: 'row-span-1 col-span-3 border-r border-black',
    baseColor: '#facc15',
    hoverColor: '#2563eb',
    delay: 0.4,
  },
  {
    className: 'row-span-1 col-span-1',
    baseColor: '#2563eb',
    hoverColor: '#000000',
    delay: 0.44,
  },
];

export function InteractiveMosaic({ className = '' }: { className?: string }) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`grid grid-cols-6 grid-rows-3 border-t border-black overflow-hidden ${className}`}>
      {MOSAIC_TILES.map((tile, idx) => (
        <motion.div
          key={idx}
          className={`${tile.className} relative cursor-pointer select-none will-change-transform`}
          style={{ backgroundColor: tile.baseColor }}
          initial={prefersReduced ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={
            prefersReduced
              ? undefined
              : {
                  backgroundColor: tile.hoverColor,
                  scale: 0.96,
                  transition: { duration: 0.16, ease: UNIVERSE_EASE },
                }
          }
          transition={{ duration: 0.42, delay: tile.delay, ease: UNIVERSE_EASE }}
        >
          {tile.label && (
            <motion.span
              className="relative z-10 text-lg"
              whileHover={{ scale: 1.3 }}
              transition={{ duration: 0.15 }}
            >
              {tile.label}
            </motion.span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

/**
 * Horizontal color mosaic divider band with wave entrance & hover lift.
 */
const RIBBON_SEGMENTS = [
  { color: '#1a7f37', extra: '' },
  { color: '#facc15', extra: 'border-x border-black' },
  { color: '#1a7f37', extra: '' },
  { color: '#2563eb', extra: 'border-l border-black' },
  { color: '#000000', extra: 'hidden md:block border-l border-black' },
  { color: '#a855f7', extra: 'hidden md:block border-l border-black' },
  { color: '#1a7f37', extra: 'border-l border-black hidden md:block' },
];

export function PixelRibbon() {
  const prefersReduced = useReducedMotion();

  return (
    <section
      className="h-16 md:h-24 flex w-full border-b border-black overflow-hidden bg-black"
      aria-hidden="true"
    >
      {RIBBON_SEGMENTS.map((seg, idx) => (
        <motion.div
          key={idx}
          className={`flex-1 origin-bottom will-change-transform ${seg.extra}`}
          style={{ backgroundColor: seg.color }}
          initial={prefersReduced ? { scaleY: 1 } : { scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 'some' }}
          whileHover={
            prefersReduced
              ? undefined
              : {
                  scaleY: 0.72,
                  transition: { duration: 0.18, ease: UNIVERSE_EASE },
                }
          }
          transition={{
            duration: 0.52,
            delay: idx * 0.06,
            ease: UNIVERSE_EASE,
          }}
        />
      ))}
    </section>
  );
}

/**
 * Subtle magnetic hover action button wrapper with spring snapback.
 */
interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  type?: 'button' | 'submit' | 'reset';
}

export function MagneticButton({
  children,
  className = '',
  strength = 0.18,
  onClick,
  type = 'button',
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 22, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 320, damping: 22, mass: 0.5 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(dx * strength);
    rawY.set(dy * strength);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={prefersReduced ? undefined : { x, y }}
      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
