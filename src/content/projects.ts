// ─────────────────────────────────────────────────────────────
//  NOTE: the site is now a single page and does not render these.
//  Kept as source material in case case-study pages come back.
//  Your projects. Each one is told in four steps:
//  Listened → Broke it down → Built → Proved.
//
//  Metrics: set `after` to null when you don't have the real
//  number yet. The site then shows a visible "[label: ?]"
//  placeholder instead of a made-up value.
// ─────────────────────────────────────────────────────────────

export type Metric = {
  label: string;
  before?: string;
  after: string | null;
  note?: string;
};

export type Project = {
  slug: string;
  title: string;
  tagline: string;
  /** Optional badge, e.g. an award or your role. */
  badge?: string;
  stack: string[];
  /** The metric shown on cards and in the homepage proof strip. */
  headline: Metric;
  listened: string;
  brokeDown: string;
  built: string;
  metrics: Metric[];
  links?: { label: string; href: string }[];
};

export const projects: Project[] = [
  {
    slug: "motor-inspection",
    title: "Motor Insurance Self-Inspection AI",
    tagline: "Phone-guided car inspection where AI does the checking and people judge only the hard cases.",
    badge: "Winner · Masters’ Union Applied AI Challenge",
    stack: ["Python", "FastAPI", "React", "YOLO11m", "OCR", "Gemini"],
    headline: { label: "Fraud caught", before: "54.8%", after: "91.8%" },
    listened:
      "Problem set by InsuranceDekho; I worked in a team of four. We analysed 3,600 inspection cases first. Each video took a reviewer 9 minutes, customers waited a median 7.4 hours against a 60-minute target, and reviewers caught only 54.8% of fraudulent videos.",
    brokeDown:
      "The bottleneck wasn't reviewer effort. Every case went to a person. So who actually needs to look? Let AI do the checking, and send people only the cases that need judgement. Models report what they see; a deterministic rule engine applies the SOP, with human sign-off.",
    built:
      "Guided phone capture through the SOP's 12 shots, OCR identity checks on plate and chassis, fraud forensics for old videos and screen replays, and an SOP rules engine. Reviewers get a console that opens the video at the exact moment of each finding.",
    metrics: [
      { label: "Decision accuracy", before: "71.7%", after: "97.1%", note: "human reviewers vs. the system, on the 420-case gold set" },
      { label: "Fraud caught", before: "54.8%", after: "91.8%" },
      { label: "Cases needing no reviewer", after: "75%", note: "with 0 genuine customers flagged" },
      { label: "Reviewer hours / month", before: "~101", after: "~19", note: "projected: −81%, about ₹44k a month at current volume" },
    ],
  },
  {
    slug: "island",
    title: "Island",
    tagline: "A voice-first agentic assistant for Windows that acts on your PC without leaking your screen.",
    badge: "Project lead",
    stack: ["Rust", "TypeScript", "Tauri", "Gnani STT", "Groq LLM"],
    headline: { label: "Screen pixels sent to the cloud", after: "0" },
    listened:
      "Voice assistants either can't actually do things on your PC, or they do it by sending private screen data to the cloud. People wanted the first without the second.",
    brokeDown:
      "Most commands don't need a large model at all. So route each one through the cheapest layer that can handle it: rules first, then an on-device classifier, and only then a bounded LLM planner. Routine tasks run offline, and anything risky needs approval or can be undone.",
    built:
      "Hold Ctrl+Space and speak. Island opens and closes apps, types into the focused window, reads and clicks web pages, writes Excel cells through COM and reads them back, sets timers and takes notes. Screen text is read with on-device OCR, and personal data like emails, phone numbers and card numbers is masked before any LLM call. Keys live in Windows Credential Manager.",
    metrics: [
      { label: "Screen pixels sent to the cloud", after: "0", note: "OCR runs on the PC; text is masked before any LLM call" },
      { label: "Automated tests", after: "392" },
      { label: "Codebase", after: "27.9k lines", note: "across 5 Rust crates" },
      { label: "Shipped", after: "signed installer", note: "Windows installer delivered to testers" },
    ],
  },
  {
    slug: "styleforge",
    title: "StyleForge",
    tagline: "Generative AI fashion: virtual try-on, fast enough to feel live.",
    stack: ["Python", "Stable Diffusion XL", "SAM2"],
    headline: { label: "Inference time", before: "120s+", after: "<20s" },
    listened:
      "Generative fashion only feels magical if it's fast. At more than two minutes per image, virtual try-on felt like waiting for a render, not like trying something on.",
    brokeDown:
      "Where does the time actually go? Instead of accepting the pipeline as one slow black box, treat every stage as a separate cost that has to justify itself.",
    built:
      "A generative fashion pipeline with virtual try-on, an “imagine” mode, AI style critique and a fabric simulator. Stable Diffusion XL generates the images; SAM2 handles segmentation, so changes land on the garment and nowhere else.",
    metrics: [
      { label: "Inference time", before: "120s+", after: "<20s" },
      { label: "Speed-up", after: "~6×" },
    ],
  },
  {
    slug: "bigbasket-rag",
    title: "BigBasket Shopping Assistant",
    tagline: "Hybrid RAG and voice over a real grocery catalogue, and an honest audit of its own scores.",
    stack: ["Python", "FastAPI", "ChromaDB", "BM25", "Cross-encoder", "Groq / Gemini"],
    headline: { label: "Root causes traced", after: "4", note: "from auditing my own eval suite" },
    listened:
      "Shoppers search by brand and price. Vector search misses exact brand names, and LLMs happily invent products that don't exist.",
    brokeDown:
      "Meaning and exact words are different problems, so solve both: semantic search for what people mean, keyword search for the brands they name, then re-rank. And don't trust a passing test score until each answer is checked against its evidence.",
    built:
      "Hybrid semantic and keyword search fused with reciprocal rank fusion, cross-encoder re-ranking over 5,879 catalogue chunks, query decomposition for multi-part questions, input guardrails, LLM failover, a voice front end, and live delivery times from a quick-commerce API.",
    metrics: [
      { label: "Catalogue chunks", after: "5,879", note: "from 5,000 cleaned and de-duplicated products" },
      {
        label: "Auto score vs. evidence check",
        after: "6/8 → 2/8",
        note: "the test suite passed 6 of 8; checking each answer against its evidence showed only 2 fully correct",
      },
      { label: "Root causes traced", after: "4", note: "written up as a prioritised fix plan, as a client report would" },
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
