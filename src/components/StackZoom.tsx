"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { site } from "@/content/site";
import { stackGroups, stackLayers, stackTitle, type StackLayer } from "@/content/stack";
import { createStackEngine, layoutCard, supportsHtmlInCanvas, type StackEngine } from "@/lib/stack-engine";
import { Landing } from "./Landing";
import { ResumeViewer } from "./ResumeViewer";

/**
 * /stack: a powers-of-ten zoom through computing that ends on the homepage.
 * "canvas" and "css" are the same zoom drawn two ways (see lib/stack-engine.ts);
 * "list" is for visitors who prefer reduced motion.
 *
 * The last step is the real homepage, waiting behind the tour. The whole tour
 * shrinks into the homepage's own "from circuit to agent" link.
 */
type Mode = "canvas" | "css" | "list";

const HOME = stackLayers.length; // one step past the last card
const DOOR = 0.08; // size of the tour, relative to the screen, as it reaches the link
const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeMode(onChange: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function currentMode(): Mode {
  if (window.matchMedia(REDUCED).matches) return "list";
  return supportsHtmlInCanvas() ? "canvas" : "css";
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** Draws the last step: progress 0 = tour fills the screen, 1 = homepage does. */
function drawExit(progress: number, tour: HTMLElement, home: HTMLElement, pivot: { x: number; y: number }) {
  const s = DOOR ** progress;
  const origin = `${pivot.x}px ${pivot.y}px`;
  const moving = progress > 0 && progress < 1;

  tour.style.visibility = progress === 1 ? "hidden" : "visible";
  tour.style.transformOrigin = origin;
  tour.style.transform = moving ? `scale(${s})` : "none";
  tour.style.outline = moving ? `${1 / s}px solid var(--color-blue)` : "none";
  tour.style.opacity = String(clamp01((1 - progress) / 0.25));

  // `transform: none` at rest, so the homepage's fixed background and pop-ups behave normally
  home.style.visibility = progress === 0 ? "hidden" : "visible";
  home.style.transformOrigin = origin;
  home.style.transform = moving ? `scale(${s / DOOR})` : "none";
  home.style.opacity = moving ? String(clamp01((1 - s) * 1.6)) : "1";
}

function Card({ layer, i }: { layer: StackLayer; i: number }) {
  return (
    <section className="stack-card" aria-labelledby={`stack-${layer.id}`} {...({ drawable: "" } as object)}>
      <svg className="stack-fig" aria-hidden />
      <div className="stack-text">
        <p className="stack-era">{layer.era}</p>
        <h2 id={`stack-${layer.id}`}>{layer.title}</h2>
        <p className="stack-what">{layer.what}</p>
        <ul className="stack-ideas">
          {layer.ideas.map((idea) => (
            <li key={idea}>{idea}</li>
          ))}
        </ul>
        <p className="stack-met">
          <b>{layer.met}</b>
          <span>{layer.where}</span>
        </p>
      </div>
      {i > 0 && (
        <div className="stack-slot" aria-hidden>
          {stackLayers[i - 1].title}
        </div>
      )}
    </section>
  );
}

export function StackZoom() {
  const mode = useSyncExternalStore<Mode>(subscribeMode, currentMode, () => "css");
  const [layer, setLayer] = useState(0);
  const [settled, setSettled] = useState(true);
  const [touched, setTouched] = useState(false);
  const [homeVisible, setHomeVisible] = useState(false);
  const [arrived, setArrived] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const tourRef = useRef<HTMLDivElement>(null);
  const homeRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const engineRef = useRef<StackEngine | null>(null);

  const list = mode === "list";
  const atHome = !list && layer === HOME && settled;

  useEffect(() => {
    const stage = stageRef.current;
    const root = rootRef.current;
    if (!stage || !root) return;

    if (mode === "list") {
      const cards = Array.from(stage.querySelectorAll<HTMLElement>(".stack-card"));
      const observer = new ResizeObserver((entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          layoutCard(el, cards.indexOf(el), el.clientWidth, el.clientHeight);
        }
      });
      cards.forEach((c) => observer.observe(c));
      return () => observer.disconnect();
    }

    let progress = 0;
    let pivot: { x: number; y: number } | null = null;

    /** The one point that stays still while the tour shrinks onto the link. */
    function findPivot(home: HTMLElement) {
      home.style.transform = "none";
      const door = home.querySelector("[data-stack-door]")?.getBoundingClientRect();
      const W = home.clientWidth;
      const H = home.clientHeight;
      const x = door ? door.left + door.width / 2 : W / 2;
      const y = door ? door.top + door.height / 2 : H / 2;
      return { x: (x - (DOOR * W) / 2) / (1 - DOOR), y: (y - (DOOR * H) / 2) / (1 - DOOR) };
    }

    function onExit(p: number) {
      const tour = tourRef.current;
      const home = homeRef.current;
      if (!tour || !home) return;
      if (!pivot || progress === 0 || progress === 1) pivot = findPivot(home);
      progress = p;
      drawExit(p, tour, home, pivot);
      setHomeVisible(p > 0);
      if (p > 0.85) setArrived(true);
    }

    function mayZoom(target: Element, towardsHome: boolean) {
      if (document.querySelector("[role=dialog]")) return false;
      if (progress < 1) return true;
      // on the homepage, only scrolling up from the very top goes back into the tour
      if (towardsHome) return false;
      for (let el: Element | null = target; el && el !== root; el = el.parentElement) {
        if (el.scrollTop > 0) return false;
        if (el !== homeRef.current && el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY === "auto") return false;
      }
      return true;
    }

    const engine = createStackEngine({
      stage,
      root,
      mayZoom,
      onLayer: (i) => {
        setLayer(i);
        setTouched(true);
      },
      onSettled: setSettled,
      onExit,
    });
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [mode]);

  // address and tab title follow the page you are looking at, so reload and share do the right thing
  useEffect(() => {
    if (list || !touched) return;
    const path = atHome ? "/" : "/stack";
    if (window.location.pathname !== path) window.history.replaceState(null, "", path);
    document.title = atHome ? `${site.name} | ${site.role}` : `${stackTitle} | ${site.name}`;
  }, [atHome, list, touched]);

  // on phones the rail scrolls sideways: keep the current layer in view
  useEffect(() => {
    const rail = railRef.current;
    const b = rail?.querySelector<HTMLElement>("[aria-current]");
    if (rail && b && rail.scrollWidth > rail.clientWidth) {
      rail.scrollTo({ left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
    }
  }, [layer]);

  const zoomHome = (e: React.MouseEvent) => {
    if (!engineRef.current || e.metaKey || e.ctrlKey) return; // list mode, or "open in new tab"
    e.preventDefault();
    engineRef.current.go(HOME);
  };

  const cards = stackLayers.map((l, i) => <Card key={l.id} layer={l} i={i} />);

  const header = (
    <header className="flex items-center justify-between gap-4 px-6 py-5 text-xs sm:px-10">
      <Link href="/" onClick={zoomHome} className="whitespace-nowrap font-semibold tracking-tight hover:text-blue">
        {site.shortName}
        <span className="text-blue">.</span>chauhan
      </Link>
      <h1 className="hidden text-dim sm:block">
        <span className="text-blue">&gt;</span> from circuit to agent
      </h1>
      <nav aria-label="Site" className="flex items-center gap-5 text-dim">
        <Link href="/" onClick={zoomHome} className="hover:text-snow">
          home
        </Link>
        <button onClick={() => setResumeOpen(true)} className="text-snow hover:text-blue">
          résumé
        </button>
      </nav>
    </header>
  );

  const resume = <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />;

  if (list) {
    return (
      <div ref={rootRef}>
        {header}
        <main ref={stageRef} className="stack-list">
          {cards}
          <Link href="/" className="w-fit bg-blue px-5 py-3 text-sm font-semibold text-void hover:bg-snow">
            continue to the homepage →
          </Link>
        </main>
        {resume}
      </div>
    );
  }

  return (
    <div ref={rootRef} className="relative h-dvh overflow-hidden">
      <div ref={homeRef} inert={!atHome} className="invisible absolute inset-0 overflow-y-auto overflow-x-hidden">
        {touched && <Landing visible={homeVisible} arrived={arrived} onStack={() => engineRef.current?.go(0)} />}
      </div>

      <div ref={tourRef} inert={atHome} className="absolute inset-0 z-20 flex flex-col bg-void">
        {header}
        <main className="flex min-h-0 flex-1 flex-col border-t border-edge md:flex-row">
          <div className="relative min-h-0 min-w-0 flex-1">
            {mode === "canvas" ? (
              <canvas
                key="canvas"
                ref={stageRef as Ref<HTMLCanvasElement>}
                className="stack-stage"
                {...({ content: "drawable", layoutsubtree: "" } as object)}
              >
                {cards}
              </canvas>
            ) : (
              <div key="css" ref={stageRef as Ref<HTMLDivElement>} className="stack-stage">
                {cards}
              </div>
            )}
            <p
              className={`pointer-events-none absolute left-[6%] z-20 whitespace-nowrap border border-edge bg-void/85 px-4 py-2 text-xs text-dim transition-opacity duration-500 max-md:top-[43%] md:bottom-6 ${touched ? "opacity-0" : ""}`}
            >
              <span className="md:hidden">swipe up to zoom out</span>
              <span className="max-md:hidden">
                scroll or press <span className="text-blue">↓</span> to zoom out
              </span>
            </p>
          </div>

          <nav
            ref={railRef}
            aria-label="Layers, by where I learnt them"
            className="relative flex shrink-0 overflow-x-auto border-t border-edge text-xs md:w-56 md:flex-col md:justify-center md:gap-5 md:overflow-visible md:border-l md:border-t-0 md:px-5"
          >
            {stackGroups.map((g) => (
              <div key={g.name} className="shrink-0 px-4 py-2 md:p-0">
                <p className="whitespace-nowrap font-semibold">
                  {g.name} <span className="font-normal text-dim">{g.years}</span>
                </p>
                <ul className="mt-1 flex gap-4 border-edge md:flex-col md:gap-0 md:border-l">
                  {stackLayers.slice(g.from, g.to + 1).map((l, j) => {
                    const i = g.from + j;
                    const current = i === layer;
                    return (
                      <li key={l.id}>
                        <button
                          onClick={() => engineRef.current?.go(i)}
                          aria-current={current ? "step" : undefined}
                          className={`whitespace-nowrap py-2 md:-ml-px md:border-l md:py-1.5 md:pl-3 ${
                            current ? "border-blue text-blue" : "border-transparent text-dim hover:text-snow"
                          }`}
                        >
                          {l.label ?? l.title.toLowerCase()}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            <div className="flex shrink-0 items-end px-4 py-2 md:p-0">
              <button
                onClick={() => engineRef.current?.go(HOME)}
                className="whitespace-nowrap py-2 text-snow hover:text-blue md:py-0"
              >
                homepage <span className="text-blue">→</span>
              </button>
            </div>
          </nav>
        </main>
      </div>
      {resume}
    </div>
  );
}
