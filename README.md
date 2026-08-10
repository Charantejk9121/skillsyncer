# SkillSyncer

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)

A resume-intelligence tool that scores your resume against a real job description, flags ATS-readability issues before a human ever opens the file, and recommends specific courses for the skills you're missing.

**[Live demo →](https://skillsyncer1-orcin.vercel.app)**

---

## Table of contents

- [What it does](#what-it-does)
- [Key features](#key-features)
- [Quick start](#quick-start)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Scripts](#scripts)
- [Testing](#testing)
- [Architecture notes](#architecture-notes)
- [Design system](#design-system)
- [Database setup](#database-setup-for-match-history-persistence)
- [Known limitations](#known-limitations)
- [The Gemini key tradeoff](#a-known-deliberate-tradeoff-the-gemini-key-is-client-side)
- [Roadmap](#roadmap--good-next-contributions)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [License](#license)

---

## What it does

1. **Upload a resume** (PDF or DOCX). Text is extracted in the browser with `pdfjs-dist` / `mammoth` — no server round-trip needed just to read the file.
2. **Paste a job description.** SkillSyncer extracts required skills and requirement phrases from it using the same skill-detection engine used on the resume, so both sides are matched on equal terms.
3. **Get a scored breakdown**: an overall compatibility score, a skills/experience/education split, matched vs. partial vs. missing skills, an ATS-readability check, and a prioritized list of what to fix.

This isn't a keyword-count percentage. It's built around a specific, real failure mode in hiring: a resume can be well-written and still lose to an ATS filter, or well-matched to a role and still get skipped for weak formatting. SkillSyncer checks both, against the job you're actually applying to.

## Key features

- **Real resume parsing** — actual PDF/DOCX text extraction (`src/lib/resumeParser.ts`), not a mock. Scanned image PDFs are detected and rejected with a clear message rather than silently producing empty results.
- **ATS readability check** — a heuristic (`runAtsCheck`) that inspects the same structural signals real applicant-tracking parsers rely on: section headers, contact-info parseability, resume length, bullet structure, and recognizable skill density. Surfaced in the dashboard via `AtsCheck.tsx`.
- **Shared skill-detection engine** — a single ~80-term skill vocabulary (`extractSkillsFromText`) used for both resumes and job descriptions, so "React" on your resume and "React" in the JD are matched consistently instead of two ad-hoc keyword lists drifting apart.
- **AI-powered analysis** via Gemini (`src/lib/gemini.ts`), with a **fully offline heuristic fallback** so the app is functional and demoable with zero API keys configured.
- **Course recommendations** mapped to your specific missing skills, not a generic "learn more" link.
- **Match history**, persisted to Supabase, so you can track scans over time.
- **Industry-aware suggestions** (general / cloud-devops / mobile / data).

## Quick start

**Prerequisites:** Node.js LTS (18+) and npm.

```bash
git clone https://github.com/Charantejk9121/SkillSyncer.git
cd SkillSyncer
npm install
cp .env.example .env
```

Fill in `.env`:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_GEMINI_API_KEY=
```

- `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are required for authentication and match-history persistence.
- `VITE_GEMINI_API_KEY` enables AI-powered dynamic analysis. Without it, the app runs entirely on the local heuristic engine — every feature still works, including the ATS check and course recommendations.

Vite exposes `VITE_`-prefixed variables to the client bundle.

```bash
npm run dev
```

## Tech stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS 3 (custom design tokens — see `tailwind.config.js`)
- Supabase JS SDK (auth + persistence)
- Google Gemini API (optional; heuristic fallback when not configured)
- `pdfjs-dist` + `mammoth` for client-side document parsing
- ESLint 9 / Vitest

## Project structure

```
src/
├─ components/
│  ├─ auth/             AuthForm
│  ├─ charts/            ClassicPieChart (score breakdown donut)
│  ├─ dashboard/
│  │  ├─ ResumeUploader.tsx    real PDF/DOCX upload + parsing
│  │  ├─ JobDescriptionForm.tsx
│  │  ├─ AtsCheck.tsx          ATS readability results
│  │  ├─ MatchResults.tsx
│  │  ├─ ResumeInsights.tsx
│  │  ├─ MatchHistory.tsx
│  │  └─ Dashboard.tsx         orchestrates the scan flow
│  ├─ landing/           LandingPage
│  ├─ layout/            Header
│  ├─ profile/           Profile
│  └─ ui/                 Button, Card, Input — shared design system
├─ contexts/
│  └─ AuthContext.tsx     Supabase auth state
├─ lib/
│  ├─ resumeParser.ts     PDF/DOCX extraction, skill detection, ATS heuristic
│  ├─ gemini.ts            Gemini analysis + offline heuristic fallback
│  ├─ courses.ts           skill → course recommendation map
│  ├─ supabase.ts          Supabase client
│  └─ utils.ts
├─ types/
├─ App.tsx
├─ main.tsx
└─ index.css               design tokens, base styles
```

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint |
| `npm run test` | Run tests once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |

## Testing

```bash
npm run test        # run once
npm run test:watch  # watch mode
```

Current coverage focuses on `src/lib/resumeParser.ts` — the skill-extraction disambiguation logic and the ATS heuristic — since that's the code most likely to silently produce a wrong result. UI components and the Gemini integration aren't covered yet.

## Architecture notes

- **Auth**: `src/contexts/AuthContext.tsx` wraps the app, exposes `user`, `loading`, `signIn` / `signUp` / `signOut`, and listens to `supabase.auth.onAuthStateChange`.
- **Document parsing**: `src/lib/resumeParser.ts` extracts text from PDF (via `pdfjs-dist`, worker loaded with Vite's `?url` import) and DOCX (via `mammoth`), then derives skills, a lightweight experience/education guess, and contact info — all client-side, nothing uploaded anywhere until you explicitly save a match.
- **Analysis**: `src/lib/gemini.ts` calls Gemini when configured; `analyzeResumeHeuristic` and its local fallback in `Dashboard.tsx` handle the rest. Both paths return the same typed shape (`MatchResult` / `ResumeAnalysisResult`), so the UI doesn't need to know which one ran.
- **ATS check**: `runAtsCheck` in `resumeParser.ts` is a pure function over a `ParsedResume` — no network call, instant feedback the moment a file is uploaded.

## Design system

The UI uses a small custom token set (`tailwind.config.js`) rather than default Tailwind colors:

| Token | Role |
|---|---|
| `ink` | Near-black navy — primary text and dark surfaces |
| `paper` | Warm off-white background |
| `signal` (amber) | Primary interactive accent |
| `match` (teal) | Matched skills / positive scores |
| `gap` (coral) | Missing skills / warnings |
| `partial` (gold) | Partial matches / mid-range scores |

Typography: Space Grotesk for headings, Inter for body text, IBM Plex Mono for scores and code-like data.

## Database setup (for match history persistence)

Match history is persisted to Supabase. Run the migration once in your Supabase project's **SQL Editor**:

```
supabase/migrations/0001_resumes_and_matches.sql
```

This creates `resumes` and `matches` tables with **Row Level Security enabled** and per-user select/insert/delete policies (`auth.uid() = user_id`), so one user can never read another user's scans even though both tables are queried with the public anon/publishable key from the browser. If Supabase isn't configured at all, `matchHistoryStore.ts` degrades gracefully — history just doesn't persist across reloads, with no errors thrown.

## Known limitations

Being upfront about the gaps here rather than glossing over them:

- **The Gemini key is still client-side.** See the [dedicated section below](#a-known-deliberate-tradeoff-the-gemini-key-is-client-side) — the fix (server-side proxy) is scoped and documented but not built, since this project has no backend of its own yet.
- **Client-side rate limiting is not real security.** `src/lib/rateLimiter.ts` caps analysis calls to 5/minute purely to blunt accidental rapid clicking. It's trivially bypassable by anyone editing the JS — it's scaffolding for the real fix, not a substitute for it.
- **Skill detection is keyword-based, not NLP.** `extractSkillsFromText` does regex matching against a fixed vocabulary. It has an explicit disambiguation step for skills that double as common English words (`Go`, `Excel`, `Spring`, `R`, `Swift`, `Bash`, `Ruby`, `Oracle`, `Scala` — see `AMBIGUOUS_SKILLS`) that only count as a match inside a detected Skills section or as an exact-case match elsewhere. It will still miss synonyms/abbreviations (e.g. "JS" vs "JavaScript" aren't linked) and can't understand skills phrased in ways the vocabulary doesn't anticipate. A stronger version would use embeddings or an LLM-based extractor; the current one is fast, free, and works offline.
- **Experience/education extraction is a light heuristic**, not a real resume parser — it looks for year ranges and degree keywords line-by-line. It produces weaker results on non-chronological or heavily templated resume formats. Gemini-backed analysis (when configured) does better here since it reads the full text rather than pattern-matching lines.
- **Compatibility score weights (skills 50% / experience 30% / education 20%) are reasonable defaults, not validated against real hiring outcomes.** The honest next step is logging user-reported outcomes (see Roadmap) and tuning weights against that data.
- **Test coverage is intentionally scoped, not comprehensive.** `src/lib/__tests__/resumeParser.test.ts` covers the highest-risk logic (skill false-positive disambiguation, ATS scoring, contact extraction) — the parts most likely to silently produce wrong output.

## A known, deliberate tradeoff: the Gemini key is client-side

`VITE_GEMINI_API_KEY` is exposed in the browser bundle by design of the current architecture. This is fine for a personal/demo deployment where you control the key and its quota, but **it is not safe to ship with a real key in a public production deployment**, since anyone can read it from the network tab and spend your quota. Two paths to close this before a real launch:

1. **Supabase Edge Function proxy** — put a thin function in front of the Gemini call, keep the key server-side, and call the function from the client instead of Google directly. This is the natural next step given the project already depends on Supabase.
2. **Any small backend** (Node/FastAPI) that does the same, if you'd rather not couple this to Supabase.

The app is written so either fallback is easy: `analyzeResumeWithGemini` / `analyzeMatchWithGemini` in `src/lib/gemini.ts` are the only two places that call the API — swap the `fetch` target for your proxy endpoint and nothing else needs to change.

## Roadmap / good next contributions

- Move Gemini calls behind a Supabase Edge Function (see tradeoff note above) — the last real security gap
- Server-side rate limiting once a backend exists (client-side limiter is a stopgap, not a fix)
- Vector-embedding-based match scoring (pgvector) as an alternative to keyword/LLM-JSON scoring
- Skill synonym/abbreviation normalization (JS ↔ JavaScript, k8s ↔ Kubernetes, etc.)
- Resume versioning / diff view
- Recruiter-facing bulk-scan mode
- Broader test coverage: component tests, Gemini integration tests with a mocked fetch

## Deployment

Vite SPA — deploy the `dist/` output to any static host (Netlify, Vercel, GitHub Pages). Set environment variables in your hosting platform and expose them at build time as `VITE_...`.

## Troubleshooting

| Issue | Fix |
|---|---|
| **Supabase not configured** | Console warning from `src/lib/supabase.ts`; auth actions throw `Supabase is not configured...`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. |
| **Gemini not configured** | The app automatically uses the heuristic engine — no error, just a less dynamic analysis. Set `VITE_GEMINI_API_KEY` to enable it. |
| **"Very little text could be extracted"** | The uploaded PDF is likely a scanned image rather than real text. Export a text-based PDF (e.g. "Print to PDF" from a Word doc) instead of scanning a printed resume. |
| **CORS or network errors** | Gemini calls are made directly from the browser; check your key and endpoint. |

## Contributing

Issues and PRs are welcome — the [Roadmap](#roadmap--good-next-contributions) above is a good place to find something to pick up. Please run `npm run lint` and `npm run test` before opening a PR.

## License

MIT — see [LICENSE.txt](LICENSE.txt).
