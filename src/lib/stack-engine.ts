import { drawFigure, type Box } from "./stack-figures";

/**
 * The zoom on the front page. Layer k is drawn inside a window of layer k+1, and `z` says
 * which layer fills the screen. One camera, two ways to draw it:
 *   canvas  HTML-in-Canvas, where the browser has it
 *   css     the same rectangles applied to the cards as CSS transforms
 * One step past the last card is the homepage: the component draws that one,
 * from the 0..1 progress passed to onExit.
 */
type Window = { x: number; y: number; w: number }; // fractions of the card
type DrawElement = (el: Element, x: number, y: number, w: number, h: number) => void;
type PaintCanvas = HTMLCanvasElement & { onpaint: (() => void) | null; requestPaint: () => void };

const SPEED = 7.7; // how fast the view catches up with its target, per second
const ROUND = 5; // machine learning sits in a round neuron of the deep-learning layer

/** Centre of each layer's window, as fractions of its figure box. */
const CENTRES: [number, number][] = [
  [0, 0],
  [0.39, 0.36],
  [0.3, 0.46],
  [0.24, 1],
  [0.5, 1],
  [0.2, 0.22],
  [0.5, 0.5],
  [0.5, 0.5],
];
const CENTRES_TALL: Record<number, [number, number]> = { 4: [0.86, 0.55] };

function drawElementFn(): DrawElement | null {
  const proto = CanvasRenderingContext2D.prototype as unknown as Record<string, DrawElement | undefined>;
  return proto.drawElementImage ?? proto.drawElement ?? null;
}

let canvasSupport: boolean | undefined;
export function supportsHtmlInCanvas(): boolean {
  if (canvasSupport === undefined) {
    const probe = document.createElement("canvas");
    probe.setAttribute("content", "drawable");
    const markup =
      (probe as unknown as { content?: string }).content === "drawable" ||
      "layoutSubtree" in HTMLCanvasElement.prototype;
    canvasSupport = markup && "requestPaint" in HTMLCanvasElement.prototype && drawElementFn() !== null;
  }
  return canvasSupport;
}

