import type { Offer } from "../content/site";

/**
 * Picks the answer for a question typed into a case terminal.
 *
 * Order:
 *   1. exact match on a suggested question
 *   2. project Q&A, scored by whole-word keyword hits (longer keys weigh more)
 *   3. commands (repo / contact) phrased as questions
 *   4. general intents answered from the four-step case study
 *   5. fallback that suggests real questions and offers contact
 */

export type Reply =
  | { kind: "answer"; text: string }
  | { kind: "repo" }
  | { kind: "contact" }
  | { kind: "fallback"; text: string };

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9+#.\s/-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Score = sum of matched key lengths; keys match on word boundaries only. */
export function score(text: string, keys: string[]): number {
  let total = 0;
  for (const k of keys) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRe(norm(k))}($|[^a-z0-9])`);
    if (re.test(text)) total += norm(k).length;
  }
  return total;
}

const GENERAL: { keys: string[]; pick: (o: Offer) => string }[] = [
  {
    keys: ["result", "results", "impact", "numbers", "metric", "metrics", "outcome", "prove", "proved", "proof", "improve", "improvement", "how well", "success", "accuracy", "faster"],
    pick: (o) => `the numbers: ${o.case.proved}`,
  },
  {
    keys: ["problem", "why build", "why did you", "why make", "motivation", "pain", "context", "background", "what was wrong", "who was it for"],
    pick: (o) => `the problem: ${o.case.listened}`,
  },
  {
    keys: ["approach", "first principles", "insight", "think", "thinking", "idea", "strategy", "how did you think", "key decision"],
    pick: (o) => `the first-principles move: ${o.case.brokeDown}`,
  },
  {
    keys: ["what did you build", "what is it", "what is this", "architecture", "how does it work", "how it works", "overview", "summary", "explain", "tell me more", "about"],
    pick: (o) => `what I built: ${o.case.built}`,
  },
];

const REPO_KEYS = ["repo", "github", "source", "source code", "code", "open source"];
const CONTACT_KEYS = ["contact", "hire", "hiring", "talk", "call", "meeting", "book", "email", "reach", "available", "work with"];

export function answer(raw: string, offer: Offer): Reply {
  const text = norm(raw);

  // 1. exact suggested question
  const exact = offer.qa.find((x) => norm(x.q) === text);
  if (exact) return { kind: "answer", text: exact.a };

  // 2. best-scoring project answer
  let best: { a: string; s: number } | null = null;
  for (const x of offer.qa) {
    const s = score(text, x.keys);
    if (s > 0 && (!best || s > best.s)) best = { a: x.a, s };
  }
  if (best) return { kind: "answer", text: best.a };

  // 3. commands asked in words
  if (score(text, REPO_KEYS) > 0) return { kind: "repo" };
  if (score(text, CONTACT_KEYS) > 0) return { kind: "contact" };

  // 4. general intents from the case study
  let general: { pick: (o: Offer) => string; s: number } | null = null;
  for (const g of GENERAL) {
    const s = score(text, g.keys);
    if (s > 0 && (!general || s > general.s)) general = { pick: g.pick, s };
  }
  if (general) return { kind: "answer", text: general.pick(offer) };

  // 5. fallback
  const tries = offer.qa.slice(0, 3).map((x) => `"${x.q}"`).join(", ");
  return {
    kind: "fallback",
    text: `I don't have a ready answer for that one. try ${tries}, or ask about the problem, the approach or the results. for anything deeper, type \`contact\` and it goes straight to Nitin.`,
  };
}
