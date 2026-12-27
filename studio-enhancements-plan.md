# SPARSH Studio Enhancements — Multi-Phase Implementation Plan

This 7-phase plan resolves all 7 Studio flaws and enhancement requests cleanly. Each phase is intentionally small (**1–3 files max**), uses existing repo conventions, and includes exact verification commands and a commit message so each phase can be executed independently in one turn.

> **Guiding Rule:** Do not break `data/profile.json` compatibility with existing themes or `scripts/verify-themes.js`. Always run `node --check` on edited JS files and `node scripts/verify-themes.js` before finishing each phase.

---

## Phase 1 — Bulk Comma-Separated Skill Entry (`js/studio-app.js`, `studio.html`)
**Goal:** Allow adding multiple skills at once separated by commas (e.g. `Python, Rust, Docker`).

**Files:**
- `js/studio-app.js`
- `studio.html`

**Tasks:**
1. Update `#new-skill-input` placeholder in `studio.html` to:
   `"Type skills separated by commas (e.g. PyTorch, MicroPython, Kafka)..."`
2. Update `addCustomSkill()` in `js/studio-app.js`:
   - Split `input.value` on `,` (and `\n` if pasted).
   - Trim each token and drop empty strings.
   - Deduplicate case-insensitively against **both** `state.profile.skillsList` and `state.profile.stashedSkills`.
   - Push new skills to `state.profile.skillsList` and keep `state.profile.skills` categories synchronized if present (in Phase 4 this connects directly to skill headers).
   - Show a clear snackbar count: e.g. `Added 3 skills (1 duplicate skipped).`
3. Keep `toggleInlineSkillInput(false)` behavior intact and trigger `scheduleStudioDraftSave()`.

**Verification:**
- `node --check js/studio-app.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): support comma-separated bulk skill entry (Phase 1)`

---

## Phase 2 — Permanent Skill Deletion: Trash Can Dropzone + Multi-Select Modal (`studio.html`, `js/studio-app.js`)
**Goal:** Distinguish **stashing** (hiding from live profile) from **permanent deletion** (removing typos/obsolete skills completely from Studio and `data/profile.json`).

**Files:**
- `studio.html`
- `js/studio-app.js`

**Tasks:**
1. In `studio.html` inside `#tab-content-skills`, add a **Trash Can control (`#skills-trash-zone`)**:
   - Styled as a compact dashed/outlined pill button with a `delete_forever` Material icon (`Trash / Delete Skills`).
   - Acts as a **drag-and-drop target** (`ondragover`, `ondragleave`, `ondrop="handleSkillTrashDrop(event)"`).
   - **Clicking** `#skills-trash-zone` opens `#skills-delete-modal` (multi-select dialog).
2. Add `#skills-delete-modal` in `studio.html`:
   - Lists **Stashed Skills** (checked/grouped separately at top since they are the most common cleanup target) and **Active Skills**.
   - Includes `Select All Stashed`, `Clear`, `Cancel`, and `Delete Selected` buttons.
3. In `js/studio-app.js`:
   - Make active and stashed skill pills draggable (`draggable="true"`, `ondragstart="handleSkillDragStart(event, bucket, idx)"`).
   - Implement `handleSkillTrashDrop(event)` to permanently remove the dropped skill from `skillsList` or `stashedSkills` (and any category entry in `skills[]`).
   - Implement `openSkillsDeleteModal()`, `closeSkillsDeleteModal()`, `confirmPermanentSkillDelete()`.
   - Store the last deleted batch in `lastDeletedSkillsUndo` and show a snackbar with a one-click **Undo** option (or restore helper).

**Verification:**
- `node --check js/studio-app.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): add permanent skill deletion trash dropzone and multi-select modal (Phase 2)`

---

## Phase 3 — Rich Markdown Editor on Professional Summary & Prose Fields (`studio.html`, `js/studio-app.js`, `shared/hydrator.js`)
**Goal:** Give Professional Summary (`#prof-summary`) the same formatting toolbar (`**bold**`, `*italic*`, `<u>underline</u>`, `` `code` ``, links) that Projects and Experience already have, and render it safely across themes.

**Files:**
- `studio.html`
- `js/studio-app.js`
- `shared/hydrator.js`

