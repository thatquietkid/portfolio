"use client";

import { useEffect, useRef } from "react";

/**
 * Full-screen background: a slowly drifting field of code characters.
 * Characters near the cursor brighten and turn blue.
 * When `highlight` is set (e.g. "91.8%"), the field draws that text in
 * large blue characters on the left half, fading in and out.
 * `paused` stops drawing while the homepage waits behind the /stack zoom.
 * Static single frame when the visitor prefers reduced motion.
 */
const RAMP = " .·:-=+*<>/{}#";
const CELL = 15; // px per character cell at the normal text size
const FPS = 30;

export function CodeField({ highlight = null, paused = false }: { highlight?: string | null; paused?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const highlightRef = useRef<string | null>(highlight);
  const onHighlightRef = useRef<() => void>(() => {});
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    highlightRef.current = highlight;
    onHighlightRef.current();
  }, [highlight]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    let cell = CELL;
    let cols = 0;
    let rows = 0;
    let raf = 0;
    let last = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
    let mask = new Uint8Array(0);
    let maskText: string | null = null;
    let strength = 0;

    // Rasterise the highlight text at one pixel per character cell.
    function buildMask(text: string | null) {
      mask = new Uint8Array(cols * rows);
      if (!text) return;
      const off = document.createElement("canvas");
      off.width = cols;
      off.height = rows;
      const o = off.getContext("2d");
      if (!o) return;
      let size = rows * 0.62;
      o.font = `800 ${size}px ${font}`;
      const maxW = cols * (window.innerWidth >= 1024 ? 0.56 : 0.9);
      const w = o.measureText(text).width;
      if (w > maxW) size *= maxW / w;
      o.font = `800 ${size}px ${font}`;
      o.textAlign = "center";
      o.textBaseline = "middle";
      o.fillStyle = "#fff";
      const cx = window.innerWidth >= 1024 ? cols * 0.31 : cols * 0.5;
      o.fillText(text, cx, rows * 0.5);
      const data = o.getImageData(0, 0, cols, rows).data;
      for (let k = 0; k < cols * rows; k++) mask[k] = data[k * 4 + 3] > 60 ? 1 : 0;
    }

    function syncHighlight() {
      const text = highlightRef.current;
      if (text) {
        if (text !== maskText) buildMask(text);
        maskText = text;
      }
      if (reduced) {
        strength = text ? 1 : 0;
        draw(0);
      }
    }
    onHighlightRef.current = syncHighlight;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas!.width = w * dpr;
      canvas!.height = h * dpr;
      canvas!.style.width = `${w}px`;
      canvas!.style.height = `${h}px`;
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
      cell = CELL * scale;
      ctx!.font = `${11 * scale}px ${font}`;
      ctx!.textBaseline = "middle";
      ctx!.textAlign = "center";
      cols = Math.ceil(w / cell) + 1;
      rows = Math.ceil(h / cell) + 1;
      buildMask(maskText);
    }

    function draw(t: number) {
      // ease the glow toward the cursor
      pointer.x += (pointer.tx - pointer.x) * 0.12;
      pointer.y += (pointer.ty - pointer.y) * 0.12;
      strength += ((highlightRef.current ? 1 : 0) - strength) * 0.14;
      const showMask = strength > 0.02 && mask.length === cols * rows;

      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      const s = t * 0.00035;
      const r2 = 2 * (cell * 10.7) ** 2;

      for (let j = 0; j < rows; j++) {
        const y = j * cell;
        for (let i = 0; i < cols; i++) {
          const x = i * cell;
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
          const glow = Math.exp(-(dx * dx + dy * dy) / r2) * (1 - strength * 0.85);
          const level = Math.min(1, n + glow * 0.85);
          const inMask = showMask && mask[j * cols + i] === 1;
          let idx = Math.floor(level * (RAMP.length - 1));
          if (inMask) idx = Math.max(idx, 7 + Math.floor(n * 6));
          if (idx === 0) continue;

          if (inMask) {
            ctx!.fillStyle = `rgba(61,123,255,${(0.6 + n * 0.4) * strength})`;
          } else if (glow > 0.12) {
            ctx!.fillStyle = `rgba(61,123,255,${0.35 + glow * 0.65})`;
          } else if (n > 0.62) {
            // wave crests pick up the brand blue
            ctx!.fillStyle = `rgba(61,123,255,${(0.25 + (n - 0.62) * 1.6) * (1 - strength * 0.75)})`;
          } else {
            ctx!.fillStyle = `rgba(244,244,242,${(0.07 + level * 0.45) * (1 - strength * 0.75)})`;
          }
          ctx!.fillText(RAMP[idx], x, y);
        }
      }
    }

    function loop(t: number) {
      raf = requestAnimationFrame(loop);
      if (pausedRef.current || t - last < 1000 / FPS) return;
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
