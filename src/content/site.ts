// ─────────────────────────────────────────────────────────────
//  Everything about you lives here. Edit text, not layout code.
// ─────────────────────────────────────────────────────────────

/** Visitors start on the tour; it zooms out onto the homepage. */
export const paths = { stack: "/", home: "/home" };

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
      {
        q: "how does fraud detection work?",
        keys: ["fraud", "fraudulent", "detect", "detection", "forensic", "forensics", "fake", "screen replay", "old video", "wrong vehicle", "cheat"],
        a: "fraud forensics flag the classic tricks: an old video, a screen being filmed instead of the car, or the wrong vehicle. OCR reads the plate and chassis number to confirm identity. the models only report what they observe; the rules engine decides. fraud caught went from 54.8% to 91.8%.",
      },
      {
        q: "why not let the model decide?",
        keys: ["let the model", "model decide", "why not", "ai decide", "rules engine", "rule engine", "deterministic", "sop", "explainable", "trust"],
        a: "insurance decisions have to be consistent and explainable. a model is great at noticing a dent or a screen replay, and bad at being accountable. so models only observe, a deterministic rules engine applies the SOP in a fixed order, and people sign off on the hard cases. that's how 75% of cases need no reviewer while 0 genuine customers get flagged.",
      },
      {
        q: "what's the stack?",
        keys: ["stack", "tech", "technology", "technologies", "built with", "language", "languages", "framework", "frameworks", "yolo", "library", "libraries", "tools", "model", "models", "ai models"],
        a: "Python + FastAPI for the backend, React for the phone-first web app, YOLO11m for damage detection, OCR for identity checks, and Gemini as an optional vision provider. the decisions themselves come from a plain rules engine, not a model.",
      },
      {
        q: "how does the customer use it?",
        keys: ["customer", "user", "phone", "capture", "camera", "flow", "experience", "guided", "shots"],
        a: "the customer is guided through the SOP's 12 shots on their phone in one recording: close-up, full view, next angle. reviewers then get a console that jumps the video to the exact moment of each finding.",
      },
      {
        q: "what was your team and context?",
        keys: ["team", "role", "competition", "challenge", "win", "won", "winner", "insurancedekho", "masters union", "hackathon", "award"],
        a: "a team of four, solving a problem set by InsuranceDekho in the Masters’ Union Applied AI Challenge, which we won. we started by analysing 3,600 real inspection cases before building anything.",
      },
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
      {
        q: "how does it stay private?",
        keys: ["privacy", "private", "pixel", "pixels", "mask", "masking", "leak", "personal data", "pii", "secure", "security", "cloud"],
        a: "screen text is read with Windows OCR on the PC, so pixels never leave the machine. before anything reaches an LLM, emails, phone numbers, card numbers, names, addresses and tokens are masked. API keys live in Windows Credential Manager and never reach the UI.",
      },
      {
        q: "what can it actually do?",
        keys: ["what can", "actually do", "capable", "capabilities", "features", "feature", "commands", "command", "excel", "apps", "use cases", "examples"],
        a: "hold Ctrl+Space and speak: open or close any installed app, type into the focused window, write Excel cells through COM and read them back, read and click web pages, set timers in the Clock app, take notes, read your screen or summarise your clipboard.",
      },
      {
        q: "how does routing work?",
        keys: ["routing", "route", "router", "tier", "tiers", "classifier", "planner", "offline", "online", "internet", "llm", "how does it decide"],
        a: "three tiers. a rules engine handles exact commands, an on-device classifier handles fuzzier ones, and only what's left goes to a bounded LLM planner. routine tasks run fully offline.",
      },
      {
        q: "how is it safe?",
        keys: ["safe", "safety", "risk", "risky", "approval", "approve", "undo", "shell", "dangerous", "destructive", "guardrails"],
        a: "no arbitrary shell or path execution: apps open only from the Start Menu index or an allowlist. destructive actions wait up to 30 seconds for your approval, and everyday ones like typing or Excel writes get a 5-second undo.",
      },
      {
        q: "what's the stack?",
        keys: ["stack", "tech", "technology", "built with", "language", "languages", "rust", "tauri", "framework", "react", "speech"],
        a: "Rust across 5 crates on Tauri v2, a React + TypeScript UI, Gnani for speech-to-text, a Groq-hosted LLM for planning, and Windows OCR on-device. 27.9k lines, 392 automated tests, shipped as a signed Windows installer.",
      },
    ],
  },
  {
    id: "styleforge",
    what: "Make slow AI fast enough to feel live",
    proof: "120s+ → <20s inference",
    big: "<20s",
    name: "StyleForge",
    tag: "generative fashion",
    repo: `${GH}/styleforge`,
    receipt: { label: "repo", href: `${GH}/styleforge` },
    case: {
      listened: "At 2+ minutes per image, virtual try-on felt like waiting for a render.",
      brokeDown: "Treat every pipeline stage as a cost that has to justify itself.",
      built: "Try-on, “imagine” mode, style critique, fabric simulator: SDXL for generation, SAM2 for segmentation.",
      proved: "Inference 120s+ → under 20s (~6× faster).",
    },
    qa: [
      {
        q: "what's the pipeline?",
        keys: ["pipeline", "stack", "tech", "built with", "language", "languages", "sdxl", "sam", "sam2", "stable diffusion", "segmentation", "segment", "model", "models", "how does it work"],
        a: "SAM2 segments the person and the garment, and Stable Diffusion XL generates the new image, so edits land on the garment and nowhere else.",
      },
      {
        q: "what features does it have?",
        keys: ["features", "feature", "what can", "try on", "try-on", "virtual", "critique", "fabric", "imagine", "use cases"],
        a: "virtual try-on, an “imagine” mode for new looks, AI style critique, and a fabric simulator.",
      },
      {
        q: "how much faster did it get?",
        keys: ["faster", "speed", "slow", "latency", "inference", "performance", "optimize", "optimise", "optimization", "time", "seconds"],
        a: "inference went from 120+ seconds per image to under 20, roughly 6× faster. that's the difference between waiting for a render and actually trying something on. Nitin can walk you through the optimisation in detail: type `contact`.",
      },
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
      {
        q: "how did you fix the duplicate invoices?",
        keys: ["duplicate", "duplicates", "invoice", "invoices", "race", "race condition", "idempotent", "idempotency", "concurrency"],
        a: "traced the duplicates to a race condition, not bad data, and fixed it with per-line-item UUIDs and idempotent job scheduling.",
      },
      {
        q: "how did you cut failed syncs?",
        keys: ["sync", "syncs", "failed syncs", "retry", "retries", "backoff", "billing", "microservices", "integration"],
        a: "built 3 Spring Boot microservices with exponential-backoff retries between the two billing systems. failed syncs dropped 40%.",
      },
      {
        q: "how did MTTR halve?",
        keys: ["mttr", "incident", "incidents", "resolve", "resolution", "debug", "debugging", "logging", "logger", "audit", "tracing", "outage"],
        a: "an async audit logger traces each request end to end, so incidents get found by reading the trail instead of guessing. time to resolve production issues fell 50%.",
      },
      {
        q: "how did you speed up the database?",
        keys: ["database", "db", "query", "queries", "batch", "io", "i/o", "sql", "postgres", "slow queries"],
        a: "reworked the high-volume batch pipelines and query paths, cutting database I/O latency by 30%.",
      },
      {
        q: "what's the stack?",
        keys: ["stack", "tech", "technology", "built with", "language", "languages", "java", "spring", "spring boot", "framework"],
        a: "Java and Spring Boot microservices around two billing systems, with exponential-backoff retries, idempotent job scheduling and an async audit logger.",
      },
    ],
  },
];

export const credibility = [
  "★ winner · Masters’ Union Applied AI Challenge",
];

// Google Calendar appointment schedule.
export const bookingUrl = "https://calendar.app.google/2UBR62BAxrecNFe89";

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
