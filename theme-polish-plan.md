# Theme Polish, Universal Internal Scroll & Hydrator Plan (Hydrogen Medium)

This **8-phase plan** fixes every remaining visual/hydration issue (**Realm Switcher**, **Obsidian**, **Fintech**, **Isometric**, **Image Thumbnails**), rolls out **internal container scrolling** across **all active and inactive themes** (`projects`, `experience`, `skills`, and custom sections), adds a **Scrollable Section checkbox** in Studio, and hardens `shared/hydrator.js`.

> **Design Principle:** Centralize internal container scrolling in **`shared/hydrator.js`** (`.sparsh-scroll-box`) driven by `data-section` / `data-scrollable` and `themeConfigs[theme].scrollableSections`, rather than scattering brittle one-off inline CSS across 18 files. Every theme **except print-first `resume.html`** participates cleanly.

> **Current Verified Profile Data (`data/profile.json`):** `12` projects, `6` skill categories, `61` active skills (`codex`, `fintech`, `studio`, `space`, `win95` are all enabled in `activeThemes`).

---

## Phase 1 — Fix Realm Switcher Readability & Font Isolation (`shared/realm-switcher.js`)
**Fixes Image 2:** On `obsidian-codex.html` (and other retro themes), the Realm Selector list shows unreadable dark-purple `a:visited` text on black and inherits wide pixel fonts that truncate names (`HFT Finte...`, `Isometri...`, `⚔ ... (Current)`).

**Files:**
- `shared/realm-switcher.js`

**Tasks:**
1. Locate the `.chm-item` CSS block (around line `650`).
2. Explicitly isolate modal typography so host-page fonts never leak in:
   - Set `font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;` on the modal container / `.chm-item`.
3. Force crisp link contrast across all pseudo-states:
   - `.chm-item, .chm-item:link, .chm-item:visited { color: #e2e8f0 !important; text-decoration: none !important; }`
   - `.chm-item:hover, .chm-item.active, .chm-item.focused { color: #ffffff !important; background: rgba(255, 255, 255, 0.1) !important; }`
   - `.chm-item-idx, .chm-item-right { color: #94a3b8 !important; font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important; }`
4. Ensure `.chm-item-name` has `color: inherit !important; flex: 1; min-width: 0;` and give the list column comfortable width (`min-width: 280px`) so names don't collapse into `...`.

**Verification:**
- `node --check shared/realm-switcher.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(realm-switcher): isolate modal font and override dark visited-link colors (Phase 1)`

---

## Phase 2 — Clean Up Obsidian Top-Bar Theme-Switch Buttons (`theme/obsidian-codex.html`)
**Fixes Image 1:** The top chrome bar in `theme/obsidian-codex.html` displays redundant hardcoded `PCB BLUEPRINT | PIXEL STUDIO | WIN95` links alongside the floating Realm Switcher orb (`8`).

**Files:**
- `theme/obsidian-codex.html`

**Tasks:**
1. Locate `.browser-right-links` (around lines `940–952` containing `PCB BLUEPRINT`, `PIXEL STUDIO`, `WIN95`).
2. Replace those 3 redundant links with a single crisp, aligned **`SWITCH REALM`** button that opens the Chameleon Realm Switcher modal (`window.openRealmSwitcher?.()` or clicks the floating orb button).
3. Ensure `.browser-right-links` stays tidy and non-overlapping at narrow widths (`gap: 6px; flex-wrap: wrap;`).

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(obsidian): replace redundant top-bar theme links with clean Realm Switcher button (Phase 2)`

---

## Phase 3 — Upgrade `shared/hydrator.js`: Universal Internal Scroll, Error Boundary & Framed Thumbnails (`shared/hydrator.js`)
**Goal:** Make `shared/hydrator.js` the single clean engine that applies internal container scroll across themes, safely isolates theme hooks, and renders crisp uncropped image thumbnails.

**Files:**
- `shared/hydrator.js`

**Tasks:**
1. **Inject Shared Scroll CSS Once (`injectHydratorStyles()`):**
   - Add `<style id="sparsh-hydrator-styles">` defining `.sparsh-scroll-box`:
     - `max-height: var(--sparsh-scroll-max, 58vh);`
     - `overflow-y: auto; overflow-x: hidden; padding-right: 6px;`
     - Clean thin scrollbar (`scrollbar-width: thin; scrollbar-color: rgba(148,163,184,0.45) transparent;` plus `::-webkit-scrollbar` rules).
2. **Add Universal `applyInternalScroll(theme, data)`:**
   - **Never** apply to `resume` (`resume.html` must remain full-height for ATS/PDF printing).
   - Default scrollable core sections: `['projects', 'experience', 'skills']` (unless explicitly listed in `themeConfigs[theme].nonScrollableSections`).
   - Also apply `.sparsh-scroll-box` to any element with `data-scrollable="true"` **or** any custom section (`[data-section="<cs.id>"]`) where `cs.scrollable === true` in `data.profile.customSections` (or listed in `themeConfigs[theme].scrollableSections`).
   - Prefer applying `.sparsh-scroll-box` to the inner `[data-profile-container="<sec>"]` when present so the section header/title stays fixed above the scrolling items!
3. **Wrap `window.onProfileHydrated` in `try/catch`:**
   - Log a clear `[Hydrator] onProfileHydrated error in '${theme}':` warning on failure instead of aborting custom sections, image rendering, or internal scroll setup.
4. **Polish `renderItemImagesHtml(item, theme)`:**
   - Frame each thumbnail inside a neat small card (`display:inline-flex; flex-direction:column; gap:3px; max-width:220px;`) with `height: 96px; width: auto; max-width: 210px; object-fit: contain; background: rgba(4,8,16,0.65); padding: 4px; border-radius: 8px;`, plus optional tiny caption label below when `img.caption` exists.
   - Keep `#sparsh-hydrator-lightbox` zoom + `Esc` close intact.
