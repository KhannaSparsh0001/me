# Project Spec & Prompt: `daily` (Deterministic GitHub Newspaper Generator)

> **Usage:** Import or paste this entire document into your new `daily` repository as the initial build prompt.  
> **Scope Note:** **Do NOT create any GitHub Actions (`.github/workflows/`) yet.** Build and verify the local CLI, deterministic analyzer, optional AI polish, and HTML/JSON outputs first so every deterministic output can be inspected locally.

---

## Goal
Build a zero-bloat Node.js generator for **`KhannaSparsh0001`** that analyzes real GitHub commits and code diffs to produce a natural, non-repetitive daily engineering newspaper (`edition.json` + standalone `index.html`), ready to be consumed by my main portfolio (`me/newspaper.html`).

---

## Core Architecture: 85% Deterministic + 15% Optional AI Touch

### 1. Data Collection (Never Rely on `/events/public` Alone)
GitHub's `/events/public` endpoint frequently omits `payload.commits` on multi-commit or merged pushes. Instead:
1. Fetch recently active repositories via `GET /users/KhannaSparsh0001/repos?sort=pushed&per_page=10` (filter out forks unless recently committed by me).
2. For each repo pushed within the lookback window (default: last `7` days, configurable via `--days=7`), fetch real commits via:
   - `GET /repos/{owner}/{repo}/commits?author=KhannaSparsh0001&since={ISO}&per_page=20`
3. For the top commits (e.g., up to 15–20 most recent commits), fetch commit diff stats via:
   - `GET /repos/{owner}/{repo}/commits/{sha}` to extract:
     - `commit.message` (headline + body)
     - `stats.additions`, `stats.deletions`, `stats.total`
     - `files[].filename` (top changed file paths & extensions)
     - `commit.author.date`
4. Support `GITHUB_TOKEN` from `.env` or `process.env.GITHUB_TOKEN` (optional locally, increases rate limit from 60 to 5,000 req/hr) while still working unauthenticated for public repos.

---

### 2. Deterministic Analyzer (`src/analyze.js`)
Transform raw commits and diffs into a **100% factual `factsheet.json`** with zero AI involvement:
- **Commit Classification:** Categorize each commit by conventional prefix (`feat`, `fix`, `perf`, `refactor`, `chore`, `docs`) or verb/file pattern (e.g., `*.rs` → Rust systems, `*.css`/`*.html` → UI/frontend, `*.py` → Python/AI).
- **Cluster by Repo & Workstream:** Group related commits in the same repo so 6 commits to `yantradesk` become one cohesive story with aggregated `+additions / -deletions`, file count, and key commit highlights (never repeat `"Pushed updates to main"`).
- **Lead Story Selection:** Deterministically pick the #1 repo/workstream by impact score (`commits * 3 + log2(additions + deletions + 1)`).
- **Deterministic Broadsheet Copy (Baseline):**
  - Generate a clean deterministic headline, subhead, 2-paragraph lead summary, wire ticker items, and commit ledger directly from the factsheet.
  - This guarantees the generator produces complete, readable output even with `--no-ai` or when no LLM key is configured.
- **Telemetry & Repo Exchange:**
  - Compute active days in window, total commits, total `+lines / -lines`, top language, and top 6 recently pushed repos.

---

### 3. Optional Bounded AI Polish (`src/polish.js`)
Add an optional final-pass writer that **only** polishes prose using `factsheet.json`:
- **Strict Grounding Rule:** The prompt must instruct the model to use **only** facts, repo names, file names, commit messages, and numbers present in `factsheet.json` — never invent features, benchmarks, or repos.
- **What AI Generates:**
  1. `leadHeadline` (punchy newspaper headline, <= 12 words)
  2. `leadSubhead` (1-sentence deck)
  3. `leadParagraphs` (2 natural, readable broadsheet paragraphs summarizing what was actually built/fixed/refactored)
  4. `editorNote` (1 crisp observation about the week's engineering focus)
- **Flags & Fallback:**
  - Support `--no-ai` CLI flag to inspect pure deterministic output side-by-side.
  - If `AI_API_KEY` (e.g., Gemini / OpenAI-compatible) is missing or fails, log a clean notice and fall back to the deterministic baseline without failing the build.

---

### 4. Output Artifacts (`dist/` or root `output/`)
Running `node src/generate.js` should produce:
1. **`factsheet.json`** — raw deterministic metrics, grouped repo clusters, and diff stats (for easy inspection/debugging).
2. **`edition.json`** — final newspaper payload consumed by `me/newspaper.html`:
   ```json
   {
     "generatedAt": "...",
     "mode": "deterministic | deterministic+ai",
     "username": "KhannaSparsh0001",
     "telemetry": { "publicRepos": 0, "commits": 0, "additions": 0, "deletions": 0, "activeDays": 0, "topLanguage": "" },
     "wireItems": [],
     "leadStory": { "repo": "", "repoUrl": "", "headline": "", "subhead": "", "paragraphs": [], "stats": {} },
     "ledger": [],
     "topRepos": []
   }
   ```
3. **`index.html`** — a standalone broadsheet HTML preview rendered from `edition.json` so I can open it locally in a browser immediately.

---

## Deliverables Requested in the `daily` Repo
1. Clean project structure (`package.json`, `src/github.js`, `src/analyze.js`, `src/polish.js`, `src/renderHtml.js`, `src/generate.js`, `.env.example`, `README.md`).
2. Zero external runtime dependencies if possible (Node 20+ native `fetch` + `fs`), or minimal dependencies.
3. CLI commands:
   - `npm run generate -- --no-ai` (pure deterministic run to inspect raw factsheet & baseline prose)
   - `npm run generate` (deterministic + AI polish if API key is set)
4. Unit tests for `src/analyze.js` using mocked GitHub commit/diff fixtures so deterministic grouping, scoring, and fallback copy are verified.
5. **No `.github/workflows/` files yet** — those will be added in a later step once deterministic output quality is verified.
