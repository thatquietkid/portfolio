"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen background: a slowly drifting field of code characters.
 * Characters near the cursor brighten and turn blue.
 * Static single frame when the visitor prefers reduced motion.
 */
const RAMP = " .·:-=+*<>/{}#";
const CELL = 15; // px per character cell
const FPS = 30;

export function CodeField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let last = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.font = `11px ${font}`;
      ctx!.textBaseline = "middle";
      ctx!.textAlign = "center";
      cols = Math.ceil(w / CELL) + 1;
      rows = Math.ceil(h / CELL) + 1;
    }

    function draw(t: number) {
      // ease the glow toward the cursor
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;

      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      const s = t * 0.00035;
      const r2 = 2 * 160 * 160;

      for (let j = 0; j < rows; j++) {
        const y = j * CELL;
        for (let i = 0; i < cols; i++) {
          const x = i * CELL;
          // layered waves stand in for noise: cheap and smooth
          const v =
            Math.sin(i * 0.09 + s * 2) +
            Math.sin(j * 0.13 - s * 1.4) +
            Math.sin((i + j) * 0.05 + s) +
            Math.sin(Math.hypot(i - cols * 0.7, j - rows * 0.4) * 0.12 - s * 2.2);
          let n = (v + 4) / 8; // 0..1
          n = n * n; // keep quiet zones quiet

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const glow = Math.exp(-(dx * dx + dy * dy) / r2);
          const level = Math.min(1, n + glow * 0.85);
          const idx = Math.floor(level * (RAMP.length - 1));
          if (idx === 0) continue;

          if (glow > 0.12) {
            ctx!.fillStyle = `rgba(61,123,255,${0.35 + glow * 0.65})`;
          } else if (n > 0.62) {
            // wave crests pick up the brand blue
            ctx!.fillStyle = `rgba(61,123,255,${0.25 + (n - 0.62) * 1.6})`;
          } else {
            ctx!.fillStyle = `rgba(244,244,242,${0.07 + level * 0.45})`;
          }
          ctx!.fillText(RAMP[idx], x, y);
        }
      }
    }

    function loop(t: number) {
      raf = requestAnimationFrame(loop);
      if (t - last < 1000 / FPS) return;
      last = t;
      draw(t);
    }

    function onMove(e: PointerEvent) {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      if (pointer.x < -9000) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
      }
    }
    function onLeave() {
      pointer.tx = -9999;
      pointer.ty = -9999;
    }
    function onVisibility() {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);
    if (reduced) {
      draw(0);
      window.addEventListener("resize", () => draw(0));
    } else {
      window.addEventListener("pointermove", onMove);
      document.addEventListener("pointerleave", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