**Tasks:**
1. In `studio.html` (`#tab-content-identity`), replace the plain `<textarea id="prof-summary">` with a container `<div id="prof-summary-editor-slot"></div>`.
2. In `js/studio-app.js`:
   - Render `renderMarkdownEditorHtml({ id: 'prof-summary', value: p.summary || '', placeholder: '...', rows: 4, disabled: false, onchangeAttr: "state.profile.summary = this.value; scheduleStudioDraftSave();" })` into `#prof-summary-editor-slot` during `populateForm()`.
   - Keep `collectFormData()` reading `document.getElementById('prof-summary')?.value || ''` safely.
3. In `shared/hydrator.js`:
   - For `[data-profile="summary"]`, render formatted Markdown using `renderRichMarkdown(p.summary || '', true)` (via `.innerHTML`) instead of raw `.textContent` so `**bold**` / `<u>` / links display cleanly instead of literal asterisks.
   - Keep `escapeHtml` protection inside `renderRichMarkdown`.

**Verification:**
- `node --check js/studio-app.js; node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): upgrade Professional Summary to Markdown editor and hydrate formatting (Phase 3)`

---

## Phase 4 — Reordering Projects & Work Experience (`js/studio-app.js`)
**Goal:** Allow reordering Projects and Work Experience cards up/down cleanly using the same visual pattern as the Realm Switcher and Section Hierarchy editor.

**Files:**
- `js/studio-app.js`

**Tasks:**
1. Add `moveProject(idx, direction)` and `moveExperience(idx, direction)` helpers (swapping adjacent array entries in `state.profile.projects` / `state.profile.experience`, re-rendering, calling `scheduleStudioDraftSave()`, and showing a brief snackbar).
2. Add compact `↑` / `↓` buttons and a position badge (`#1`, `#2`, …) in the header action row of both `renderProjects()` and `renderExperience()` (disable `↑` at index `0` and `↓` at `length - 1`; respect `proj.locked` for Projects).
3. Add a lightweight **Compact Reorder View** toggle button on the Projects and Experience tabs (or inside the card header area) so users can collapse tall form cards into slim single-line rows when reordering many items, plus wire `.realm-drag-handle` (`⠿`) drag-and-drop if clean.

**Verification:**
- `node --check js/studio-app.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): add reorder controls and compact view for Projects and Experience (Phase 4)`

---

## Phase 5 — Skill Category Headers UI & Compact Grouped Display (`studio.html`, `js/studio-app.js`, `resume.html` / `studio-server.js`)
**Goal:** Eliminate the ugly 20-line single vertical bullet list (`Core Stack`) by introducing editable **Skill Category Headers** in Studio while keeping flat `skillsList[]` automatically derived for tickers and graphs.

**Files:**
- `studio.html`
- `js/studio-app.js`
- `studio-server.js` *(for `resume.html` baking)*

**Tasks:**
1. Define/standardize `state.profile.skills` as an array of `{ category: string, items: string[] }` (migrating any existing flat `skillsList` items cleanly into an editable default group such as `"Core Stack"` when categories are empty).
2. Add a **Skill Categories Editor** inside `#tab-content-skills`:
   - **`+ Add Category Header`** button (creates a new group with editable header name, e.g., `AI & Agentic Systems`, `Backend & APIs`, `Frontend`, `Tools & Leadership`).
   - Rename, reorder (`↑`/`↓`), and delete category headers (deleting a header offers moving its pills to Stashed rather than silently losing them).
   - Allow adding comma-separated skills directly into a chosen category (or dragging pills between headers).
   - Auto-sync flat `state.profile.skillsList[]` from all active category items whenever categories/skills change (so `modern-fintech.html`, `neural.html`, and `stashedSkills` keep working seamlessly).
3. Update `studio-server.js` (`bakeThemeHtmlFiles` for `resume.html`):
   - Render each category as a **compact inline row**: `<strong>AI &amp; ML:</strong> LangGraph, Python, Stateful RAG` (instead of a tall single-column `<ul>`!).
   - Keep zero-JS ATS compatibility.

**Verification:**
- `node --check js/studio-app.js; node --check studio-server.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): add editable Skill Category Headers and compact grouped resume output (Phase 5)`

---

## Phase 6 — In-Studio "Erase & Reset" With Timestamped Snapshots & Restore (`studio-server.js`, `studio.html`, `js/studio-app.js`)
**Goal:** Move `scripts/reset-profile.js` directly into Studio with **timestamped snapshots** in `data/snapshots/` so users can safely wipe everything or roll back to any previous state in one click.

**Files:**
- `studio-server.js`
- `studio.html`
- `js/studio-app.js`