5. **Re-run safe `applyInternalScroll()` after `onProfileHydrated` and custom section injection.**

**Verification:**
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(hydrator): add universal .sparsh-scroll-box engine, error boundary, and framed thumbnails (Phase 3)`

---

## Phase 4 — Studio "Scrollable Section" Checkbox & Theme Injection Support (`studio.html`, `js/studio-app.js`, `studio-server.js`)
**Goal:** Give the user explicit control in Studio to mark any newly added custom section (or theme section) as internally scrollable, and propagate that contract when injecting sections into themes.

**Files:**
- `studio.html`
- `js/studio-app.js`
- `studio-server.js`

**Tasks:**
1. **`studio.html` (`#card-custom-sections`):**
   - Add a clean checkbox **`#cs-scrollable`** labeled: `"Internal container scroll (fixed height — scrolls inside section)"` (default **checked** or user-selectable).
2. **`js/studio-app.js`:**
   - Persist `scrollable: Boolean(document.getElementById('cs-scrollable')?.checked)` on every custom section in `saveCustomSection()`, restore it in `editCustomSection()`, and reset it in `resetCustomSectionForm()`.
   - Show a compact `Scrollable` pill badge on scrollable custom sections in `renderCustomSectionsList()`.
   - Add a per-section **Scroll toggle button** on each row of `#theme-sections-container` in `renderThemeSectionReorder()` updating `themeConfigs[themeId].scrollableSections` / `nonScrollableSections`.
   - Include `scrollable` / `scrollableSections` / `nonScrollableSections` in `scheduleStudioDraftSave()` and `generateDiffSummary()`.
3. **`studio-server.js` (`injectThemeSection()`):**
   - When injecting a new custom section container into any theme (active or inactive), check `cs.scrollable`: if true, include `data-scrollable="true"` and class `sparsh-scroll-box` on the injected inner container alongside `data-section="${secId}"`.

**Verification:**
- `node --check js/studio-app.js; node --check studio-server.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(studio): add internal scroll checkbox for custom sections and per-theme scroll toggles (Phase 4)`

---

## Phase 5 — Verify & Polish Obsidian RPG Codex (`theme/obsidian-codex.html`)
**Goal:** Confirm all `6` skill categories (`61` skills) render inside `#obsidian-skill-codex` below the 5 mastery bars, and all `12` projects, experience, and skills scroll cleanly inside RPG-styled containers.

**Files:**
- `theme/obsidian-codex.html`

**Tasks:**
1. Inspect `onProfileHydrated` (around lines `2006–2070`) and guarantee `#obsidian-skill-codex` renders whenever `p.skills` or `p.skillsList` is populated (outside any `if (allCards.length)` guard).
2. Style `#obsidian-skill-codex` with crisp gold/amber headers, readable sans/mono font (avoid wide pixel wrapping on 61 items), and matching dark/gold scrollbar.
3. Update the Artifact Vault header count dynamically (`ARTIFACT VAULT // ${matchingProj.length} PROJECTS`).
4. Ensure `[data-profile-container="projects"]`, `[data-profile-container="experience"]`, and `#obsidian-skill-codex` use `.sparsh-scroll-box` with `--sparsh-scroll-max` tuned to fit the Obsidian frame cleanly.

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(obsidian): harden Passive Perks Codex and internal scroll across RPG vaults (Phase 5)`

---

## Phase 6 — Finalize Fintech Compact Order-Book & Isometric Studio (`theme/modern-fintech.html`, `css/fintech.css`, `theme/isometric-studio.html`)
**Goal:** Confirm Fintech's `12` compact expandable rows + Experience + Skills scroll cleanly without vertical bloat, and confirm all 4 Isometric nodes (`Projects`, `Experience`, `Skills`, `Summary`) render accurately.

**Files:**
- `theme/modern-fintech.html`
- `css/fintech.css`
- `theme/isometric-studio.html`

**Tasks:**
1. **`theme/modern-fintech.html` & `css/fintech.css`:**
   - Ensure `.orders-grid.compact-orderbook` cleanly overrides any earlier `display: grid` rule so all `12` projects render as crisp 1-line click-to-expand rows inside an internal scroll container.
   - Verify filter tabs (`ALL (12)`, `FEATURED`, `AI`, `IOT`, `WEB / DATA`) work seamlessly with row expansion.
   - Ensure `#ledger` (Experience) and `#allocation` (Skills) cooperate cleanly with `.sparsh-scroll-box`.
