import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { UNIVERSE_EASE } from './UniverseMotion';

const CAT_SPEC = {
  version: 1,
  id: 'cat',
  name: 'Cat',
  body: {
    path: 'M50 23C68 23 82 30 82 45C82 58 68 65 50 65C32 65 18 58 18 45C18 30 32 23 50 23ZM24 42C21 32 20 22 22 15C23 11 26 10 29 12C34 16 39 21 44 28L36 42ZM64 42L56 28C61 21 66 16 71 12C74 10 77 11 78 15C80 22 79 32 76 42ZM38 56L62 56C70 56 74 66 74 76C74 83 70 86 63 86L37 86C30 86 26 83 26 76C26 66 30 56 38 56ZM70 72C77 74 81 70 80 64C79 60 81 57 84 58C87 59 88.5 63 88 68C87 77 80 83 70 81Z',
  },
  eyes: {
    x: 50,
    y: 43,
    spacing: 17,
    scale: 1.1,
  },
} as const;

const CAT_LINES = [
  'meow.',
  'ship it.',
  'hi founder!',
  'keep building.',
  'find your team.',
];

interface CatMascotProps {
  className?: string;
  variant?: 'dark' | 'light';
  inline?: boolean;
}

export default function CatMascot({
  className = '',
  variant = 'dark',
  inline = false,
}: CatMascotProps) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLButtonElement>(null);
  const pupilRefs = useRef<[SVGGElement | null, SVGGElement | null]>([null, null]);
  const lastOffsetRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(true);
  const timersRef = useRef<number[]>([]);

  const [isBlinking, setIsBlinking] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [bubbleText, setBubbleText] = useState<string | null>(null);
  const [lineIdx, setLineIdx] = useState(0);
  const [hopKey, setHopKey] = useState(0);

  // Track cursor directly on SVG DOM nodes (zero React re-renders on mousemove)
  useEffect(() => {
    if (prefersReduced) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const el = containerRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        isVisibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(el);

    let rafId: number | null = null;
    let pointerX = 0;
    let pointerY = 0;

    const updatePupils = () => {
      rafId = null;
      if (!isVisibleRef.current) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.43;

      const dx = pointerX - centerX;
      const dy = pointerY - centerY;
      const dist = Math.hypot(dx, dy);
      const maxOffset = 2.4;
      const clamped = Math.min(maxOffset, dist / 90);
      const angle = Math.atan2(dy, dx);

      const x = Math.cos(angle) * clamped;
      const y = Math.sin(angle) * clamped;
      lastOffsetRef.current = { x, y };

      const transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      if (pupilRefs.current[0]) pupilRefs.current[0].style.transform = transform;
      if (pupilRefs.current[1]) pupilRefs.current[1].style.transform = transform;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisibleRef.current) return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(updatePupils);
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      io.disconnect();
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  // Natural periodic blink with clean timeout teardown
  useEffect(() => {
    if (prefersReduced) return;

    let active = true;
    let timeoutId: number;
    let blinkEndId: number;

    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 3200;
      timeoutId = window.setTimeout(() => {
        if (!active || document.hidden) {
          scheduleBlink();
          return;
        }
        setIsBlinking(true);
        blinkEndId = window.setTimeout(() => {
          if (!active) return;
          setIsBlinking(false);
          scheduleBlink();
        }, 150);
      }, delay);
    };

    scheduleBlink();
    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      window.clearTimeout(blinkEndId);
    };
  }, [prefersReduced]);

  // Cleanup any click timers on unmount
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handlePet = () => {
    const nextLine = CAT_LINES[lineIdx % CAT_LINES.length];
    setLineIdx((prev) => prev + 1);
    if (!inline) setBubbleText(nextLine);
    setIsHappy(true);
    setHopKey((k) => k + 1);

    const happyTimer = window.setTimeout(() => setIsHappy(false), 750);
    timersRef.current.push(happyTimer);
    if (!inline) {
      const bubbleTimer = window.setTimeout(() => {
        setBubbleText((curr) => (curr === nextLine ? null : curr));
      }, 1900);
      timersRef.current.push(bubbleTimer);
    }
  };

  const leftEyeX = CAT_SPEC.eyes.x - CAT_SPEC.eyes.spacing / 2;
  const rightEyeX = CAT_SPEC.eyes.x + CAT_SPEC.eyes.spacing / 2;
  const eyeY = CAT_SPEC.eyes.y;
  const eyeScale = CAT_SPEC.eyes.scale;

  const eyeRadiusX = 5.4 * eyeScale;
  const eyeRadiusY = 6.2 * eyeScale;
  const pupilRadius = 2.8 * eyeScale;

  const isLight = variant === 'light';
  const bodyClass = isLight
    ? 'fill-white transition-colors duration-300 group-hover:fill-[#4ade80]'
    : 'fill-[#111111] transition-colors duration-300 group-hover:fill-[#1a7f37]';
  const scleraFill = '#ffffff';
  const scleraStroke = isLight ? '#000000' : 'none';
  const happyStroke = isLight ? '#000000' : '#ffffff';

  const initialTransform = `translate(${lastOffsetRef.current.x.toFixed(2)}px, ${lastOffsetRef.current.y.toFixed(2)}px)`;

  return (
    <motion.button
      ref={containerRef}
      type="button"
      onClick={handlePet}
      aria-label={inline ? 'H' : 'Pet the YLOD cat mascot'}
      initial={
        inline || prefersReduced
          ? undefined
          : { opacity: 0, y: 26, scale: 0.9 }
      }
      animate={inline || prefersReduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      transition={
        inline ? undefined : { duration: 0.65, delay: 0.35, ease: UNIVERSE_EASE }
      }
      className={`relative group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1a7f37] select-none ${
        inline ? 'inline-flex items-end justify-center p-0 bg-transparent border-0 leading-none' : ''
      } ${className}`}
    >
      {/* Tiny mono speech bubble on click (hidden in inline wordmark mode) */}
      {!inline && (
        <AnimatePresence>
          {bubbleText && (
            <motion.div
              key={bubbleText + hopKey}
              initial={{ opacity: 0, y: 8, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.9 }}
              transition={{ duration: 0.22, ease: UNIVERSE_EASE }}
              className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white font-mono text-[11px] font-bold px-2.5 py-1 whitespace-nowrap pointer-events-none z-20"
            >
              {bubbleText}
              <span
                aria-hidden="true"
                className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-black rotate-45"
              />
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <motion.div
        key={hopKey}
        initial={hopKey === 0 ? false : { y: 0, scaleY: 1, scaleX: 1 }}
        animate={
          hopKey === 0
            ? undefined
            : {
                y: [0, inline ? -10 : -18, 0],
                scaleY: [1, 1.08, 0.94, 1],
                scaleX: [1, 0.94, 1.05, 1],
              }
        }
        whileHover={
          prefersReduced
            ? undefined
            : { y: inline ? -3 : -5, transition: { duration: 0.2 } }
        }
        transition={{ duration: 0.42, ease: UNIVERSE_EASE }}
        className="w-full h-full flex items-end justify-center"
      >
        <svg
          viewBox={inline ? '15 11 74 75' : '0 0 100 100'}
          className={`w-full h-full overflow-visible ${
            inline ? '' : 'drop-shadow-[0_14px_24px_rgba(0,0,0,0.12)]'
          }`}
          role="img"
          aria-label={CAT_SPEC.name}
        >
          {/* Cat body silhouette from provided JSON path */}
          <path d={CAT_SPEC.body.path} className={bodyClass} />

          {/* Eyes */}
          {[leftEyeX, rightEyeX].map((ex, idx) =>
            isHappy ? (
              <path
                key={idx}
                d={`M ${ex - 5 * eyeScale} ${eyeY + 1} Q ${ex} ${eyeY - 6 * eyeScale} ${ex + 5 * eyeScale} ${eyeY + 1}`}
                stroke={happyStroke}
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              <g key={idx}>
                <ellipse
                  cx={ex}
                  cy={eyeY}
                  rx={eyeRadiusX}
                  ry={isBlinking ? 0.9 : eyeRadiusY}
                  fill={scleraFill}
                  stroke={scleraStroke}
                  strokeWidth={isLight ? 2.2 : 0}
                />
                {!isBlinking && (
                  <g
                    ref={(node) => {
                      pupilRefs.current[idx] = node;
                    }}
                    style={{
                      transform: initialTransform,
                      transition: 'transform 60ms linear',
                    }}
                  >
                    <circle cx={ex} cy={eyeY} r={pupilRadius} fill="#111111" />
                    <circle
                      cx={ex - 1.1}
                      cy={eyeY - 1.2}
                      r={1.05}
                      fill="#ffffff"
                    />
                  </g>
                )}
              </g>
            )
          )}
        </svg>
      </motion.div>
    </motion.button>
  );
}