**Tasks:**
1. In `studio-server.js`, add 3 local API endpoints (using built-in `fs` + `path`, rejecting path traversal `..`):
   - `GET /api/snapshots`: lists saved JSON files inside `data/snapshots/` (sorted newest first, returning `{ id, filename, createdAt, size }`).
   - `POST /api/reset-profile`:
     - Ensures `data/snapshots/` exists (`fs.mkdirSync(..., { recursive: true })`).
     - Copies current `data/profile.json` into `data/snapshots/profile-<ISO-timestamp>.json`.
     - Resets collections (`summary`, `themeOverrides`, `skills`, `skillsList`, `stashedSkills`, `projects`, `experience`, `education`, `achievements`, `customSections`) while preserving `activeThemes`, identity basics, `contact`, `themeConfigs`, and `realmSwitcher`.
     - Optionally re-bakes `resume.html` from the clean baseline.
     - Returns `{ ok: true, snapshot, state }`.
   - `POST /api/restore-snapshot`: accepts `{ filename }`, validates it matches a file inside `data/snapshots/`, saves a safety snapshot of current `profile.json`, restores the selected snapshot to `data/profile.json`, re-bakes `resume.html`, and returns `{ ok: true, state }`.
2. In `studio.html` (under **Themes Checklist** or a collapsible **Snapshots & Reset** card at the bottom of **Identity & Contact**):
   - **`Erase All Content & Reset`** button (red outlined danger button with confirmation modal explaining a snapshot is automatically saved first).
   - **Snapshots List** showing timestamped backups with one-click **`Restore`** buttons and a refresh icon.
3. In `js/studio-app.js`:
   - Wire `loadSnapshotsList()`, `confirmResetProfile()`, and `restoreSnapshot(filename)`.
   - After reset or restore, update `state`, `initialSnapshot`, clear `SPARSH_STUDIO_DRAFT_V1` via `clearStudioDraft()`, and re-populate all Studio tabs.

**Verification:**
- `node --check studio-server.js; node --check js/studio-app.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): add in-app Erase & Reset and timestamped snapshot restore (Phase 6)`

---

## Phase 7 — Opt-In Image Galleries for Selected Visual Themes (`theme/isometric-studio.html`, `theme/obsidian-codex.html`, `theme/space-theme.html`, `index.html`)
**Goal:** Enable per-image `targetThemes`-filtered screenshots strictly on visual themes where images enhance the experience, leaving text/HUD-first themes (`terminal`, `hn`, `fintech`, `resume`) crisp and uncluttered.

**Files:** *(pick 2 per sub-pass if desired)*
- `theme/isometric-studio.html`
- `theme/obsidian-codex.html`
- `theme/space-theme.html`
- `index.html`

**Tasks:**
1. Reuse the same `targetThemes` filtering + `../` prefix rule already working in `theme/neural.html` and `shared/hydrator.js`:
   - Show attached `proj.images` / `exp.images` **only inside detail/inspection views** (monitor modal in `isometric-studio.html`, quest/artifact panel in `obsidian-codex.html`, mission card/modal in `space-theme.html`, Netscape detail slot in `index.html`).
   - Clickable thumbnail → lightweight lightbox or full-size preview with caption and `Esc` to close.
   - Skip rendering completely when an item has zero matching images for that theme.
2. Do **not** inject images into `terminal.html`, `hacker-news.html`, `modern-fintech.html`, or `resume.html`.

**Verification:**
- `node scripts/verify-themes.js`
- Confirm zero `<section>`/`<div>` tags in `<head>` and valid inline `<script>` syntax across all edited theme files.

**Suggested Commit:**
`feat(themes): add opt-in targetThemes image previews to visual themes (Phase 7)`

---

## Phase Summary Table

| Phase | Enhancement | Files |
|---|---|---|
| **1** | Comma-separated bulk skill entry | `js/studio-app.js`, `studio.html` |
| **2** | Trash Can dropzone + multi-select permanent skill deletion | `studio.html`, `js/studio-app.js` |
| **3** | Rich Markdown editor on Professional Summary + hydrated rendering | `studio.html`, `js/studio-app.js`, `shared/hydrator.js` |
| **4** | Reorder Projects & Experience (`↑`/`↓` + compact reorder view) | `js/studio-app.js` |
| **5** | Editable Skill Category Headers + compact grouped resume output | `studio.html`, `js/studio-app.js`, `studio-server.js` |
| **6** | In-Studio Erase & Reset + `data/snapshots/` restore UI | `studio-server.js`, `studio.html`, `js/studio-app.js` |
| **7** | Opt-in image previews on visual themes (`isometric`, `codex`, `space`, `win95`) | 4 theme HTML files |
