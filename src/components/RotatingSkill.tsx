"use client";

import { useEffect, useState } from "react";

/**
 * Cycles through skills at the end of the top terminal line:
 * deletes the current one, types the next, holds, repeats.
 * Waits for the headline animation to finish before starting, so
 * only one thing types at a time. Screen readers get the full list.
 */
export function RotatingSkill({
  skills,
  startDelay = 6000,
  hold = 1800,
  play = true,
}: {
  skills: string[];
  startDelay?: number;
  hold?: number;
  play?: boolean;
}) {
  const [text, setText] = useState(skills[0]);

  useEffect(() => {
    if (!play) return;
    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    (async () => {
      await sleep(startDelay);
      let i = 0;
      while (!cancelled) {
        const next = skills[(i + 1) % skills.length];
        if (reduced) {
          setText(next); // plain swap, no typing motion
        } else {
          const current = skills[i % skills.length];
          for (let n = current.length - 1; n >= 0 && !cancelled; n--) {
            setText(current.slice(0, n));
            await sleep(28);
          }
          await sleep(180);
          for (let n = 1; n <= next.length && !cancelled; n++) {
            setText(next.slice(0, n));
            await sleep(55 + Math.random() * 40);
          }
        }
        i++;
        await sleep(reduced ? hold + 700 : hold);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [skills, startDelay, hold, play]);

  return (
    <>
      <span className="sr-only">{skills.join(", ")}</span>
      <span aria-hidden className="text-snow">
        {text}
      </span>
    </>
  );
}
