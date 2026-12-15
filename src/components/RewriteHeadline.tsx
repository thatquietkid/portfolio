"use client";

import { useEffect, useState } from "react";

/**
 * The headline acts out the pitch:
 *   1. types the cliché        "I start with the tool."
 *   2. selects "tool." like an editor, deletes it
 *   3. types                   "problem, "
 *   4. decodes "not the tool." in blue out of code glyphs (same set as the background)
 *
 * Screen readers and search engines always get the final sentence.
 * With prefers-reduced-motion the final sentence shows immediately.
 */

const DRAFT = "I start with the tool.";
const KEEP = "I start with the ";
const FIX = "problem, ";
const ACCENT = "not the tool.";
const GLYPHS = "{}<>/*=+#:;";

type Frame = {
  plain: string; // white serif text
  selected: number; // trailing chars of `plain` shown as an editor selection
  accent: string; // blue italic text (may contain scramble glyphs)
  caret: boolean;
};

const FINAL: Frame = { plain: KEEP + FIX, selected: 0, accent: ACCENT, caret: false };
const START: Frame = { plain: "", selected: 0, accent: "", caret: true };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const jitter = (base: number) => base + Math.random() * base * 0.8;
const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

/** `play` holds the animation back until the headline is on screen. */
export function RewriteHeadline({ className = "", play = true }: { className?: string; play?: boolean }) {
  const [frame, setFrame] = useState<Frame>(START);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFrame(FINAL);
      setDone(true);
      return;
    }

    let cancelled = false;
    const show = (f: Partial<Frame>) => {
      if (!cancelled) setFrame((prev) => ({ ...prev, ...f }));
    };

    (async () => {
      await sleep(500);

      // 1. type the cliché
      for (let i = 1; i <= DRAFT.length && !cancelled; i++) {
        show({ plain: DRAFT.slice(0, i) });
        await sleep(jitter(45));
      }
      await sleep(900);

      // 2. select "tool." right to left, then delete it
      const cut = DRAFT.length - KEEP.length;
      for (let n = 1; n <= cut && !cancelled; n++) {
        show({ selected: n });
        await sleep(70);
      }
      await sleep(350);
      show({ plain: KEEP, selected: 0 });
      await sleep(300);

      // 3. type the real starting point
      for (let i = 1; i <= FIX.length && !cancelled; i++) {
        show({ plain: KEEP + FIX.slice(0, i) });
        await sleep(jitter(50));
      }
      await sleep(250);

      // 4. decode the accent out of code glyphs, left to right
      let revealed = 0;
      let tick = 0;
      while (revealed < ACCENT.length && !cancelled) {
        tick++;
        if (tick % 2 === 0) revealed++;
        const settled = ACCENT.slice(0, revealed);
        const noise = ACCENT.slice(revealed)
          .split("")
          .map((c, k) => (c === " " ? " " : k < 4 ? glyph() : ""))
          .join("");
        show({ accent: settled + noise });
        await sleep(38);
      }
      show({ accent: ACCENT });
      await sleep(1200);
      show({ caret: false });
      if (!cancelled) setDone(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [play]);

  const head = frame.plain.slice(0, frame.plain.length - frame.selected);
  const sel = frame.plain.slice(frame.plain.length - frame.selected);

  return (
    <h1 className={className}>
      <span className="sr-only">
        {KEEP + FIX}
        {ACCENT}
      </span>

      {/* Stack: the invisible final sentence reserves the space, so nothing jumps. */}
      <span aria-hidden className="grid">
        <span className="invisible col-start-1 row-start-1">
          {KEEP + FIX}
          <em>{ACCENT}</em>
        </span>
        <span className="col-start-1 row-start-1" data-done={done || undefined}>
          {head}
          {sel && <span className="bg-blue/40 text-snow">{sel}</span>}
          {frame.accent && <em className="text-blue">{frame.accent}</em>}
          {frame.caret && (
            <span className="caret ml-[0.04em] inline-block h-[0.82em] w-[0.06em] translate-y-[0.1em] bg-blue" />
          )}
        </span>
      </span>
    </h1>
  );
}
