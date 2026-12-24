import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { UNIVERSE_EASE } from './UniverseMotion';

const COLS = 8;
const ROWS = 8;
const TOTAL = COLS * ROWS;
const STICKER_WEBP_LG = '/assets/aistudio/odisha_sticker.webp';
const STICKER_WEBP_SM = '/assets/aistudio/odisha_sticker_sm.webp';
const STICKER_PNG_FALLBACK = '/assets/aistudio/Retro_Odisha_Temple_Chakra_Sticker_e1dab0cd.png';
const ACCENT_PALETTE = ['#1a7f37', '#2563eb', '#facc15', '#000000', '#9333ea'];

const AMBIENT_COLORS: Record<number, string> = {
  3: '#1a7f37',
  11: '#facc15',
  19: '#000000',
  26: '#2563eb',
  37: '#1a7f37',
  45: '#000000',
};

export default function OdishaInteractiveHero() {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const colorImgRef = useRef<HTMLImageElement | null>(null);
  const bwImgRef = useRef<HTMLCanvasElement | null>(null);
  const cellOpacityRef = useRef<Float32Array>(new Float32Array(TOTAL));
  const lastCellRef = useRef<number | null>(null);
  const timersRef = useRef<Record<number, number>>({});
  const scheduleDrawRef = useRef<(() => void) | null>(null);
  const isVisibleRef = useRef(true);
  const gyroTargetRef = useRef({ rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 });
  const gyroCurrentRef = useRef({ rx: 0, ry: 0, rz: 0, tx: 0, ty: 0 });
  const gyroRafRef = useRef<number | null>(null);
  const baseBetaRef = useRef<number | null>(null);
  const startGyroLoopRef = useRef<(() => void) | null>(null);

  // Colorful background grid trails (visible behind the Odisha map)
  const [activeTrails, setActiveTrails] = useState<Record<number, string>>({});
  // Only shown on iOS 13+ Safari where DeviceOrientation requires a user gesture
  const [needsGyroPermission, setNeedsGyroPermission] = useState(false);

  // Load responsive WebP sticker once (92-97% smaller than original PNG) with PNG fallback
  useEffect(() => {
    let cancelled = false;
    const isSmallScreen = window.innerWidth < 640;
    const primarySrc = isSmallScreen ? STICKER_WEBP_SM : STICKER_WEBP_LG;

    const bakeGrayscale = (img: HTMLImageElement) => {
      if (cancelled) return;
      colorImgRef.current = img;

      const off = document.createElement('canvas');
      off.width = img.naturalWidth;
      off.height = img.naturalHeight;
      const oCtx = off.getContext('2d');
      if (oCtx) {
        oCtx.drawImage(img, 0, 0);
        try {
          const imgData = oCtx.getImageData(0, 0, off.width, off.height);
          const data = imgData.data;
          for (let i = 0; i < data.length; i += 4) {
            if (data[i + 3] === 0) continue;
            const lum = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
            const contrasted = Math.max(0, Math.min(255, (lum - 128) * 1.24 + 128));
            data[i] = contrasted;
            data[i + 1] = contrasted;
            data[i + 2] = contrasted;
          }
          oCtx.putImageData(imgData, 0, 0);
          bwImgRef.current = off;
        } catch {
          bwImgRef.current = null;
        }
      }

      scheduleDrawRef.current?.();
    };

    const loadImage = (src: string, fallbackSrc?: string) => {
      const img = new Image();
      img.decoding = 'async';
      img.fetchPriority = 'high';
      img.onload = () => bakeGrayscale(img);
      img.onerror = () => {
        if (fallbackSrc && !cancelled) {
          loadImage(fallbackSrc);
        }
      };
      img.src = src;
    };

    loadImage(primarySrc, STICKER_PNG_FALLBACK);

    return () => {
      cancelled = true;
    };
  }, []);

  // On-demand unified canvas: 0% idle CPU/GPU when nothing is fading or resizing
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;

    const drawFrame = () => {
      rafId = null;
      const width = container.clientWidth;
      const height = container.clientHeight;
      const colorImg = colorImgRef.current;
      const bwImg = bwImgRef.current;
      let needsAnotherFrame = false;

      if (width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        if (colorImg) {
          const pad = width < 420 ? 8 : 10;
          const availW = Math.max(1, width - pad * 2);
          const availH = Math.max(1, height - pad * 2);
          const imgRatio = colorImg.naturalWidth / colorImg.naturalHeight;
          const boxRatio = availW / availH;

          let renderW = availW;
          let renderH = availH;
          let offsetX = pad;
          let offsetY = pad;

          if (imgRatio > boxRatio) {
            renderH = availW / imgRatio;
            offsetY = pad + (availH - renderH) / 2;
          } else {
            renderW = availH * imgRatio;
            offsetX = pad + (availW - renderW) / 2;
          }

          // 1. Draw the black & white Odisha sticker as the default base (shadow handled by CSS GPU filter)
          ctx.drawImage(bwImg || colorImg, offsetX, offsetY, renderW, renderH);

          // 2. For any active hovered grid squares, reveal the EXACT same region in full color
          if (!prefersReduced) {
            const opacities = cellOpacityRef.current;
            const cellW = width / COLS;
            const cellH = height / ROWS;

            for (let i = 0; i < TOTAL; i++) {
              const a = opacities[i];
              if (a <= 0.01) {
                opacities[i] = 0;
                continue;
              }

              const col = i % COLS;
              const row = Math.floor(i / COLS);
              const cx = col * cellW;
              const cy = row * cellH;

              ctx.save();
              ctx.beginPath();
              ctx.rect(cx, cy, cellW + 0.5, cellH + 0.5);
              ctx.clip();
              ctx.globalAlpha = a;
              ctx.drawImage(colorImg, offsetX, offsetY, renderW, renderH);
              ctx.restore();

              const nextAlpha = Math.max(0, a - 0.02);
              opacities[i] = nextAlpha;
              if (nextAlpha > 0.01) {
                needsAnotherFrame = true;
              } else {
                opacities[i] = 0;
              }
            }
          }
        }
      }

      if (needsAnotherFrame && isVisibleRef.current && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    const scheduleDraw = () => {
      if (rafId === null && !document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    scheduleDrawRef.current = scheduleDraw;

    const syncSize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scheduleDraw();
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        if (isVisibleRef.current) {
          scheduleDraw();
          startGyroLoopRef.current?.();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const handleVisibilityChange = () => {
      if (!document.hidden && isVisibleRef.current) {
        scheduleDraw();
        startGyroLoopRef.current?.();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(container);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      scheduleDrawRef.current = null;
    };
  }, [prefersReduced]);

  // Smooth gyroscopic counter-tilt for mobile devices (horizon-stabilizing feel, 0% idle CPU)
  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (!isCoarsePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    let listening = false;

    const applyGyroStep = () => {
      gyroRafRef.current = null;
      const cur = gyroCurrentRef.current;
      const tgt = gyroTargetRef.current;
      const lerp = 0.14;

      cur.rx += (tgt.rx - cur.rx) * lerp;
      cur.ry += (tgt.ry - cur.ry) * lerp;
      cur.rz += (tgt.rz - cur.rz) * lerp;
      cur.tx += (tgt.tx - cur.tx) * lerp;
      cur.ty += (tgt.ty - cur.ty) * lerp;

      canvas.style.transform = `perspective(900px) translate3d(${cur.tx.toFixed(2)}px, ${cur.ty.toFixed(2)}px, 0px) rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(2)}deg) rotateZ(${cur.rz.toFixed(2)}deg) scale(1.03)`;

      const delta =
        Math.abs(tgt.rx - cur.rx) +
        Math.abs(tgt.ry - cur.ry) +
        Math.abs(tgt.rz - cur.rz) +
        Math.abs(tgt.tx - cur.tx) +
        Math.abs(tgt.ty - cur.ty);

      if (delta > 0.08 && isVisibleRef.current && !document.hidden) {
        gyroRafRef.current = requestAnimationFrame(applyGyroStep);
      }
    };

    const startGyroLoop = () => {
      if (gyroRafRef.current === null && isVisibleRef.current && !document.hidden) {
        gyroRafRef.current = requestAnimationFrame(applyGyroStep);
      }
    };
    startGyroLoopRef.current = startGyroLoop;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma === null || e.beta === null) return;

      // Calibrate neutral holding pitch on first reading so natural phone angle feels flat
      if (baseBetaRef.current === null) {
        baseBetaRef.current = Math.max(0, Math.min(80, e.beta));
      }

      const clampedGamma = Math.max(-30, Math.min(30, e.gamma));
      const clampedBeta = Math.max(-28, Math.min(28, e.beta - baseBetaRef.current));

      // Counter-tilt: tilting phone left (negative gamma) tilts map right to stay balanced
      const normG = clampedGamma / 30;
      const normB = clampedBeta / 28;

      gyroTargetRef.current = {
        rx: normB * 11,
        ry: -normG * 14,
        rz: -normG * 6.5,
        tx: -normG * 14,
        ty: -normB * 9,
      };
      startGyroLoop();
    };

    const attachOrientation = () => {
      if (listening) return;
      listening = true;
      window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    };

    type DeviceOrientationWithPermission = typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const DOE = DeviceOrientationEvent as DeviceOrientationWithPermission;

    if (typeof DOE.requestPermission === 'function') {
      setNeedsGyroPermission(true);
    } else {
      attachOrientation();
    }

    // Store helper on element ref dataset via closure event listener for iOS tap activation
    const container = containerRef.current;
    const handleCustomEnable = () => attachOrientation();
    container?.addEventListener('ylod-gyro-enable', handleCustomEnable);

    return () => {
      if (gyroRafRef.current !== null) cancelAnimationFrame(gyroRafRef.current);
      if (listening) {
        window.removeEventListener('deviceorientation', handleOrientation);
      }
      container?.removeEventListener('ylod-gyro-enable', handleCustomEnable);
      startGyroLoopRef.current = null;
      canvas.style.transform = '';
    };
  }, [prefersReduced]);

  const requestIosGyro = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    type DeviceOrientationWithPermission = typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<'granted' | 'denied'>;
    };
    const DOE = DeviceOrientationEvent as DeviceOrientationWithPermission;
    if (typeof DOE.requestPermission !== 'function') {
      setNeedsGyroPermission(false);
      return;
    }
    try {
      const state = await DOE.requestPermission();
      if (state === 'granted') {
        baseBetaRef.current = null;
        containerRef.current?.dispatchEvent(new Event('ylod-gyro-enable'));
      }
    } catch {
      // User dismissed or browser blocked sensor access
    } finally {
      setNeedsGyroPermission(false);
    }
  };

  const activateCell = (index: number) => {
    const color = ACCENT_PALETTE[index % ACCENT_PALETTE.length];
    setActiveTrails((prev) => ({ ...prev, [index]: color }));
    cellOpacityRef.current[index] = 1;
    scheduleDrawRef.current?.();

    if (timersRef.current[index]) {
      window.clearTimeout(timersRef.current[index]);
    }

    timersRef.current[index] = window.setTimeout(() => {
      setActiveTrails((prev) => {
        if (!prev[index]) return prev;
        const next = { ...prev };
        delete next[index];
        return next;
      });
      delete timersRef.current[index];
    }, 780);
  };

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.keys(timers).forEach((k) => window.clearTimeout(timers[Number(k)]));
    };
  }, []);

  const revealAtPoint = (clientX: number, clientY: number) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    const col = Math.min(COLS - 1, Math.max(0, Math.floor(relX * COLS)));
    const row = Math.min(ROWS - 1, Math.max(0, Math.floor(relY * ROWS)));
    const index = row * COLS + col;

    cellOpacityRef.current[index] = 1;
    scheduleDrawRef.current?.();

    if (index !== lastCellRef.current) {
      lastCellRef.current = index;
      activateCell(index);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    revealAtPoint(e.clientX, e.clientY);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    revealAtPoint(e.clientX, e.clientY);
  };

  const handlePointerLeave = () => {
    lastCellRef.current = null;
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      className="absolute inset-0 overflow-hidden bg-[#fcfcfc] touch-pan-y"
    >
      {/* Layer 1 (z-0): Colorful interactive living pixel grid behind the map */}
      <div
        className="absolute inset-0 grid grid-cols-8 grid-rows-8 z-0 pointer-events-none"
        aria-hidden="true"
      >
        {Array.from({ length: TOTAL }).map((_, idx) => {
          const trailColor = activeTrails[idx];
          const ambientColor = AMBIENT_COLORS[idx];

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
                  opacity: trailColor ? 0.9 : 0,
                  scale: trailColor ? 1 : 0.7,
                }}
                transition={{ duration: 0.22, ease: UNIVERSE_EASE }}
              />
            </div>
          );
        })}
      </div>

      {/* Layer 2 (z-10): Single unified canvas with GPU-composited drop shadow & gyro counter-tilt */}
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Retro Odisha Temple Chakra Sticker"
        className="absolute inset-0 w-full h-full z-10 pointer-events-none select-none will-change-transform drop-shadow-[0_12px_24px_rgba(0,0,0,0.16)]"
      />

      {/* Shown only on iOS Safari where motion permission requires a tap gesture */}
      {needsGyroPermission && (
        <button
          type="button"
          onClick={requestIosGyro}
          className="absolute top-3 left-3 z-30 md:hidden px-2.5 py-1.5 bg-black/85 text-white font-mono text-[10px] uppercase tracking-wider border border-black backdrop-blur-sm active:scale-95 transition-transform cursor-pointer"
        >
          Enable Tilt
        </button>
      )}
    </div>
  );
}
