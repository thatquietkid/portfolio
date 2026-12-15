"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { paths, site } from "@/content/site";
import { stackGroups, stackLayers, stackPageTitle, stackTitle, type StackLayer } from "@/content/stack";
import { createStackEngine, layoutCard, supportsHtmlInCanvas, type StackEngine } from "@/lib/stack-engine";
import { Landing } from "./Landing";
import { ResumeViewer } from "./ResumeViewer";
import { SiteHeader } from "./SiteHeader";

/**
 * The front page: a powers-of-ten zoom through computing that ends on the homepage.
 * "canvas" and "css" are the same zoom drawn two ways (see lib/stack-engine.ts);
 * "list" is for visitors who prefer reduced motion.
 *
 * The last step is the real homepage, waiting behind the tour. The whole tour
 * shrinks into the homepage's "read résumé" button.
 */
type Mode = "canvas" | "css" | "list";

const HOME = stackLayers.length; // one step past the last card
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

/** Where the tour ends up: the still point of the zoom, and its final size relative to the screen. */
type Door = { x: number; y: number; k: number };

/** Draws the last step: progress 0 = tour fills the screen, 1 = homepage does. */
function drawExit(progress: number, tour: HTMLElement, home: HTMLElement, door: Door) {
  const s = door.k ** progress;
  const origin = `${door.x}px ${door.y}px`;
  const moving = progress > 0 && progress < 1;

  tour.style.visibility = progress === 1 ? "hidden" : "visible";
  tour.style.transformOrigin = origin;
  tour.style.transform = moving ? `scale(${s})` : "none";
  tour.style.outline = moving ? `${1 / s}px solid var(--color-blue)` : "none";
  tour.style.opacity = String(clamp01((1 - progress) / 0.25));

  // `transform: none` at rest, so the homepage's fixed background and pop-ups behave normally
  home.style.visibility = progress === 0 ? "hidden" : "visible";
  home.style.transformOrigin = origin;
  home.style.transform = moving ? `scale(${s / door.k})` : "none";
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

const nameOf = (i: number) => stackLayers[i].label ?? stackLayers[i].title.toLowerCase();

/** Back, where you are, and what comes next. Part of the tour, so it leaves with it. */
function StepBar({ layer, hint, onStep }: { layer: number; hint: boolean; onStep: (by: 1 | -1) => void }) {
  const last = layer === HOME - 1;
  return (
    <nav
      aria-label="Zoom through the layers"
      className="relative grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-3 border-t border-edge px-6 text-xs sm:px-10"
    >
      <span
        aria-hidden
        className="absolute -top-px left-0 z-10 h-0.5 bg-blue transition-[width] duration-500"
        style={{ width: `${((layer + 1) / HOME) * 100}%` }}
      />
      {layer > 0 ? (
        <button onClick={() => onStep(-1)} className="justify-self-start py-3 text-left text-dim hover:text-snow">
          <span className="text-blue">↑</span> <span className="sr-only">zoom in to </span>
          {nameOf(layer - 1)}
        </button>
      ) : (
        <span />
      )}
      <p className="whitespace-nowrap text-dim">
        {hint ? (
          <>
            <span className="md:hidden">swipe up</span>
            <span className="max-md:hidden">scroll to zoom out</span>
          </>
        ) : (
          <>
            <span className="sr-only">layer </span>
            {layer + 1} / {HOME}
          </>
        )}
      </p>
      <button onClick={() => onStep(1)} className="justify-self-end py-3 text-right font-semibold hover:text-blue">
        <span className="sr-only">zoom out to </span>
        {last ? "homepage" : nameOf(layer + 1)} <span className="stack-nudge inline-block text-blue">↓</span>
      </button>
    </nav>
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
    let door: Door | null = null;

    /** Fits the tour exactly inside the button it shrinks into. */
    function findDoor(home: HTMLElement): Door {
      home.style.transform = "none";
      const W = home.clientWidth;
      const H = home.clientHeight;
      const b = home.querySelector("[data-stack-door]")?.getBoundingClientRect();
      if (!b) return { x: W / 2, y: H / 2, k: 0.06 };
      const k = Math.min(b.width / W, b.height / H);
      const x = b.left + b.width / 2 - (k * W) / 2;
      const y = b.top + b.height / 2 - (k * H) / 2;
      return { x: x / (1 - k), y: y / (1 - k), k };
    }

    function onExit(p: number) {
      const tour = tourRef.current;
      const home = homeRef.current;
      if (!tour || !home) return;
      if (!door || progress === 0 || progress === 1) door = findDoor(home);
      progress = p;
      drawExit(p, tour, home, door);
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
        if (
          el !== homeRef.current &&
          el.scrollHeight > el.clientHeight + 1 &&
          getComputedStyle(el).overflowY === "auto"
        )
          return false;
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
    const path = atHome ? paths.home : paths.stack;
    if (window.location.pathname !== path) window.history.replaceState(null, "", path);
    document.title = atHome ? `${site.name} | ${site.role}` : stackPageTitle;
  }, [atHome, list, touched]);

  // where the rail has to scroll (phones), keep the current layer in view
  useEffect(() => {
    const rail = railRef.current;
    const b = rail?.querySelector<HTMLElement>("[aria-current]");
    if (!rail || !b) return;
    rail.scrollTo({
      left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2,
      top: b.offsetTop - rail.clientHeight / 2 + b.offsetHeight / 2,
      behavior: "smooth",
    });
  }, [layer]);

  const cards = stackLayers.map((l, i) => <Card key={l.id} layer={l} i={i} />);

  const header = (
    <>
      <SiteHeader
        current="stack"
        onNavigate={list ? undefined : () => engineRef.current?.go(HOME)}
        onResume={() => setResumeOpen(true)}
      />
      <h1 className="sr-only">{stackTitle}</h1>
    </>
  );

  const resume = <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />;

  if (list) {
    return (
      <div ref={rootRef}>
        {header}
        <main ref={stageRef} className="stack-list">
          {cards}
          <Link href={paths.home} className="w-fit bg-blue px-5 py-3 text-sm font-semibold text-void hover:bg-snow">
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
          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <div className="relative min-h-0 flex-1">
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
            </div>
            <StepBar layer={Math.min(layer, HOME - 1)} hint={!touched} onStep={(by) => engineRef.current?.step(by)} />
          </div>

          <nav
            ref={railRef}
            aria-label="Layers, by where I learnt them"
            className="relative flex shrink-0 overflow-x-auto border-t border-edge text-xs md:w-60 md:flex-col md:justify-center-safe md:gap-5 md:overflow-x-hidden md:overflow-y-auto md:border-l md:border-t-0 md:px-5"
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
                          {nameOf(i)}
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
