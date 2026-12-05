# Nitin — Portfolio

Next.js (App Router) + Tailwind. Every page is prerendered as static HTML.

## Edit your content (no layout code needed)

| What | Where |
|---|---|
| Name, headline, email, GitHub, LinkedIn, toolkit, "How I work" steps | `src/content/site.ts` |
| Projects, case-study text, numbers | `src/content/projects.ts` |
| Résumé PDF | `public/nitin-chauhan-resume.pdf` (replace the file to update it) |

**Numbers:** set a metric's `after` to `null` if you don't have the real figure yet.
The site then shows a dashed `[label: ?]` placeholder instead of a made-up value.

### Still to fill in
- [ ] Optional: screenshots or demo videos for each case study
- [ ] Optional: repo and live-demo links per project (`links` in `projects.ts`)

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build check
```

## Deploy

Push to GitHub and import the repo at vercel.com/new, or run `npx vercel` from this folder.
