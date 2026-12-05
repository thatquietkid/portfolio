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
export const offer = [
  {
    what: "Turn slow manual review into automation people trust",
    proof: "fraud caught 54.8% → 91.8%",
    where: "Motor insurance AI · challenge winner",
  },
  {
    what: "Build agents that act on real systems, safely and privately",
    proof: "0 screen pixels sent to the cloud",
    where: "Island · voice desktop agent",
  },
  {
    what: "Make slow AI fast enough to feel live",
    proof: "120s+ → <20s inference",
    where: "StyleForge · generative fashion",
  },
  {
    what: "Fix production systems at the root cause",
    proof: "−40% failed syncs · −50% MTTR",
    where: "Spartified · backend",
  },
];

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