2. **`theme/isometric-studio.html`:**
   - Verify `nodeData[1]` renders all `12` projects (`MONITORS // FLAGSHIP PROJECTS (12)`), `nodeData[3]` renders `6` grouped skill category cards (`61` total), and `nodeData[4]` renders `p.summary` via `md(...)` (no raw `**bold**`).
   - Verify `activeNode` tracking inside `selectNode()` so hydrating refreshes the currently open panel cleanly.
   - Ensure `#node-body` keeps clean internal scroll styling (`overflow-y: auto;`).

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(themes): finalize Fintech compact orderbook and Isometric 4-node hydration (Phase 6)`

---

## Phase 7 — Audit & Align Internal Scroll Across All Remaining Active & Inactive Themes
**Goal:** Bring **every remaining theme** (both active and inactive, except print-first `resume.html`) onto the exact same `data-section` + `.sparsh-scroll-box` contract so `projects`, `experience`, `skills`, and newly injected custom sections scroll internally everywhere.

**Files (split into two small sub-passes if preferred):**
- **Sub-pass 7A (Active + Core):** `index.html`, `theme/space-theme.html`, `theme/terminal.html`, `theme/neural.html`
- **Sub-pass 7B (Legacy Inactive + Newly Discovered):**
  - `newspaper.html`, `theme/arcade.html`, `theme/hacker-news.html`, `theme/jyotish-ephemeris.html`, `theme/false-theme.html`
  - `theme/blueprint-pcb.html`, `theme/pcb-schematic.html`, `theme/interstellar-flight-deck.html`, `theme/interstellar-transit-hud.html`, `theme/shokkenki.html`

**Tasks:**
1. Confirm each theme has `data-section="projects"`, `data-section="experience"`, and `data-section="skills"` (and `data-profile-container="..."` where applicable) so `shared/hydrator.js` automatically applies `.sparsh-scroll-box` to the inner list while keeping section headers visible.
2. Add/adjust `--sparsh-scroll-max` where a theme uses a tighter card height (e.g., `46vh` or `52vh`) and verify custom sections injected by Studio (`<!-- STUDIO:SECTIONS -->` / `data-scrollable="true"`) inherit `.sparsh-scroll-box` seamlessly.
3. Keep `resume.html` unclipped (no internal scroll).

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`feat(themes): align internal container scroll contract across all active and inactive themes (Phase 7)`

---

## Phase 8 — Final Automated Check & Live Browser Smoke Test
**Goal:** Verify everything end-to-end with zero console errors before calling it done.

**Tasks:**
1. Run `node scripts/verify-themes.js` + `node --check` on `shared/hydrator.js`, `shared/realm-switcher.js`, `js/studio-app.js`, and `studio-server.js`.
2. Start `node studio-server.js` locally and inspect live in a browser:
   - **Studio:** create a test custom section with **`Internal container scroll`** checked, confirm `data/profile.json` records `scrollable: true`, and toggle per-theme scroll on `#theme-sections-container`.
   - **`theme/obsidian-codex.html`:** clean top-bar switcher button, readable Realm Switcher modal (no purple text / truncation), 5 mastery bars + 61-skill Codex, scrollable Artifact Vault (12 projects).
   - **`theme/modern-fintech.html`:** 12 compact expandable orderbook rows scrolling cleanly.
   - **`theme/isometric-studio.html`:** Node 1 (12 projects), Node 3 (6 grouped skill categories), Node 4 (formatted bold Markdown summary).
   - **`theme/space-theme.html` & `index.html`:** OSCI image thumbnail framed, legible, and zooms cleanly via lightbox.

**Suggested Commit:**
`chore(themes): complete Phase 8 audit and live verification`

---

## Summary Table

| Phase | Target | Primary File(s) |
|---|---|---|
| **1** | Fix unreadable purple/pixel Realm Switcher modal (`Image 2`) | `shared/realm-switcher.js` |
| **2** | Clean up Obsidian top-bar theme-switch buttons (`Image 1`) | `theme/obsidian-codex.html` |
| **3** | Hydrator upgrade: `.sparsh-scroll-box` engine, error boundary, framed thumbnails | `shared/hydrator.js` |
| **4** | Studio "Internal container scroll" checkbox + per-theme scroll toggles + injection | `studio.html`, `js/studio-app.js`, `studio-server.js` |
| **5** | Obsidian Skills Codex (61 skills) + Artifact Vault scroll | `theme/obsidian-codex.html` |
| **6** | Fintech compact orderbook + Isometric 4-node hydration | `theme/modern-fintech.html`, `css/fintech.css`, `theme/isometric-studio.html` |
| **7** | Internal container scroll contract across remaining active & inactive themes | 14 theme HTML files (7A + 7B) |
| **8** | Automated checks + live browser verification | All above |
