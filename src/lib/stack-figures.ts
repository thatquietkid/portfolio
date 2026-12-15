/**
 * Schematics for the /stack zoom, as SVG markup strings in card pixels.
 * Each figure receives S (the window that holds the previous layer) and
 * B (the box it may draw in); u is 1% of the card's shorter side.
 */
export type Box = { x: number; y: number; w: number; h: number };
type Figure = (S: Box, B: Box, u: number) => string;
type Anchor = "start" | "middle" | "end";

const ENT: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ENT[ch]);
const ln = (a: number, b: number, c: number, d: number, cl = "") => `<path class="${cl}" d="M${a} ${b}L${c} ${d}"/>`;
const pl = (pts: number[][], cl = "") => `<path class="${cl}" d="M${pts.map((p) => p.join(" ")).join("L")}"/>`;
const rc = (x: number, y: number, w: number, h: number, r = 0, cl = "") =>
  `<rect class="${cl}" x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${r}"/>`;
const tx = (x: number, y: number, s: string, a: Anchor = "start", cl = "") =>
  `<text x="${x}" y="${y}" text-anchor="${a}" class="${cl}">${esc(s)}</text>`;
const dot = (x: number, y: number, r: number) => `<circle class="dot" cx="${x}" cy="${y}" r="${r}"/>`;

/** Current label size in px; set by drawFigure before each drawing. */
let FS = 13;

/** A box with its label and detail on one line; the detail goes first if space is short. */
function row(x: number, y: number, w: number, h: number, label: string, sub: string, u: number) {
  h = Math.max(h, FS * 1.7);
  const fits = sub && (label.length + 3 + sub.length) * FS * 0.62 < w - 3 * u;
  return (
    rc(x, y, w, h, 0.5 * u) +
    `<text x="${x + 1.5 * u}" y="${y + h / 2}" dominant-baseline="central">${esc(label)}${
      fits ? `<tspan class="d" dx="${FS * 0.8}">${esc(sub)}</tspan>` : ""
    }</text>`
  );
}

function arrow(x1: number, y1: number, x2: number, y2: number, u: number, cl = "") {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 1.6 * u;
  const p1 = [x2 - h * Math.cos(a - 0.45), y2 - h * Math.sin(a - 0.45)];
  const p2 = [x2 - h * Math.cos(a + 0.45), y2 - h * Math.sin(a + 0.45)];
  return ln(x1, y1, x2, y2, cl) + pl([p1, [x2, y2], p2], cl);
}

