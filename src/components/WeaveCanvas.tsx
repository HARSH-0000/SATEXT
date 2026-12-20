import { useEffect, useRef } from 'react';
import { ThemeId } from '../data/themes';

interface WeaveCanvasProps {
  theme: ThemeId;
}

/**
 * Interactive real-time woven warp & weft silk simulation on HTML5 Canvas.
 * Threads ripple organically in response to cursor movement and match the live theme colors.
 */
export function WeaveCanvas({ theme }: WeaveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const readColors = () => {
      const styles = getComputedStyle(document.documentElement);
      return {
        warp: styles.getPropertyValue('--canvas-warp').trim() || 'rgba(255,94,26,0.4)',
        weft: styles.getPropertyValue('--canvas-weft').trim() || 'rgba(233,184,108,0.28)',
      };
    };

    let colors = readColors();
    let rafId = 0;
    let width = 0;
    let height = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
      pointer.active =
        e.clientY >= rect.top - 40 && e.clientY <= rect.bottom + 40;
    };

    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    window.addEventListener('mouseleave', onLeave);

    let time = 0;
    const draw = () => {
      time += 0.012;
      pointer.x += (pointer.tx - pointer.x) * 0.08;
      pointer.y += (pointer.ty - pointer.y) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const warpCount = 16;
      const weftCount = 24;

      // Flowing horizontal weft filament waves
      ctx.lineWidth = 1.1;
      for (let i = 0; i < warpCount; i++) {
        const baseY = (i / (warpCount - 1)) * height;
        ctx.beginPath();
        ctx.strokeStyle = colors.warp;
        ctx.globalAlpha = 0.25 + (i % 3) * 0.14;

        for (let x = 0; x <= width; x += 26) {
          let dy =
            Math.sin(x * 0.0055 + time * 1.4 + i * 0.45) * 14 +
            Math.cos(x * 0.003 - time * 0.9 + i * 0.2) * 8;

          if (pointer.active) {
            const dist = Math.hypot(x - pointer.x, baseY - pointer.y);
            if (dist < 220) {
              const force = (1 - dist / 220) * 34;
              dy += ((baseY - pointer.y) / (dist + 12)) * force;
            }
          }

          if (x === 0) ctx.moveTo(x, baseY + dy);
          else ctx.lineTo(x, baseY + dy);
        }
        ctx.stroke();
      }

      // Vertical warp tension threads intersecting the weft
      ctx.lineWidth = 0.9;
      for (let j = 0; j < weftCount; j++) {
        const baseX = (j / (weftCount - 1)) * width;
        ctx.beginPath();
        ctx.strokeStyle = colors.weft;
        ctx.globalAlpha = 0.14 + (j % 4 === 0 ? 0.16 : 0.05);

        for (let y = 0; y <= height; y += 28) {
          let dx = Math.sin(y * 0.007 + time * 1.1 + j * 0.5) * 7;

          if (pointer.active) {
            const dist = Math.hypot(baseX - pointer.x, y - pointer.y);
            if (dist < 180) {
              const force = (1 - dist / 180) * 20;
              dx += ((baseX - pointer.x) / (dist + 12)) * force;
            }
          }

          if (y === 0) ctx.moveTo(baseX + dx, y);
          else ctx.lineTo(baseX + dx, y);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(draw);
    };

    // Slight delay on theme change so computed CSS vars settle
    const themeTimer = window.setTimeout(() => {
      colors = readColors();
    }, 60);

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(themeTimer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
