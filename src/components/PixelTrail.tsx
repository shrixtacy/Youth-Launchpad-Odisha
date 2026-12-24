import React, { useEffect, useRef } from 'react';

interface Pixel {
  x: number;
  y: number;
  color: string;
  life: number;
  vx: number;
  vy: number;
}

const COLORS = [
  '#000000', // black
  '#1f2937', // charcoal
  '#1a7f37', // universe green
  '#1a7f37', // universe green weighted
  '#555555', // dark grey
  '#2563eb', // universe blue accent
  '#facc15', // universe yellow accent
];

const MONO_COLORS = ['#000000', '#222222', '#555555', '#888888'];
const DIRECTIONS: ReadonlyArray<readonly [number, number]> = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [-1, -1],
  [1, -1],
  [-1, 1],
];

const GRID_SIZE = 12;
const MAX_PIXELS = 120;

export default function PixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    if (prefersReduced || !hasFinePointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const pixels: Pixel[] = [];
    let animationFrameId: number | null = null;
    let lastGridX = -1;
    let lastGridY = -1;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const pickColor = () =>
      Math.random() < 0.7
        ? MONO_COLORS[Math.floor(Math.random() * MONO_COLORS.length)]
        : COLORS[Math.floor(Math.random() * COLORS.length)];

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = pixels.length - 1; i >= 0; i--) {
        const p = pixels[i];
        p.life -= 0.03;
        p.x += p.vx;
        p.y += p.vy;

        if (p.life <= 0) {
          pixels.splice(i, 1);
          continue;
        }

        const renderX = Math.floor(p.x / GRID_SIZE) * GRID_SIZE;
        const renderY = Math.floor(p.y / GRID_SIZE) * GRID_SIZE;

        const steps = 4;
        const sizeStep = GRID_SIZE / steps;
        const currentSize = Math.max(sizeStep, Math.ceil(p.life * steps) * sizeStep);
        const offset = (GRID_SIZE - currentSize) / 2;

        ctx.globalAlpha = p.life * 0.85;
        ctx.fillStyle = p.color;
        ctx.fillRect(renderX + offset, renderY + offset, currentSize, currentSize);
      }

      ctx.globalAlpha = 1;

      if (pixels.length > 0 && !document.hidden) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        animationFrameId = null;
        if (pixels.length === 0) {
          ctx.clearRect(0, 0, width, height);
        }
      }
    };

    const ensureLoop = () => {
      if (animationFrameId === null && !document.hidden) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      const gX = Math.floor(e.clientX / GRID_SIZE) * GRID_SIZE;
      const gY = Math.floor(e.clientY / GRID_SIZE) * GRID_SIZE;

      if (gX !== lastGridX || gY !== lastGridY) {
        pixels.push({
          x: gX,
          y: gY,
          color: pickColor(),
          life: 1,
          vx: 0,
          vy: 0,
        });

        const burstCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < burstCount; i++) {
          const dir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
          const speed = 2.8 + Math.random() * 3.8;
          pixels.push({
            x: gX,
            y: gY,
            color: pickColor(),
            life: 1,
            vx: dir[0] * speed,
            vy: dir[1] * speed,
          });
        }

        if (pixels.length > MAX_PIXELS) {
          pixels.splice(0, pixels.length - MAX_PIXELS);
        }

        lastGridX = gX;
        lastGridY = gY;
        ensureLoop();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = null;
      } else if (!document.hidden && pixels.length > 0) {
        ensureLoop();
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId !== null) {
        cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[9999]"
      aria-hidden="true"
    />
  );
}
