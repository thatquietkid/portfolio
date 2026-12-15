# nitin.chauhan

> I start with the problem, not the tool.

**Live:** [nitin-chauhan.vercel.app](https://nitin-chauhan.vercel.app)

[![CI](https://github.com/thatquietkid/portfolio/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/thatquietkid/portfolio/actions/workflows/ci.yml)

A one-screen portfolio for an AI engineer who listens first, breaks problems down to first principles, ships the fix, and proves it with numbers. No scrolling sections, no template: one hero page that shows the work and invites the next problem.

---

## What's on the page

| Piece | What it does |
|---|---|
| **Live-rewrite headline** | Types the cliché *"I start with the tool."*, selects and deletes "tool." like an editor, then decodes *"not the tool."* out of code glyphs. |
| **Code-field background** | A canvas of drifting code characters. Characters near the cursor turn blue. |
| **Proof in the background** | Hover a row in *what I bring to the table* and the field spells that row's number (`91.8%`, `0px`, `<20s`, `-40%`) while the headline steps back. |
| **Rotating skills** | The top terminal line cycles through skills: agentic & voice AI, LangGraph, Python, Golang, Java Spring Boot… |
| **Case-study terminals** | Click a row to print *listened → broke it down → built → proved*, then ask questions about the project. |
| **Receipts** | Every claim links to its evidence: the repo, the eval scorecard or the résumé. |
| **In-page résumé** | *read résumé* shows the résumé instantly in a terminal-styled pop-up, using page images loaded ahead of time, with the PDF to open or download. Phones get buttons instead. |
| **From circuit to agent** (front page) | A powers-of-ten zoom through computing: four transistors become a NAND gate, the gate sits in an ALU, and so on up to an AI agent. The last zoom-out lands on the live homepage at [`/home`](https://nitin-chauhan.vercel.app/home), shrinking the whole tour into the résumé button. Uses HTML-in-Canvas where available and the same zoom in CSS everywhere else; reduced motion gets a plain list. |
| **Terminal intake** | *tell me your problem* opens a step-by-step terminal that collects the brief and a meeting time and delivers it to Telegram. |

Everything respects `prefers-reduced-motion`, and the full headline is always available to screen readers and search engines.

## Projects featured

| Project | Proof | Repo |
|---|---|---|
| Motor insurance self-inspection AI · *winner, Masters’ Union Applied AI Challenge* | fraud caught 54.8% → 91.8% | [Car-Self-Inspection-AI](https://github.com/thatquietkid/Car-Self-Inspection-AI) |
| Island · voice-first agentic desktop assistant | 0 screen pixels sent to the cloud | [bunny](https://github.com/thatquietkid/bunny) |
| StyleForge · generative fashion | inference 120s+ → <20s | [styleforge](https://github.com/thatquietkid/styleforge) |
| Spartified · backend | −40% failed syncs · −50% MTTR | (company work) |

## How it works

```
src/
├── app/
│   ├── page.tsx              # front page: the tour, renders <StackZoom />
│   ├── layout.tsx            # fonts: JetBrains Mono + Instrument Serif
│   ├── icon.svg              # logo; rebuild the other icons with node scripts/make-icons.mjs
│   ├── globals.css           # black / white / blue theme tokens
│   ├── home/page.tsx         # /home: renders <Landing />
│   ├── stack.css             # styles for the tour
│   └── api/intake/route.ts   # POST: validates a brief, forwards it to Telegram
├── components/
│   ├── Landing.tsx           # the one screen: hero, offer list, state wiring
│   ├── CodeField.tsx         # canvas background + hover-number mask
│   ├── RewriteHeadline.tsx   # the typing / select / decode headline
│   ├── RotatingSkill.tsx     # skill ticker on the top line
│   ├── CaseTerminal.tsx      # inline case study + Q&A
│   ├── IntakeTerminal.tsx    # "tell me your problem" pop-up
│   ├── ResumeViewer.tsx      # in-page résumé reader
│   ├── SiteHeader.tsx        # top bar shared by both pages
│   ├── StackZoom.tsx         # the tour: cards, rail, landing on the homepage
│   └── TerminalWindow.tsx    # shared terminal chrome
├── lib/stack-engine.ts       # zoom camera, input, canvas and CSS drawing
├── lib/stack-figures.ts      # the eight schematics
├── lib/answer.ts             # picks Q&A answers: exact → scored keywords → case-study intents → fallback
├── content/stack.ts          # copy for the tour
└── content/site.ts           # ALL copy: headline, skills, offer rows, Q&A, links
```

**Q&A matching.** Questions in a case terminal are matched on whole words and scored, so the best answer wins instead of the first keyword hit. General questions (*results? the problem? the approach?*) are answered from the four-step case study. Anything else gets a helpful fallback that points to `contact`.

**Intake delivery.** The pop-up posts to `/api/intake`, which validates every field, drops bot submissions through a hidden honeypot field, rate-limits each IP to 5 briefs per 10 minutes, and sends a formatted message through the Telegram Bot API. If delivery fails, the visitor can retry or email the brief instead.

## Stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Canvas 2D · Telegram Bot API · Vercel

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build check
npm run lint
```

## Checks

GitHub Actions runs these on every pull request and on `main`:

```bash
npm run lint && npm run typecheck
npm run test:unit    # every terminal question gets the right answer
npx playwright install chromium webkit   # first time only
npm run build && npm run test:e2e        # both pages in Chrome and Safari's engine, at nine screen sizes
```

The browser tests use fake Telegram values, so they never send a real message.

To enable the intake locally, create `.env.local` (git-ignored):

```env
TELEGRAM_BOT_TOKEN=<token from @BotFather>
TELEGRAM_CHAT_ID=<your chat id>
```

Without them the site still works; the intake shows *"intake is not configured yet"* and offers email instead.

## Edit the content

All text lives in [`src/content/site.ts`](src/content/site.ts): headline, skills, the four offer rows (with the number to draw, repo, receipt, case study and Q&A), credibility line, booking link and contact links. To update the résumé, replace `public/nitin-chauhan-resume.pdf` and run `node scripts/make-resume.mjs`; a test fails if you forget.

## Deploy

Hosted on Vercel and connected to this repo: every merge to `main` deploys to production, and each pull request gets a preview. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in the Vercel project's environment variables.

---

**Got a problem worth solving?** [Tell me about it](https://nitin-chauhan.vercel.app) · [LinkedIn](https://linkedin.com/in/nitin-chauhan910) · [Hugging Face](https://huggingface.co/dumbtintin)