/** Places the window and draws the schematic for one card at W×H. */
export function layoutCard(el: HTMLElement, i: number, W: number, H: number): Window | null {
  const tall = W < H * 1.25; // text above the figure; keep in step with stack.css
  const u = Math.min(W, H) / 100;
  const B: Box = tall
    ? { x: 0.08 * W, y: 0.52 * H, w: 0.84 * W, h: 0.4 * H }
    : { x: 0.47 * W, y: 0.11 * H, w: 0.49 * W, h: 0.78 * H };
  let S: Box | null = null;
  let win: Window | null = null;

  const slot = el.querySelector<HTMLElement>(".stack-slot");
  if (slot) {
    const k = tall ? 0.17 : 0.22;
    const w = k * W;
    const h = k * H;
    const m = 6 * u;
    const [cx, cy] = (tall && CENTRES_TALL[i]) || CENTRES[i];
    const x = Math.min(B.x + B.w - m - w, Math.max(B.x + m, B.x + cx * B.w - w / 2));
    const y = Math.min(B.y + B.h - m - h, Math.max(B.y + m, B.y + cy * B.h - h / 2));
    S = { x, y, w, h };
    win = { x: x / W, y: y / H, w: k };
    Object.assign(slot.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${w}px`,
      height: `${h}px`,
      borderRadius: i === ROUND + 1 ? "50%" : "0",
    });
  }

  const svg = el.querySelector<SVGSVGElement>(".stack-fig")!;
  const fontSize = Math.max(12, 1.45 * u);
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.style.setProperty("--sw", `${Math.max(1.5, 0.28 * u)}px`);
  svg.style.fontSize = `${fontSize}px`;
  svg.innerHTML = drawFigure(i, S, B, u, fontSize);
  return win;
}

export type StackEngine = { go: (layer: number) => void; step: (by: number) => void; destroy: () => void };

type Options = {
  stage: HTMLElement;
  /** Wheel input is read from here, so it also works over the homepage. */
  root: HTMLElement;
  /** Whether a gesture that started on `target` may zoom (dialogs and scrolling panels say no). */
  mayZoom: (target: Element, towardsHome: boolean) => boolean;
  onLayer: (i: number) => void;
  onSettled: (settled: boolean) => void;
  onExit: (progress: number) => void;
};

export function createStackEngine({ stage, root, mayZoom, onLayer, onSettled, onExit }: Options): StackEngine {
  const cards = Array.from(stage.querySelectorAll<HTMLElement>(".stack-card"));
  const N = cards.length;
  const LAST = N - 1;
  const HOME = N;
  const canvas = stage instanceof HTMLCanvasElement ? (stage as PaintCanvas) : null;
  const ctx = canvas?.getContext("2d") ?? null;
  const drawElement = canvas ? drawElementFn() : null;

  const R: Window[] = new Array(N); // layer k's rectangle, in units of the outermost card
  let W = 0;
  let H = 0;
  let roundK = 0.2;

  let z = 0; // what is on screen
  let target = 0; // where it is heading
  let base = 0; // the last layer it rested on
  let lastInput = 0;
  let raf = 0;
  let lastFrame = 0;
  let shown = 0;
  let settled = true;
  let exit = 0;
  let drag: { y: number; from: number } | null = null;

  /** Zoom between layer k and k+1 about the one point they share. */
  function camera(): Window {
    const k = Math.min(N - 2, Math.max(0, Math.floor(z)));
    const t = Math.min(1, z - k);
    const a = R[k];
    const b = R[k + 1];
    const w = a.w ** (1 - t) * b.w ** t;
    const px = (a.x * b.w - b.x * a.w) / (b.w - a.w);
    const py = (a.y * b.w - b.y * a.w) / (b.w - a.w);
    return { x: px - ((px - a.x) * w) / a.w, y: py - ((py - a.y) * w) / a.w, w };
  }

  /** The round window opens from an ellipse inside the card (1) to one past its corners (1.42). */
  const opening = (s: number) => 1 + 0.42 * Math.min(1, Math.max(0, (s - roundK) / (1 - roundK)));

  function render() {
    if (!W) return;
    const cam = camera();
    const cw = canvas ? canvas.width : W;
    const ch = canvas ? canvas.height : H;
    if (ctx) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#050505";
      ctx.fillRect(0, 0, cw, ch);
    }
    for (let i = LAST; i >= 0; i--) {
      const s = R[i].w / cam.w;
      const covered = i > 0 && R[i - 1].w / cam.w > 0.9999; // the layer inside it fills the screen
      const visible = !covered && s < 6 && s * cw > 3; // smaller ones are specks
      const x = ((R[i].x - cam.x) / cam.w) * cw;
      const y = ((R[i].y - cam.y) / cam.w) * ch;
      const round = i === ROUND && s < 0.999;
      if (ctx && drawElement) {
        if (!visible) continue;
        ctx.save();
        if (round) {
          const rx = ((s * cw) / 2) * opening(s);
          const ry = ((s * ch) / 2) * opening(s);
          ctx.beginPath();
          ctx.ellipse(x + (s * cw) / 2, y + (s * ch) / 2, rx, ry, 0, 0, Math.PI * 2);
          ctx.clip();
        }
        try {
          drawElement.call(ctx, cards[i], x, y, s * cw, s * ch);
        } catch {
          // no snapshot of this card yet; the browser fires `paint` again when there is
        }
        ctx.restore();
      } else {
        const st = cards[i].style;
        st.visibility = visible ? "visible" : "hidden";
        if (!visible) continue;
        const r = `${50 * opening(s)}%`;
        st.zIndex = String(N - i);
        st.transform = `translate(${x}px, ${y}px) scale(${s})`;
        st.clipPath = round ? `ellipse(${r} ${r} at 50% 50%)` : "none";
      }
    }
  }

  const paint = () => (canvas ? canvas.requestPaint() : render());

  function draw() {
    const now = Math.max(0, z - LAST);
    if (now === 0 || exit === 0) paint(); // past the last card, only the homepage moves
    if (now !== exit) onExit((exit = now));
  }

  function report() {
    const now = Math.round(z);
    if (now !== shown) onLayer((shown = now));
    const still = z === target && Number.isInteger(z);
    if (still !== settled) onSettled((settled = still));
  }

  /** When input stops, land on a whole layer in the direction of travel. */
  function land() {
    const d = target - base;
    if (Math.abs(d) >= 1) target = Math.round(target);
    else if (Math.abs(d) < 0.1) target = base;
    else target = base + Math.sign(d);
    base = target;
  }

  function tick(now: number) {
    raf = 0;
    if (!drag && now - lastInput > 180 && !Number.isInteger(target)) land();
    // time-based, so it feels the same at 60Hz, 120Hz or on a slow phone
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    const d = target - z;
    z = Math.abs(d) < 0.0006 ? target : z + d * (1 - Math.exp(-SPEED * dt));
    draw();
    report();
    if (z !== target || !Number.isInteger(target)) raf = requestAnimationFrame(tick);
  }

  function move(to: number) {
    target = Math.min(HOME, Math.max(0, to));
    if (Number.isInteger(target)) base = target;
    lastInput = performance.now();
    if (!raf) {
      lastFrame = performance.now() - 16;
      raf = requestAnimationFrame(tick);
    }
  }

  function onWheel(e: WheelEvent) {
    if (e.ctrlKey || !e.deltaY || !mayZoom(e.target as Element, e.deltaY > 0)) return;
    e.preventDefault();
    const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    move(target + Math.max(-0.6, Math.min(0.6, dy * 0.0016)));
  }
  function onDown(e: PointerEvent) {
    drag = { y: e.clientY, from: target };
    stage.setPointerCapture(e.pointerId);
  }
  function onMove(e: PointerEvent) {
    if (drag) move(drag.from + (drag.y - e.clientY) * 0.006);
  }
  function onUp() {
    if (!drag) return;
    drag = null;
    land();
    move(target);
  }
  function onKey(e: KeyboardEvent) {
    const el = e.target instanceof Element ? e.target : document.body;
    if (e.ctrlKey || e.metaKey || e.altKey || el.closest("input, textarea")) return;
    if (e.key === " " && el.closest("button, a")) return;
    const back = ["ArrowUp", "ArrowLeft", "PageUp", "Home"].includes(e.key);
    if (!mayZoom(el, !back)) return;
    const here = Math.round(target);
    if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) move(here + 1);
    else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) move(here - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(HOME);
    else return;
    e.preventDefault();
  }

  function resize() {
    // exact size: whole pixels would let the next layer's frame peek out at the edges
    const box = getComputedStyle(stage);
    W = parseFloat(box.width);
    H = parseFloat(box.height);
    if (!W || !H) return;
    if (canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      for (const c of cards) Object.assign(c.style, { width: `${W}px`, height: `${H}px` });
    }
    const wins = cards.map((c, i) => layoutCard(c, i, W, H));
    roundK = wins[ROUND + 1]!.w;
    R[LAST] = { x: 0, y: 0, w: 1 };
    for (let k = LAST - 1; k >= 0; k--) {
      const o = R[k + 1];
      const f = wins[k + 1]!;
      R[k] = { x: o.x + f.x * o.w, y: o.y + f.y * o.w, w: f.w * o.w };
    }
    paint();
  }

  if (canvas) canvas.onpaint = render;
  root.addEventListener("wheel", onWheel, { passive: false });
  stage.addEventListener("pointerdown", onDown);
  stage.addEventListener("pointermove", onMove);
  stage.addEventListener("pointerup", onUp);
  stage.addEventListener("pointercancel", onUp);
  window.addEventListener("keydown", onKey);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();

  return {
    go: move,
    step: (by) => move(Math.round(target) + by),
    destroy() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      if (canvas) canvas.onpaint = null;
      root.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      window.removeEventListener("keydown", onKey);
    },
  };
}
