"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type Ref } from "react";
import { site } from "@/content/site";
import { stackGroups, stackLayers, type StackLayer } from "@/content/stack";
import { createStackEngine, layoutCard, supportsHtmlInCanvas, type StackEngine } from "@/lib/stack-engine";
import { IntakeTerminal } from "./IntakeTerminal";
import { ResumeViewer } from "./ResumeViewer";

/**
 * /stack: a powers-of-ten zoom through computing, ending on Nitin.
 * "canvas" and "css" are the same zoom drawn two ways (see lib/stack-engine.ts);
 * "list" is for visitors who prefer reduced motion.
 */
type Mode = "canvas" | "css" | "list";

const LAST = stackLayers.length - 1;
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

function Card({ layer, i }: { layer: StackLayer; i: number }) {
  return (
    <section className="stack-card" aria-labelledby={`stack-${layer.id}`} {...({ drawable: "" } as object)}>
      <svg className="stack-fig" aria-hidden />
      <div className="stack-text">
        {layer.era && <p className="stack-era">{layer.era}</p>}
        <h2 id={`stack-${layer.id}`}>{layer.title}</h2>
        <p className="stack-what">{layer.what}</p>
        {i === LAST && <div className="stack-cta-space" />}
        {layer.ideas.length > 0 && (
          <ul className="stack-ideas">
            {layer.ideas.map((idea) => (
              <li key={idea}>{idea}</li>
            ))}
          </ul>
        )}
        <p className="stack-met">
          {layer.met && <b>{layer.met}</b>}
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
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const stageRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const engineRef = useRef<StackEngine | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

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

    const engine = createStackEngine(
      stage,
      (i) => {
        setLayer(i);
        setTouched(true);
      },
      setSettled,
    );
    engineRef.current = engine;

    // keep the real buttons over the space the last card leaves for them
    const space = stage.querySelector<HTMLElement>(".stack-cta-space")!;
    const text = space.parentElement!;
    const observer = new ResizeObserver(() => {
      const cta = ctaRef.current;
      if (!cta) return;
      cta.style.left = `${text.offsetLeft}px`;
      cta.style.top = `${text.offsetTop + space.offsetTop}px`;
      cta.style.width = `${text.offsetWidth}px`;
    });
    observer.observe(stage);
    observer.observe(text);
    return () => {
      observer.disconnect();
      engine.destroy();
      engineRef.current = null;
    };
  }, [mode]);

  // on phones the rail scrolls sideways: keep the current layer in view
  useEffect(() => {
    const rail = railRef.current;
    const b = rail?.querySelector<HTMLElement>("[aria-current]");
    if (rail && b && rail.scrollWidth > rail.clientWidth) {
      rail.scrollTo({ left: b.offsetLeft - rail.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
    }
  }, [layer]);

  const list = mode === "list";
  const showCta = !list && layer === LAST && settled;
  const cards = stackLayers.map((l, i) => <Card key={l.id} layer={l} i={i} />);

  const actions = (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button
        onClick={() => setIntakeOpen(true)}
        className="bg-blue px-5 py-3 font-semibold text-void transition-colors hover:bg-snow"
      >
        tell me your problem →
      </button>
      <button
        onClick={() => setResumeOpen(true)}
        className="border border-edge bg-void px-5 py-3 transition-colors hover:border-snow"
      >
        read résumé
      </button>
    </div>
  );

  return (
    <div className={`flex flex-col ${list ? "min-h-dvh" : "h-dvh overflow-hidden"}`}>
      <header className="flex items-center justify-between gap-4 px-6 py-5 text-xs sm:px-10">
        <Link href="/" className="whitespace-nowrap font-semibold tracking-tight hover:text-blue">
          {site.shortName}
          <span className="text-blue">.</span>chauhan
        </Link>
        <h1 className="hidden text-dim sm:block">
          <span className="text-blue">&gt;</span> from circuit to agent
        </h1>
        <nav aria-label="Site" className="flex items-center gap-5 text-dim">
          <Link href="/" className="hover:text-snow">
            ← home
          </Link>
          <button onClick={() => setResumeOpen(true)} className="text-snow hover:text-blue">
            résumé
          </button>
        </nav>
      </header>

      {list ? (
        <main>
          <div ref={stageRef as Ref<HTMLDivElement>} className="stack-list">
            {cards}
            {actions}
          </div>
        </main>
      ) : (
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
            <div
              ref={ctaRef}
              inert={!showCta}
              className={`absolute z-20 transition-opacity duration-300 ${showCta ? "" : "pointer-events-none opacity-0"}`}
            >
              {actions}
            </div>
            <p
              className={`pointer-events-none absolute left-[6%] z-20 whitespace-nowrap max-md:top-[43%] md:bottom-6 border border-edge bg-void/85 px-4 py-2 text-xs text-dim transition-opacity duration-500 ${touched ? "opacity-0" : ""}`}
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
          </nav>
        </main>
      )}

      <IntakeTerminal open={intakeOpen} onClose={() => setIntakeOpen(false)} />
      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}
