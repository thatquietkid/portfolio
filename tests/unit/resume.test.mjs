// The page images must come from the current PDF.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

test("résumé images match the PDF", () => {
  const { pdf, pages } = JSON.parse(readFileSync("src/content/resume.json", "utf8"));
  const now = createHash("sha256").update(readFileSync("public/nitin-chauhan-resume.pdf")).digest("hex");
  assert.equal(pdf, now, "the PDF changed: run node scripts/make-resume.mjs");
  for (const { src } of pages) assert.ok(existsSync(`public${src}`), src);
});
