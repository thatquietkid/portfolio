"use client";

import { useEffect, useRef, useState } from "react";
import type { Offer } from "@/content/site";
import { TerminalWindow } from "./TerminalWindow";
import { answer } from "@/lib/answer";

/**
 * Inline case study: prints the four-step story, then lets visitors ask questions.
 * Answers come from curated Q&A in content/site.ts, picked by lib/answer.ts
 * (scored keyword match → general case-study intents → fallback).
 */
type Entry = { kind: "cmd" | "out" | "ans" | "sys"; text: string; label?: string };

const STEPS: { key: keyof Offer["case"]; label: string }[] = [
  { key: "listened", label: "listened" },
  { key: "brokeDown", label: "broke it down" },
  { key: "built", label: "built" },
  { key: "proved", label: "proved" },
];

export function CaseTerminal({
  offer,
  onClose,
  onContact,
}: {
  offer: Offer;
  onClose: () => void;
  onContact: () => void;
}) {
  const [log, setLog] = useState<Entry[]>([]);
  const [typing, setTyping] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(true);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // print the story line by line
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLog([{ kind: "cmd", text: `cat ~/work/${offer.id}.md` }]);
      for (const s of STEPS) {
        await new Promise((r) => setTimeout(r, 220));
        if (cancelled) return;
        setLog((l) => [...l, { kind: "out", label: s.label, text: offer.case[s.key] }]);
      }
      await new Promise((r) => setTimeout(r, 200));
      if (cancelled) return;
      setLog((l) => [...l, { kind: "sys", text: "ask me anything about it ↓  (try: help)" }]);
      setBusy(false);
      inputRef.current?.focus();
    })();
    return () => {
      cancelled = true;
    };
  }, [offer]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [log, typing]);

  async function typeAnswer(text: string) {
    setBusy(true);
    for (let i = 3; i < text.length + 3; i += 3) {
      setTyping(text.slice(0, i));
      await new Promise((r) => setTimeout(r, 12));
    }
    setTyping(null);
    setLog((l) => [...l, { kind: "ans", text }]);
    setBusy(false);
    inputRef.current?.focus();
  }

  function ask(raw: string) {
    const q = raw.trim();
    if (!q || busy) return;
    setInput("");
    setLog((l) => [...l, { kind: "cmd", text: q }]);
    const lower = q.toLowerCase();

    if (lower === "exit" || lower === "quit") return onClose();
    if (lower === "clear") return setLog([]);
    if (lower === "help") {
      return typeAnswer(
        `suggested: ${offer.qa.map((x) => `"${x.q}"`).join(" · ")}  |  commands: repo · contact · clear · exit`,
      );
    }
    if (lower === "repo") return openRepo();
    if (lower === "contact") return openContact();

    const reply = answer(q, offer);
    if (reply.kind === "repo") return openRepo();
    if (reply.kind === "contact") return openContact();
    typeAnswer(reply.text);
  }

  function openRepo() {
    if (offer.repo) window.open(offer.repo, "_blank", "noopener");
    typeAnswer(offer.repo ? `opening ${offer.repo}` : "no public repo for this one: it was work at a company. the résumé has the details.");
  }

  function openContact() {
    typeAnswer("opening the intake. it goes straight to Nitin on Telegram.");
    setTimeout(onContact, 700);
  }

  return (
    <TerminalWindow
      title={`~/work/${offer.id}`}
      onClose={onClose}
      bodyRef={bodyRef}
      className="h-full"
    >
      <ul className="space-y-2">
        {log.map((e, i) => (
          <li key={i}>
            {e.kind === "cmd" && (
              <p>
                <span className="text-blue">❯</span> <span className="text-snow">{e.text}</span>
              </p>
            )}
            {e.kind === "out" && (
              <p className="grid grid-cols-[7.5rem_1fr] gap-2">
                <span className="text-blue">{e.label}</span>
                <span className="text-snow/85">{e.text}</span>
              </p>
            )}
            {e.kind === "ans" && <p className="text-snow/85">{e.text}</p>}
            {e.kind === "sys" && <p className="text-dim">{e.text}</p>}
          </li>
        ))}
        {typing !== null && <li className="text-snow/85">{typing}▍</li>}
      </ul>

      {!busy && (
        <div className="mt-4 flex flex-wrap gap-2">
          {offer.qa.map((x) => (
            <button
              key={x.q}
              onClick={() => ask(x.q)}
              className="border border-edge px-2 py-1 text-xs text-dim hover:border-blue hover:text-snow"
            >
              {x.q}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="mt-4 flex items-center gap-2 border-t border-edge pt-3"
      >
        <span className="text-blue">ask ❯</span>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
          placeholder={busy ? "" : "type a question…"}
          aria-label={`Ask about ${offer.name}`}
          className="flex-1 bg-transparent text-snow outline-none placeholder:text-dim/60"
        />
      </form>
    </TerminalWindow>
  );
}