const FIGURES: Figure[] = [
  /* 0 · CMOS NAND: two PMOS in parallel to VDD, two NMOS in series to ground */
  (S, B, u) => {
    const P = (fx: number, fy: number) => [B.x + fx * B.w, B.y + fy * B.h];
    const L2 = (a: number, b: number, c: number, d: number, cl?: string) => { const p = P(a, b), q = P(c, d); return ln(p[0], p[1], q[0], q[1], cl); };
    const T = (fx: number, fy: number, s: string, a?: Anchor, cl?: string) => { const p = P(fx, fy); return tx(p[0], p[1], s, a, cl); };
    const D = (fx: number, fy: number) => { const p = P(fx, fy); return dot(p[0], p[1], .8 * u); };
    function fet(fx: number, y1: number, y2: number, pmos: boolean) {
      const m = (y1 + y2) / 2, c = P(fx - .05, m);
      return L2(fx, y1, fx, y2, 'thick') + L2(fx - .03, y1 + .02, fx - .03, y2 - .02) +
        (pmos ? `<circle cx="${c[0]}" cy="${c[1]}" r="${1.1 * u}"/>` : '');
    }
    let o = '';
    o += L2(.2, .06, .84, .06, 'thick') + T(.19, .075, 'VDD', 'end', 'b');
    for (const fx of [.36, .72]) o += L2(fx, .06, fx, .16) + fet(fx, .16, .32, true) + L2(fx, .32, fx, .42);
    o += L2(.36, .42, .97, .42) + D(.54, .42) + T(.98, .41, 'Y', 'start');
    o += L2(.54, .42, .54, .50) + fet(.54, .50, .64, false) + L2(.54, .64, .54, .74) + fet(.54, .74, .88, false) + L2(.54, .88, .54, .94);
    o += L2(.50, .94, .58, .94, 'thick') + L2(.515, .965, .565, .965) + L2(.53, .99, .55, .99) + T(.60, .985, 'GND', 'start', 'b');
    /* A drives PMOS 1 and NMOS 1 */
    o += L2(.04, .24, .30, .24) + D(.12, .24) + L2(.12, .24, .12, .57) + L2(.12, .57, .51, .57) + T(.03, .23, 'A', 'end');
    /* B drives NMOS 2 and PMOS 2 */
    o += L2(.04, .81, .51, .81) + D(.30, .81) + L2(.30, .81, .30, .46) + L2(.30, .46, .63, .46) + L2(.63, .46, .63, .24) + L2(.63, .24, .66, .24) + T(.03, .80, 'B', 'end');
    o += T(.76, .25, 'PMOS × 2', 'start', 'd') + T(.76, .30, 'in parallel', 'start', 'd');
    o += T(.66, .70, 'NMOS × 2', 'start', 'd') + T(.66, .75, 'in series', 'start', 'd');
    o += T(.0, 1.06, 'CMOS NAND: four transistors', 'start');
    return o;
  },
  /* 1 · NAND gate symbol; the transistor circuit lives in its body */
  (S, B, u) => {
    const p = 2.5 * u, x0 = S.x - p, y0 = S.y - p, y1 = S.y + S.h + p, r = (y1 - y0) / 2, xm = S.x + S.w + p, cy = (y0 + y1) / 2;
    let o = `<path class="thick" d="M${x0} ${y0}H${xm}A${r} ${r} 0 0 1 ${xm} ${y1}H${x0}Z"/>`;
    const bx = xm + r + 1.6 * u;
    o += `<circle class="thick" cx="${bx}" cy="${cy}" r="${1.6 * u}"/>` + ln(bx + 1.6 * u, cy, bx + 10 * u, cy) + tx(bx + 10.5 * u, cy + .5 * u, 'Y');
    for (const [f, n] of [[.28, 'A'], [.72, 'B']] as [number, string][]) { const y = S.y + S.h * f; o += ln(x0 - 9 * u, y, x0, y) + tx(x0 - 10 * u, y + .5 * u, n, 'end'); }
    o += tx(x0, y0 - 1.4 * u, 'NAND gate', 'start', 'b');
    const t0 = y1 + Math.max(4.5 * u, FS * 1.8), lh = Math.max(2.4 * u, FS * 1.3);
    ['A B │ Y', '0 0 │ 1', '0 1 │ 1', '1 0 │ 1', '1 1 │ 0'].forEach((r, i) => { o += tx(x0, t0 + i * lh, r, 'start', i ? 'd' : ''); });
    o += tx(x0 + FS * 6, t0 + lh, 'Y = NOT (A AND B)', 'start', 'd');
    return o;
  },
  /* 2 · chip die; the gates live in the ALU */
  (S, B, u) => {
    const d = { x: B.x + 3 * u, y: B.y + 3 * u, w: B.w - 6 * u, h: B.h - 6 * u };
    let o = rc(d.x, d.y, d.w, d.h, u, 'thick');
    for (let x = d.x + 3 * u; x < d.x + d.w - 2 * u; x += 5 * u) o += ln(x, d.y, x, d.y - 2.5 * u) + ln(x, d.y + d.h, x, d.y + d.h + 2.5 * u);
    for (let y = d.y + 3 * u; y < d.y + d.h - 2 * u; y += 5 * u) o += ln(d.x, y, d.x - 2.5 * u, y) + ln(d.x + d.w, y, d.x + d.w + 2.5 * u, y);
    const a = { x: S.x - 2 * u, y: S.y - 2 * u, w: S.w + 4 * u, h: S.h + 4 * u };
    o += rc(a.x, a.y, a.w, a.h, .5 * u) + tx(a.x, a.y - 1 * u, 'ALU', 'start', 'b');
    const rx = a.x + a.w + 3 * u, rw = d.x + d.w - 3 * u - rx;
    if (rw > 9 * u) {
      o += rc(rx, a.y, rw, a.h, .5 * u) + tx(rx + 1.5 * u, a.y + 2.8 * u, 'registers');
      for (let i = 1; i < 5; i++) o += ln(rx + 1.5 * u, a.y + 2.8 * u + i * (a.h - 4 * u) / 5, rx + rw - 1.5 * u, a.y + 2.8 * u + i * (a.h - 4 * u) / 5, 'soft');
    }
    const ct = d.y + 3 * u, cb = a.y - 4 * u;
    if (cb - ct > FS * 1.8) o += row(d.x + 3 * u, ct, d.w - 6 * u, cb - ct, 'control unit', 'fetch → decode → execute', u);
    const kt = a.y + a.h + 3 * u, kb = d.y + d.h - 3 * u;
    if (kb - kt > FS * 1.8) o += row(d.x + 3 * u, kt, d.w - 6 * u, kb - kt, 'cache', '', u);
    return o;
  },
  /* 3 · OS stack; the processor sits in the hardware row as the CPU */
  (S, B, u) => {
    const hy = S.y - 5 * u, hb = S.y + S.h + 2 * u;
    let o = rc(B.x, hy, B.w, hb - hy, .5 * u, 'thick') + tx(B.x + 1.5 * u, S.y - 1.6 * u, 'hardware', 'start', 'b') + tx(Math.max(S.x, B.x + 1.5 * u + 'hardware'.length * FS * .62 + FS * 1.2), S.y - 1.6 * u, 'CPU', 'start', 'd');
    const bx = S.x + S.w + 3 * u, bw = (B.x + B.w - 2 * u - bx - 2 * u) / 2;
    if (bw > 6 * u) ([['RAM', 0], ['disk', 1]] as [string, number][]).forEach(([n, i]) => { const x = bx + i * (bw + 2 * u); o += rc(x, S.y, bw, S.h, .5 * u) + tx(x + bw / 2, S.y + S.h / 2 + .5 * u, n, 'middle'); });
    const top = B.y, bot = hy - 2 * u, rh = (bot - top - 4 * u) / 3;
    [['kernel', 'scheduler · memory · files'], ['system calls', 'open · read · fork'], ['apps', 'browser · editor · your code']].forEach(([n, s], i) => {
      const y = bot - (i + 1) * rh - i * 2 * u;
      o += row(B.x, y, B.w, rh, n, s, u);
    });
    return o;
  },
  /* 4 · DBMS layers; all of it runs on the operating system (window below them, or beside them on tall screens) */
  (S, B, u) => {
    const rows = [['SQL', 'SELECT name FROM users'], ['optimizer', 'picks the cheapest plan'], ['executor', 'joins · filters · sorts'], ['storage', 'B+tree · buffer pool · log']];
    const side = S.y + S.h < B.y + B.h - 8 * u;
    const gap = 3 * u, x = B.x, w = side ? S.x - 5 * u - B.x : B.w;
    const top = B.y, bot = side ? B.y + B.h : S.y - 5 * u;
    const rh = Math.min(7 * u, (bot - top - gap * (rows.length - 1)) / rows.length);
    const y0 = side ? top + (bot - top - (rows.length * rh + (rows.length - 1) * gap)) / 2 : top;
    let o = '';
    rows.forEach(([n, d], i) => {
      const y = y0 + i * (rh + gap);
      o += row(x, y, w, rh, n, d, u);
      if (i < rows.length - 1) o += arrow(x + w / 2, y + rh, x + w / 2, y + rh + gap, u);
    });
    const ly = y0 + (rows.length - 1) * (rh + gap) + rh / 2;
    if (side) {
      o += arrow(x + w, ly, S.x - 1.2 * u, Math.min(Math.max(ly, S.y + 2 * u), S.y + S.h - 2 * u), u);
      o += tx(S.x + S.w / 2, S.y + S.h + FS * 1.6, 'runs on the', 'middle', 'b') + tx(S.x + S.w / 2, S.y + S.h + FS * 2.8, 'operating system', 'middle', 'b');
    } else {
      o += arrow(S.x + S.w / 2, ly + rh / 2, S.x + S.w / 2, S.y - 1.2 * u, u);
      o += tx(S.x - 2 * u, S.y + S.h / 2 - .4 * u, 'runs on the', 'end', 'b') + tx(S.x - 2 * u, S.y + S.h / 2 + 2 * u, 'operating system', 'end', 'b');
    }
    return o;
  },
  /* 5 · ML: the database becomes the data that trains a model */
  (S, B, u) => {
    let o = tx(S.x, S.y - 1.6 * u, 'training data', 'start', 'b');
    const fx = S.x + S.w + 7 * u, fw = B.x + B.w - fx, fy = S.y + S.h * .2, fh = S.h * .6;
    if (fw > 8 * u) o += arrow(S.x + S.w + 1 * u, S.y + S.h / 2, fx - .5 * u, S.y + S.h / 2, u) + row(fx, fy, fw, fh, 'features', 'size · price', u);
    const c = { x: B.x, y: S.y + S.h + 6 * u, w: B.w, h: B.y + B.h - (S.y + S.h + 6 * u) };
    if (c.h > 12 * u) {
      o += rc(c.x, c.y, c.w, c.h, .5 * u) + tx(c.x + 1.5 * u, c.y + 2.8 * u, (c.w > 40 * FS * .62) ? 'model: learns a boundary' : 'model');
      let s = 7;
      const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let i = 0; i < 26; i++) {
        const px = rnd(), py = rnd(), cls = py > .15 + .75 * px ? 'pt2' : 'pt';
        const X = c.x + 3 * u + px * (c.w - 6 * u), Y = c.y + 5 * u + (1 - py) * (c.h - 7 * u);
        o += cls === 'pt' ? `<circle class="pt" cx="${X}" cy="${Y}" r="${.9 * u}"/>` : `<rect class="pt2" x="${X - .8 * u}" y="${Y - .8 * u}" width="${1.6 * u}" height="${1.6 * u}"/>`;
      }
      o += ln(c.x + 3 * u, c.y + c.h - 2 * u - .15 * (c.h - 7 * u), c.x + c.w - 3 * u, c.y + 5 * u + .1 * (c.h - 7 * u), 'dash thick');
      if (fw > 8 * u) o += arrow(fx + fw / 2, fy + fh, fx + fw / 2, c.y - .5 * u, u);
    }
    return o;
  },
  /* 6 · neural network; one neuron opens up to show it is a small ML model */
  (S, B, u) => {
    const cx = S.x + S.w / 2, cy = S.y + S.h / 2, r = 2.2 * u;
    const ins = [.2, .5, .8].map(f => [B.x + 3 * u, B.y + f * B.h]);
    const outs = [.35, .65].map(f => [B.x + B.w - 3 * u, B.y + f * B.h]);
    const hid = [[cx, S.y - 8 * u], [cx, S.y + S.h + 8 * u]].filter(p => p[1] - r > B.y && p[1] + r < B.y + B.h);
    let o = '';
    const ex = 1.5 * u;
    for (const a of ins) { o += ln(a[0] + r, a[1], S.x - ex, cy, 'soft'); for (const h of hid) o += ln(a[0] + r, a[1], h[0] - r, h[1], 'soft'); }
    for (const b of outs) { o += ln(S.x + S.w + ex, cy, b[0] - r, b[1], 'soft'); for (const h of hid) o += ln(h[0] + r, h[1], b[0] - r, b[1], 'soft'); }
    for (const p of [...ins, ...outs, ...hid]) o += `<circle class="thick" cx="${p[0]}" cy="${p[1]}" r="${r}"/>`;
    o += `<ellipse class="thick" cx="${cx}" cy="${cy}" rx="${S.w / 2 + ex}" ry="${S.h / 2 + ex}"/>`;
    o += tx(ins[2][0], ins[2][1] + 5 * u, 'input', 'start', 'd') + tx(outs[1][0], outs[1][1] + 5 * u, 'output', 'end', 'd');
    o += tx(cx, B.y + B.h + 1 * u, 'one neuron = w·x + b → σ, a tiny model', 'middle', 'b');
    return o;
  },
  /* 7 · agent loop around the LLM, which is the deep-learning layer */
  (S, B, u) => {
    const cx = S.x + S.w / 2, cy = S.y + S.h / 2;
    const nw = 12 * u, nh = 5 * u;
    const gx = Math.max(2 * u, Math.min(9 * u, (B.w - S.w) / 2 - nw - 1 * u)), gy = Math.max(2 * u, Math.min(8 * u, (B.h - S.h) / 2 - nh - 1 * u));
    const nodes: [string, number, number][] = [['plan', cx, S.y - gy - nh / 2], ['tools', S.x + S.w + gx + nw / 2, cy], ['observe', cx, S.y + S.h + gy + nh / 2], ['memory', S.x - gx - nw / 2, cy]];
    let o = `<ellipse class="soft dash" cx="${cx}" cy="${cy}" rx="${S.w / 2 + gx + nw / 2}" ry="${S.h / 2 + gy + nh / 2}"/>`;
    for (let i = 0; i < 4; i++) {
      const a = nodes[i], b = nodes[(i + 1) % 4];
      const mx = (a[1] + b[1]) / 2, my = (a[2] + b[2]) / 2;
      const ex = cx + (mx - cx) * 1.42, ey = cy + (my - cy) * 1.42;
      o += arrow(ex - (b[1] - a[1]) * .08, ey - (b[2] - a[2]) * .08, ex + (b[1] - a[1]) * .08, ey + (b[2] - a[2]) * .08, u);
    }
    for (const [n, x, y] of nodes) o += `<rect class="thick" x="${x - nw / 2}" y="${y - nh / 2}" width="${nw}" height="${nh}" rx="${u}" style="fill:var(--color-void)"/>` + tx(x, y + .6 * u, n, 'middle');
    o += rc(S.x - 1.5 * u, S.y - 1.5 * u, S.w + 3 * u, S.h + 3 * u, u, 'thick') + tx(S.x - 1.5 * u, S.y - 2.4 * u, 'LLM', 'start', 'b');
    return o;
  },
  /* 8 · a terminal window: the whole stack, behind one prompt */
  (S, B, u) => {
    const w = Math.max(S.w + 6 * u, 27 * FS * .62), x = S.x + S.w / 2 - w / 2, y = S.y - 7 * u, bar = 4.5 * u, h = S.h + 17 * u;
    let o = rc(x, y, w, h, 0, 'thick') + ln(x, y + bar, x + w, y + bar);
    for (let i = 0; i < 3; i++) o += dot(x + (2 + i * 2) * u, y + bar / 2, .55 * u);
    if (w > 34 * FS * .62) o += `<text x="${x + 8.5 * u}" y="${y + bar / 2}" dominant-baseline="central" class="d">nitin@portfolio: ~</text>`;
    o += `<text x="${x + 3 * u}" y="${S.y + S.h + 5 * u}" dominant-baseline="central"><tspan class="b">&gt;</tspan> what are we solving?</text>`;
    return o;
  },
];

export function drawFigure(i: number, S: Box | null, B: Box, u: number, fontSize: number): string {
  FS = fontSize;
  return FIGURES[i](S ?? B, B, u);
}
