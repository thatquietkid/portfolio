// Turns the résumé PDF into page images, so the site can show it without loading a PDF viewer.
// Run after replacing public/nitin-chauhan-resume.pdf:  node scripts/make-resume.mjs
import { createHash } from "node:crypto";
import { readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import sharp from "sharp";

const PDF = "public/nitin-chauhan-resume.pdf";
const WIDTH = 1700; // twice the pop-up's width, so text stays sharp on high-density screens

const assets = dirname(createRequire(import.meta.url).resolve("pdfjs-dist/package.json")).replaceAll("\\", "/");
const bytes = await readFile(PDF);
const hash = createHash("sha256").update(bytes).digest("hex");
const doc = await getDocument({
  data: new Uint8Array(bytes),
  standardFontDataUrl: `${assets}/standard_fonts/`,
  cMapUrl: `${assets}/cmaps/`,
  cMapPacked: true,
}).promise;

for (const f of await readdir("public")) if (/^resume-.*\.webp$/.test(f)) await rm(join("public", f));

const round = (n) => Math.round(n * 1e4) / 1e4;
const pages = [];
for (let n = 1; n <= doc.numPages; n++) {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale: WIDTH / page.getViewport({ scale: 1 }).width });
  const { width, height } = viewport;
  const target = doc.canvasFactory.create(Math.round(width), Math.round(height));
  await page.render({ canvas: target.canvas, canvasContext: target.context, viewport }).promise;
  // the name changes with the PDF, so browsers can keep the image for good
  const src = `/resume-${hash.slice(0, 8)}-${n}.webp`;
  // 16 colours are plenty for text and halve the size; WebP because older Safari can't show AVIF
  const flat = await sharp(target.canvas.toBuffer("image/png")).png({ palette: true, colours: 16, dither: 0 }).toBuffer();
  await sharp(flat).webp({ lossless: true, effort: 6 }).toFile(`public${src}`);

  const links = (await page.getAnnotations())
    .filter((a) => a.subtype === "Link" && a.url)
    .map((a) => {
      const [x1, y1] = viewport.convertToViewportPoint(a.rect[0], a.rect[1]);
      const [x2, y2] = viewport.convertToViewportPoint(a.rect[2], a.rect[3]);
      return {
        href: a.url,
        x: round(Math.min(x1, x2) / width),
        y: round(Math.min(y1, y2) / height),
        w: round(Math.abs(x2 - x1) / width),
        h: round(Math.abs(y2 - y1) / height),
      };
    });
  pages.push({ src, width: target.canvas.width, height: target.canvas.height, links });
}

await writeFile("src/content/resume.json", `${JSON.stringify({ pdf: hash, pages }, null, 2)}\n`);
console.log(pages.map((p) => `${p.src} ${p.width}x${p.height}, ${p.links.length} links`).join("\n"));
