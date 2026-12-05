// ─────────────────────────────────────────────────────────────
//  Everything about you lives here. Edit text, not layout code.
// ─────────────────────────────────────────────────────────────

export const site = {
  name: "Nitin Chauhan",
  shortName: "nitin",
  role: "AI engineer · forward-deployed · agentic & voice AI",
  rolePrefix: "AI engineer · forward-deployed ·",
  // Cycles at the end of the top line, in this order.
  skills: [
    "agentic & voice AI",
    "backend & AI",
    "LangGraph",
    "Python",
    "Golang",
    "Java Spring Boot",
    "RAG & evals",
    "computer vision",
    "Rust",
  ],
  headline: "I start with the problem, not the tool.",
  subline:
    "I listen, break problems down to first principles, build the fix, and measure the change.",

  resumeUrl: "/nitin-chauhan-resume.pdf",
  email: "nitinch131@gmail.com",
  github: "https://github.com/thatquietkid",
  linkedin: "https://linkedin.com/in/nitin-chauhan910",
  huggingface: "https://huggingface.co/dumbtintin",
};

// What I bring to the table: one line each, proved by a number.
// `big` is drawn into the background when the row is hovered.
// `case` and `qa` feed the inline terminal (MOCKUP: answers are canned;
// the real version would answer from each repo's README).
export type Offer = {
  id: string;
  what: string;
  proof: string;
  big: string;
  name: string;
  tag: string;
  repo?: string;
  receipt: { label: string; href: string };
  case: { listened: string; brokeDown: string; built: string; proved: string };
  qa: { q: string; a: string; keys: string[] }[];
};

const GH = "https://github.com/thatquietkid";

export const offer: Offer[] = [
  {
    id: "motor-insurance",
    what: "Turn slow manual review into automation people trust",
    proof: "fraud caught 54.8% → 91.8%",
    big: "91.8%",
    name: "Motor insurance AI",
    tag: "challenge winner",
    repo: `${GH}/Car-Self-Inspection-AI`,
    receipt: { label: "eval scorecard", href: `${GH}/Car-Self-Inspection-AI/blob/HEAD/evaluation/results/DAY6_SCORECARD.md` },
    case: {
      listened: "3,600 cases: 9 min per review, 7.4 h median wait vs a 60-min target, 54.8% of fraud caught.",
      brokeDown: "Not every case needs a person. AI checks; a rules engine decides; humans judge only hard cases.",
      built: "Guided 12-shot phone capture, OCR identity checks, fraud forensics, SOP rules engine, reviewer console.",
      proved: "Accuracy 71.7% → 97.1%, fraud caught 54.8% → 91.8%, 75% of cases need no reviewer.",
    },
    qa: [
      { q: "how does fraud detection work?", keys: ["fraud", "detect", "forensic"], a: "Forensics flag old videos, screen replays and wrong vehicles; OCR checks plate and chassis. Models only report observations. A deterministic rules engine makes the call." },
      { q: "what's the stack?", keys: ["stack", "tech", "built with", "model"], a: "Python + FastAPI backend, React front end, YOLO11m for damage, OCR for identity, Gemini as an optional vision provider." },
      { q: "why not let the model decide?", keys: ["why", "decide", "model decide", "rules"], a: "Insurance decisions need to be explainable and consistent. Models notice; rules decide in a fixed SOP order, with human sign-off on hard cases." },
    ],
  },
  {
    id: "island",
    what: "Build agents that act on real systems, safely and privately",
    proof: "0 screen pixels sent to the cloud",
    big: "0px",
    name: "Island",
    tag: "voice desktop agent",
    repo: `${GH}/bunny`,
    receipt: { label: "repo", href: `${GH}/bunny` },
    case: {
      listened: "Voice assistants either can't act on your PC, or they send your screen to the cloud.",
      brokeDown: "Most commands don't need an LLM. Rules first, on-device classifier next, bounded planner last.",
      built: "Ctrl+Space voice agent in Rust + Tauri: apps, typing, Excel via COM, browser reading, local OCR, PII masking.",
      proved: "0 screen pixels leave the PC · 392 automated tests · 27.9k lines · signed installer shipped to testers.",
    },
    qa: [
      { q: "how does it stay private?", keys: ["privacy", "private", "pixel", "mask", "data"], a: "OCR runs on-device, so pixels never leave the PC. Emails, phone numbers, card numbers and names are masked before any LLM call." },
      { q: "what can it actually do?", keys: ["do", "can", "feature", "command"], a: "Open/close apps, type into any window, write Excel cells and read them back, read and click web pages, set timers, take notes, summarise your clipboard." },
      { q: "how is it safe?", keys: ["safe", "risk", "approval", "undo"], a: "No arbitrary shell. Destructive actions wait for approval; everyday ones get a 5-second undo." },
    ],
  },
  {
    id: "styleforge",
    what: "Make slow AI fast enough to feel live",
    proof: "120s+ → <20s inference",
    big: "<20s",
    name: "StyleForge",
    tag: "generative fashion",
    repo: `${GH}/styleforge_backend`,
    receipt: { label: "repo", href: `${GH}/styleforge_backend` },
    case: {
      listened: "At 2+ minutes per image, virtual try-on felt like waiting for a render.",
      brokeDown: "Treat every pipeline stage as a cost that has to justify itself.",
      built: "Try-on, “imagine” mode, style critique, fabric simulator: SDXL for generation, SAM2 for segmentation.",
      proved: "Inference 120s+ → under 20s (~6× faster).",
    },
    qa: [
      { q: "what's the pipeline?", keys: ["pipeline", "stack", "sdxl", "sam"], a: "SAM2 segments the garment and person; Stable Diffusion XL generates; edits land only where the mask says." },
      { q: "what features does it have?", keys: ["feature", "do", "try"], a: "Virtual try-on, an “imagine” mode, AI style critique and a fabric simulator." },
    ],
  },
  {
    id: "spartified",
    what: "Fix production systems at the root cause",
    proof: "−40% failed syncs · −50% MTTR",
    big: "-40%",
    name: "Spartified",
    tag: "backend",
    receipt: { label: "résumé", href: "/nitin-chauhan-resume.pdf" },
    case: {
      listened: "Billing systems drifted out of sync, invoices duplicated, incidents took too long to trace.",
      brokeDown: "Duplicates aren't a data problem, they're a concurrency problem. Find the race, not the symptom.",
      built: "3 Spring Boot microservices with backoff retries, idempotent jobs, an async audit logger per request.",
      proved: "−40% failed syncs · −50% time to resolve incidents · −30% database I/O latency.",
    },
    qa: [
      { q: "how did you fix the duplicates?", keys: ["duplicate", "invoice", "race"], a: "Traced them to a race condition; fixed it with per-line-item UUIDs and idempotent job scheduling." },
      { q: "how did MTTR halve?", keys: ["mttr", "incident", "resolve", "debug"], a: "An async audit logger traces every request end to end, so incidents are found by reading, not guessing." },
    ],
  },
];

