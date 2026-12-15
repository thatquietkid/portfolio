// Every question typed into a case terminal should get the right answer.
// Run: npm run test:unit   (Node reads the TypeScript sources directly)
import assert from "node:assert/strict";
import { test } from "node:test";
import { offer } from "../../src/content/site.ts";
import { answer } from "../../src/lib/answer.ts";

const project = (id) => offer.find((o) => o.id === id) ?? assert.fail(`no project "${id}"`);

for (const o of offer) {
  test(`${o.id}: each suggested question gets its own answer`, () => {
    for (const { q, a } of o.qa) assert.deepEqual(answer(q, o), { kind: "answer", text: a }, q);
  });
}

// [project, question, text the answer must contain, or the kind of reply]
const phrasings = [
  ["motor-insurance", "Why not let the model decide", "insurance decisions"],
  ["motor-insurance", "why wouldn't the AI decide?", "insurance decisions"],
  ["motor-insurance", "what models did you use", "YOLO11m"],
  ["motor-insurance", "how do you catch fake videos?", "fraud forensics"],
  ["motor-insurance", "what were the results?", "the numbers"],
  ["motor-insurance", "did you win?", "team of four"],
  ["motor-insurance", "show me the code", { kind: "repo" }],
  ["motor-insurance", "can I hire you", { kind: "contact" }],
  ["motor-insurance", "what's your favourite colour", { kind: "fallback" }],
  ["island", "does it do anything with excel?", "Ctrl+Space"],
  ["island", "is my data sent to the cloud?", "pixels never leave"],
  ["island", "what tech is it built with", "Rust across 5 crates"],
  ["island", "does it work offline", "three tiers"],
  ["styleforge", "how did you make it faster?", "120+ seconds"],
  ["styleforge", "which models does it use", "SAM2"],
  ["styleforge", "what's the approach?", "first-principles"],
  ["spartified", "how did you fix the race condition", "per-line-item UUIDs"],
  ["spartified", "what languages did you use", "Java and Spring Boot"],
  ["spartified", "is there a repo?", { kind: "repo" }],
];

for (const [id, question, expected] of phrasings) {
  test(`${id}: "${question}"`, () => {
    const reply = answer(question, project(id));
    if (typeof expected === "string") {
      assert.equal(reply.kind, "answer");
      assert.ok(reply.text.includes(expected), `got: ${reply.text}`);
    } else {
      assert.equal(reply.kind, expected.kind);
    }
  });
}
