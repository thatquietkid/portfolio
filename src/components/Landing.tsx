"use client";

import Link from "next/link";
import { useState } from "react";
import { credibility, offer, site, type Offer } from "@/content/site";
import { CaseTerminal } from "./CaseTerminal";
import { CodeField } from "./CodeField";
import { IntakeTerminal } from "./IntakeTerminal";
import { RewriteHeadline } from "./RewriteHeadline";
import { ResumeViewer } from "./ResumeViewer";
import { RotatingSkill } from "./RotatingSkill";

const links = [
  { label: "github", href: site.github },
  { label: "linkedin", href: site.linkedin },
  { label: "huggingface", href: site.huggingface },
];

type LandingProps = {
  /** False while the homepage waits, unseen, behind the /stack zoom. */
  visible?: boolean;
  /** Turns true when the homepage is first reached; starts the headline. */
  arrived?: boolean;
  /** On /stack the homepage is already loaded, so its links zoom instead of navigating. */
  onStack?: () => void;
};

export function Landing({ visible = true, arrived = true, onStack }: LandingProps) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState<Offer | null>(null);
  const [intakeOpen, setIntakeOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const spotlight = Boolean(hovered && !active);
  const toStack = onStack
    ? (e: React.MouseEvent) => {
        e.preventDefault();
        onStack();
      }
    : undefined;

  return (
    <>
      <CodeField highlight={spotlight ? hovered : null} paused={!visible} />
      {/* scrim keeps text readable over the moving field */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-500 ${spotlight ? "opacity-20" : ""} bg-[radial-gradient(ellipse_70%_70%_at_25%_50%,rgb(5_5_5/0.9)_0%,rgb(5_5_5/0.55)_55%,rgb(5_5_5/0.05)_100%)]`}
      />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl flex-col px-6 sm:px-10 lg:h-dvh lg:overflow-hidden">
        {/* top bar */}
        <header className="flex items-center justify-between py-6 text-xs">
          <span className="font-semibold tracking-tight">
            {site.shortName}
            <span className="text-blue">.</span>chauhan
          </span>
          <nav aria-label="Profiles" className="flex items-center gap-5 text-dim">
            {links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noreferrer" className="hidden hover:text-snow sm:inline">
                {l.label}
              </a>
            ))}
            <Link href="/stack" onClick={toStack} className="hover:text-snow">
              the stack
            </Link>
            <button onClick={() => setResumeOpen(true)} className="text-snow hover:text-blue">
              résumé
            </button>
          </nav>
        </header>

        {/* hero */}
        <main className="grid flex-1 items-center gap-12 py-8 lg:py-3 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <section className={`transition-opacity duration-500 ${spotlight ? "lg:opacity-[0.04]" : ""}`}>
            <p className="text-xs text-dim sm:text-sm">
              <span className="text-blue">&gt;</span> {site.rolePrefix}{" "}
              <RotatingSkill skills={site.skills} play={arrived} />
              <span className="caret ml-1 inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em] bg-blue" />
            </p>
            <RewriteHeadline play={arrived} className="mt-6 font-display text-6xl leading-display tracking-display sm:text-7xl xl:text-8xl" />
            <p className="mt-6 max-w-lg text-sm leading-relaxed text-dim sm:text-base">{site.subline}</p>
            <div className="mt-9 flex flex-wrap items-center gap-3 text-sm">
              <button
                onClick={() => setIntakeOpen(true)}
                className="bg-blue px-5 py-3 font-semibold text-void transition-colors hover:bg-snow"
              >
                tell me your problem →
              </button>
              <button
                onClick={() => setResumeOpen(true)}
                className="border border-edge px-5 py-3 transition-colors hover:border-snow"
              >
                read résumé
              </button>
            </div>
            <p className="mt-6 text-xs text-dim">
              <Link href="/stack" onClick={toStack} data-stack-door className="hover:text-snow">
                from circuit to agent: how I learnt computing <span className="text-blue">→</span>
              </Link>
            </p>
            {/* credibility */}
            <p className="mt-2 text-xs text-dim">
              <span className="text-blue">{credibility[0].slice(0, 1)}</span>
              {credibility[0].slice(1)}
            </p>
          </section>

          <section
            aria-labelledby="offer"
            className={`-mx-4 p-4 transition-colors duration-500 sm:-mx-6 sm:p-6 lg:h-[30rem] ${
              "bg-void/70 backdrop-blur-[2px]"
            }`}
          >
            {active ? (
              <CaseTerminal
                key={active.id}
                offer={active}
                onClose={() => setActive(null)}
                onContact={() => setIntakeOpen(true)}
              />
            ) : (
              <>
                <h2 id="offer" className="text-xs uppercase tracking-[0.2em] text-dim">
                  <span className="text-blue">{"//"}</span> what I bring to the table
                  <span className="ml-3 normal-case tracking-normal text-dim/60">click a row to explore</span>
                </h2>
                <ol className="mt-5 border-t border-edge">
                  {offer.map((o, i) => (
                    <li
                      key={o.id}
                      onMouseEnter={() => setHovered(o.big)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setActive(o)}
                      className="group grid cursor-pointer grid-cols-[2.25rem_1fr_auto] gap-x-2 border-b border-edge py-4 transition-colors hover:bg-blue/[0.06]"
                    >
                      <span className="text-xs text-blue">{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="text-sm leading-snug text-snow">{o.what}</p>
                        <p className="mt-1.5 text-xs text-dim">
                          <span className="font-semibold text-blue">{o.proof}</span>
                          <span className="mx-2 text-edge">|</span>
                          {o.repo ? (
                            <a
                              href={o.repo}
                              target="_blank"
                              rel="noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="text-snow/80 underline decoration-edge underline-offset-4 hover:text-blue hover:decoration-blue"
                              title="Open the GitHub repo"
                            >
                              {o.name}
                              <span className="ml-0.5 opacity-0 transition-opacity group-hover:opacity-100">↗</span>
                            </a>
                          ) : (
                            <span className="text-snow/80">{o.name}</span>
                          )}
                          <span> · {o.tag}</span>
                        </p>
                      </div>
                      <div className="flex flex-col items-end justify-between gap-2 text-[11px]">
                        <a
                          href={o.receipt.href}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="whitespace-nowrap text-dim hover:text-blue"
                          title={`Evidence: ${o.receipt.label}`}
                        >
                          ✓ verified ↗
                        </a>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActive(o);
                          }}
                          onFocus={() => setHovered(o.big)}
                          onBlur={() => setHovered(null)}
                          className="whitespace-nowrap text-dim opacity-60 group-hover:text-snow group-hover:opacity-100"
                          aria-label={`Explore ${o.name}`}
                        >
                          ▸ explore
                        </button>
                      </div>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        </main>

        {/* bottom bar */}
        <footer className="flex flex-wrap items-center justify-between gap-3 py-6 text-xs text-dim">
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-blue" aria-hidden />
            open to AI engineering roles &amp; freelance work
          </span>
          <a href={`mailto:${site.email}`} className="hover:text-snow">
            {site.email}
          </a>
        </footer>
      </div>

      <IntakeTerminal open={intakeOpen} onClose={() => setIntakeOpen(false)} />
      <ResumeViewer open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </>
  );
}
