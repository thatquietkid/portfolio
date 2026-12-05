"use client";

import { useEffect, useRef, useState } from "react";
import { bookingUrl, site } from "@/content/site";
import { TerminalWindow } from "./TerminalWindow";

/**
 * "Tell me your problem" intake, as a terminal pop-up.
 * Flow: hiring or building → the problem → meeting (pick a time / booking link)
 *       → name → email → review → send.
 * "send" POSTs to /api/intake, which forwards the brief to Nitin's Telegram bot.
 * On failure the visitor gets an email fallback, so no lead is lost.
 */

type Path = "hiring" | "building";
type Meet = "pick" | "link";
type Step = "path" | "problem" | "meet" | "when" | "name" | "email" | "review" | "sending" | "done" | "failed";
type Line = { q: string; a: string };

const tz = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const today = () => new Date().toISOString().slice(0, 10);

export function IntakeTerminal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [step, setStep] = useState<Step>("path");
  const [path, setPath] = useState<Path>("building");
  const [meet, setMeet] = useState<Meet>("pick");
  const [problem, setProblem] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [history, setHistory] = useState<Line[]>([]);
  const [error, setError] = useState("");
  const [sendLog, setSendLog] = useState<string[]>([]);
  const [honeypot, setHoneypot] = useState("");
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // reset each time it opens
  useEffect(() => {
    if (!open) return;
    /* eslint-disable react-hooks/set-state-in-effect */
    setStep("path");
    setHistory([]);
    setProblem("");
    setDate("");
    setTime("");
    setName("");
    setEmail("");
    setError("");
    setSendLog([]);
    setHoneypot("");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  useEffect(() => {
    inputRef.current?.focus();
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [step, history, sendLog]);

  if (!open) return null;

  const push = (q: string, a: string) => setHistory((h) => [...h, { q, a }]);

  const prompts: Record<Step, string> = {
    path: "hiring, or building something?",
    problem: path === "hiring" ? "what role are you hiring for, and what's the team trying to solve?" : "let's discuss the problem. what's broken, or what are we building?",
    meet: "want to book a call?",
    when: "pick a date and time that works for you",
    name: "who am I talking to?",
    email: "and your email?",
    review: "look right? press enter to send",
    sending: "",
    done: "",
    failed: "",
  };

  function choosePath(p: Path) {
    setPath(p);
    push(prompts.path, p);
    setStep("problem");
  }

  function chooseMeet(m: Meet) {
    setMeet(m);
    push(prompts.meet, m === "pick" ? "yes, I'll pick a time here" : "send me your booking link");
    setStep(m === "pick" ? "when" : "name");
  }

  function submitText(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (step === "problem") {
      if (problem.trim().length < 10) return setError("a sentence or two helps me come prepared.");
      push(prompts.problem, problem.trim());
      setStep("meet");
    } else if (step === "when") {
      if (!date || !time) return setError("pick both a date and a time.");
      push(prompts.when, `${date} at ${time} (${tz()})`);
      setStep("name");
    } else if (step === "name") {
      if (!name.trim()) return setError("just a first name is fine.");
      push(prompts.name, name.trim());
      setStep("email");
    } else if (step === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("that email doesn't look right.");
      push(prompts.email, email.trim());
      setStep("review");
    } else if (step === "review") {
      send();
    }
  }

  async function send() {
    setStep("sending");
    setSendLog(["packing your brief…", "→ sending to Nitin on Telegram"]);
    let ok = false;
    let message = "couldn't deliver right now";
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          path,
          problem: problem.trim(),
          meet,
          date: meet === "pick" ? date : undefined,
          time: meet === "pick" ? time : undefined,
          timezone: tz(),
          name: name.trim(),
          email: email.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      ok = res.ok && Boolean(data.ok);
      if (!ok && data.error) message = data.error;
    } catch {
      message = "network error";
    }
    if (ok) {
      setSendLog((s) => [...s, "✓ delivered to Nitin"]);
      await new Promise((r) => setTimeout(r, 400));
      setStep("done");
    } else {
      setSendLog((s) => [...s, `✕ ${message}`]);
      setStep("failed");
    }
  }

  const isText = step === "problem" || step === "name" || step === "email";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-void/70 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Tell me your problem"
    >
      <TerminalWindow
        title="nitin@portfolio: ~/intake"
        onClose={onClose}
        bodyRef={bodyRef}
        className="intake-pop h-[min(560px,85dvh)] w-full max-w-2xl"
      >
        <p className="text-dim">
          <span className="text-blue">❯</span> ./intake
        </p>
        <p className="mt-1 text-dim">hi, I&apos;m Nitin. a few quick questions so I come to the call prepared.</p>

        <ul className="mt-4 space-y-3">
          {history.map((h, i) => (
            <li key={i}>
              <p className="text-dim">
                <span className="text-blue">?</span> {h.q}
              </p>
              <p className="pl-4 text-snow">{h.a}</p>
            </li>
          ))}
        </ul>

        {step !== "sending" && step !== "done" && step !== "failed" && (
          <div className="mt-3">
            <p className="text-snow">
              <span className="text-blue">?</span> {prompts[step]}
            </p>

            {step === "path" && (
              <Choices
                options={[
                  { key: "1", label: "building something", onPick: () => choosePath("building") },
                  { key: "2", label: "hiring", onPick: () => choosePath("hiring") },
                ]}
              />
            )}

            {step === "meet" && (
              <Choices
                options={[
                  { key: "1", label: "yes, I'll pick a time here", onPick: () => chooseMeet("pick") },
                  { key: "2", label: "send me your booking link", onPick: () => chooseMeet("link") },
                ]}
              />
            )}

            {(isText || step === "when" || step === "review") && (
              <form onSubmit={submitText} noValidate className="mt-2 pl-4">
                {step === "problem" && (
                  <textarea
                    ref={inputRef as React.Ref<HTMLTextAreaElement>}
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        e.currentTarget.form?.requestSubmit();
                      }
                    }}
                    rows={3}
                    placeholder="e.g. our support team spends hours tagging tickets by hand…"
                    className="w-full resize-none border-l-2 border-blue bg-transparent pl-3 text-snow outline-none placeholder:text-dim/50"
                  />
                )}
                {step === "when" && (
                  <div className="flex flex-wrap items-center gap-3">
                    <input
                      type="date"
                      min={today()}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      ref={inputRef as React.Ref<HTMLInputElement>}
                      className="border border-edge bg-transparent px-2 py-1 text-snow [color-scheme:dark]"
                    />
                    <input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="border border-edge bg-transparent px-2 py-1 text-snow [color-scheme:dark]"
                    />
                    <span className="text-xs text-dim">{tz()}</span>
                    <button type="submit" className="text-blue hover:text-snow">
                      ↵ next
                    </button>
                  </div>
                )}
                {(step === "name" || step === "email") && (
                  <div className="flex items-center gap-2">
                    <span className="text-blue">❯</span>
                    <input
                      ref={inputRef as React.Ref<HTMLInputElement>}
                      type={step === "email" ? "email" : "text"}
                      value={step === "email" ? email : name}
                      onChange={(e) => (step === "email" ? setEmail(e.target.value) : setName(e.target.value))}
                      autoComplete={step === "email" ? "email" : "name"}
                      className="flex-1 bg-transparent text-snow outline-none"
                    />
                  </div>
                )}
                {step === "review" && (
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  />
                )}
                {step === "review" && (
                  <button
                    ref={inputRef as unknown as React.Ref<HTMLButtonElement>}
                    type="submit"
                    className="mt-1 bg-blue px-4 py-2 font-semibold text-void hover:bg-snow"
                  >
                    ↵ send to Nitin
                  </button>
                )}
                {isText && step !== "problem" && <p className="mt-1 text-xs text-dim/70">↵ enter to continue</p>}
                {step === "problem" && <p className="mt-1 text-xs text-dim/70">↵ enter to continue · shift+enter for a new line</p>}
              </form>
            )}
            {error && <p className="mt-2 pl-4 text-xs text-[#ff6b6b]">✕ {error}</p>}
          </div>
        )}

        {(step === "sending" || step === "done" || step === "failed") && (
          <ul className="mt-4 space-y-1">
            {sendLog.map((l) => (
              <li
                key={l}
                className={l.startsWith("✓") ? "text-blue" : l.startsWith("✕") ? "text-[#ff6b6b]" : "text-dim"}
              >
                {l}
              </li>
            ))}
          </ul>
        )}

        {step === "failed" && (
          <div className="mt-4 space-y-3 border-t border-edge pt-4">
            <p className="text-snow">that didn&apos;t go through, sorry. two options:</p>
            <div className="flex flex-wrap gap-3">
              <button onClick={send} className="bg-blue px-4 py-2 font-semibold text-void hover:bg-snow">
                ↻ try again
              </button>
              <a
                href={`mailto:${site.email}?subject=${encodeURIComponent(`Problem brief from ${name}`)}&body=${encodeURIComponent(
                  `${problem}

${meet === "pick" ? `Proposed time: ${date} ${time} (${tz()})` : "Please send your booking link."}

${name} · ${email}`,
                )}`}
                className="border border-edge px-4 py-2 hover:border-snow"
              >
                email it instead
              </a>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="mt-4 space-y-3 border-t border-edge pt-4">
            <p className="text-snow">
              thanks{name ? `, ${name.split(" ")[0]}` : ""}. I&apos;ve got your brief and I&apos;ll read it properly.
            </p>
            {meet === "pick" ? (
              <p className="text-dim">
                I&apos;ll confirm {date} at {time} and send a Google Calendar invite to{" "}
                <span className="text-snow">{email}</span>.
              </p>
            ) : (
              <p className="text-dim">
                grab any slot that suits you:{" "}
                <a href={bookingUrl} className="text-blue underline-offset-4 hover:underline">
                  open my booking page ↗
                </a>
              </p>
            )}
            {path === "hiring" && (
              <p className="text-dim">
                meanwhile:{" "}
                <a href={site.resumeUrl} download className="text-blue hover:underline">
                  résumé ↓
                </a>{" "}
                ·{" "}
                <a href={site.linkedin} target="_blank" rel="noreferrer" className="text-blue hover:underline">
                  linkedin ↗
                </a>
              </p>
            )}
            <button onClick={onClose} className="text-xs text-dim hover:text-snow">
              [ close ]
            </button>
          </div>
        )}
      </TerminalWindow>
    </div>
  );
}

function Choices({ options }: { options: { key: string; label: string; onPick: () => void }[] }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const hit = options.find((o) => o.key === e.key);
      if (hit) {
        e.preventDefault(); // keep the digit out of the next input
        hit.onPick();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options]);

  return (
    <div className="mt-2 flex flex-col gap-1 pl-4">
      {options.map((o, i) => (
        <button
          key={o.key}
          autoFocus={i === 0}
          onClick={o.onPick}
          className="w-fit text-left text-dim hover:text-snow focus:text-snow focus:outline-none"
        >
          <span className="text-blue">[{o.key}]</span> {o.label}
        </button>
      ))}
    </div>
  );
}