export const credibility = [
  "★ winner · Masters’ Union Applied AI Challenge",
  "problem set by InsuranceDekho",
];

// MOCKUP: replace with your Google Calendar appointment-schedule link.
export const bookingUrl = "#booking-link-todo";

export const approach = [
  {
    step: "01",
    title: "Listen",
    body: "Find the real problem behind the request. What's asked for and what's needed are often different things.",
  },
  {
    step: "02",
    title: "Break it down",
    body: "Strip it to first principles. What actually has to be true for this to work? Then question everything else.",
  },
  {
    step: "03",
    title: "Build",
    body: "Ship the simplest thing that solves the real problem, using whichever tools fit it best.",
  },
  {
    step: "04",
    title: "Prove",
    body: "Measure before and after. If the number didn't move, it isn't done.",
  },
];

export type Role = {
  title: string;
  org: string;
  dates: string;
  wins: { value: string; text: string }[];
};

export const experience: Role[] = [
  {
    title: "Backend Developer Intern",
    org: "Spartified · Noida",
    dates: "Oct 2025 – Apr 2026",
    wins: [
      { value: "−40%", text: "failed syncs between two billing systems, via Spring Boot microservices with backoff retries" },
      { value: "−50%", text: "time to resolve production issues, with an async audit logger tracing every request" },
      { value: "−30%", text: "database I/O latency, by reworking high-volume batch pipelines and query paths" },
      { value: "0", text: "duplicate invoices after tracing a race condition and making jobs idempotent" },
    ],
  },
  {
    title: "Research Intern",
    org: "CyPSi Labs, University of Delhi · SamarthX e-Governance",
    dates: "Mar 2025 – Aug 2025",
    wins: [
      { value: "1,000+", text: "users served by 15+ Go REST APIs across 5+ university systems, at under 150 ms" },
      { value: "−40%", text: "deployment time after containerising 6+ services on GCP, at 99.9% availability" },
    ],
  },
];

export const education = [
  { degree: "PGP, Applied AI & Agentic Systems", school: "Masters’ Union, Gurugram", dates: "2026 – 2027" },
  { degree: "M.Sc. Informatics", school: "IIC, University of Delhi South Campus", dates: "2024 – 2026" },
  { degree: "B.Sc. (Hons.) Electronics Science", school: "Rajdhani College, University of Delhi", dates: "2021 – 2024" },
];

export const toolkit = [
  { group: "Languages", items: ["Python", "TypeScript", "Rust", "Go", "Java", "SQL"] },
  {
    group: "AI / ML",
    items: ["Computer vision (YOLO, OCR)", "Stable Diffusion XL", "SAM2", "Voice AI"],
  },
  {
    group: "LLM systems",
    items: ["Agents & tool calling", "RAG", "Hybrid search", "Re-ranking", "LLM evaluation"],
  },
  {
    group: "Backend & cloud",
    items: ["FastAPI", "Spring Boot", "React", "Tauri", "PostgreSQL", "Docker", "Kubernetes", "GCP"],
  },
];
