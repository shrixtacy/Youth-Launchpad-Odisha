import React, { useEffect, useRef } from 'react';

interface Pixel {
  x: number;
  y: number;
  color: string;
  life: number;
  vx: number;
  vy: number;
}

const colors = [
  '#000000', // black
  '#1f2937', // charcoal
  '#1a7f37', // universe green
  '#1a7f37', // universe green weighted
  '#555555', // dark grey
  '#2563eb', // universe blue accent
  '#facc15', // universe yellow accent
];

const GRID_SIZE = 12;

export default function PixelTrail() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pixels: Pixel[] = [];
    let animationFrameId: number;
    let lastGridX = -1;
    let lastGridY = -1;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Geometric 45-degree angle directions
    const directions = [
      [1, 0], [-1, 0], [0, 1], [0, -1],
      [1, 1], [-1, -1], [1, -1], [-1, 1],
    ];

    const pickColor = () => {
      // Favor crisp monochrome + occasional GitHub Universe accent squares
      return Math.random() < 0.7
        ? ['#000000', '#222222', '#555555', '#888888'][Math.floor(Math.random() * 4)]
        : colors[Math.floor(Math.random() * colors.length)];
    };

    const handleMouseMove = (e: MouseEvent) => {
      const gX = Math.floor(e.clientX / GRID_SIZE) * GRID_SIZE;
      const gY = Math.floor(e.clientY / GRID_SIZE) * GRID_SIZE;

      if (gX !== lastGridX || gY !== lastGridY) {
        // Drop a primary block at the cursor
        pixels.push({
          x: gX,
          y: gY,
          color: pickColor(),
          life: 1,
          vx: 0,
          vy: 0,
        });

        // Spawn 1 to 2 trailing blocks that shoot out geometrically
        const burstCount = Math.floor(Math.random() * 2) + 1;
        for (let i = 0; i < burstCount; i++) {
          const dir = directions[Math.floor(Math.random() * directions.length)];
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

        // Cap active particles for consistent 60fps performance
        if (pixels.length > 140) {
          pixels.splice(0, pixels.length - 140);
        }

        lastGridX = gX;
        lastGridY = gY;
      }
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    const render = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = pixels.length - 1; i >= 0; i--) {
        const p = pixels[i];
        p.life -= 0.028;
        p.x += p.vx;
        p.y += p.vy;

        if (p.life <= 0) {
          pixels.splice(i, 1);
        } else {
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
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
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
