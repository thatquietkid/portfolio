// Rebuilds every icon from src/app/icon.svg:  node scripts/make-icons.mjs
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const svg = await readFile("src/app/icon.svg", "utf8");
// phones round the corners themselves, so their versions are full squares
const square = svg.replace(' rx="6"', "");
const png = (source, size) =>
  sharp(Buffer.from(source), { density: (72 * size) / 32 }).resize(size, size).png().toBuffer();

await writeFile("src/app/apple-icon.png", await png(square, 180));
await writeFile("public/icon-192.png", await png(square, 192));
await writeFile("public/icon-512.png", await png(square, 512));

// favicon.ico for browsers and crawlers that don't read SVG icons: PNGs in an ICO container
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(svg, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head.writeUInt8(size, at);
  head.writeUInt8(size, at + 1);
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(images[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += images[i].length;
});
await writeFile("src/app/favicon.ico", Buffer.concat([head, ...images]));
