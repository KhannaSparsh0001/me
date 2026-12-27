# Theme Polish & Readability Fix Plan (Hydrogen Medium)

This 5-phase plan fixes every remaining visual and hydration issue spotted across **Realm Switcher**, **Obsidian RPG Codex**, **HFT Fintech**, **Isometric Studio**, and **Image Thumbnails**. Each phase touches **1–2 files** with exact class names, verification commands, and commit messages so it can be completed cleanly in one turn per phase.

> **Current Verified Profile Data (`data/profile.json`):** `12` projects, `6` skill categories, `61` active skills (`codex`, `fintech`, `studio`, `space`, `win95` are all in `activeThemes`).

---

## Phase 1 — Fix Realm Switcher Readability & Font Isolation (`shared/realm-switcher.js`)
**Fixes Image 2:** On `obsidian-codex.html` (and other retro themes), the Realm Selector list shows unreadable dark-purple `a:visited` text on black and inherits wide pixel fonts that truncate names (`HFT Finte...`, `Isometri...`, `⚔ ... (Current)`).

**Files:**
- `shared/realm-switcher.js`

**Tasks:**
1. Locate the `.chm-item` CSS block (around line `650`).
2. Isolate the modal typography so host-page fonts never leak in:
   - On the modal root / `.chm-item`, explicitly set `font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;`.
3. Force crisp link contrast across all anchor pseudo-states on `.chm-item`:
   - `.chm-item, .chm-item:link, .chm-item:visited { color: #e2e8f0 !important; text-decoration: none !important; }`
   - `.chm-item:hover, .chm-item.active, .chm-item.focused { color: #ffffff !important; background: rgba(255, 255, 255, 0.1) !important; }`
   - `.chm-item-idx, .chm-item-right { color: #94a3b8 !important; font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important; }`
4. Ensure `.chm-item-name` has `color: inherit !important; flex: 1; min-width: 0;` and give the left list column enough width (e.g., `min-width: 280px`) so names like `16-Bit Obsidian RPG` and `Isometric Studio` never collapse into `...`.

**Verification:**
- `node --check shared/realm-switcher.js`
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(realm-switcher): isolate modal font and override dark visited-link colors`

---

## Phase 2 — Clean Up Obsidian Top-Bar Theme-Switch Buttons (`theme/obsidian-codex.html`)
**Fixes Image 1:** The top chrome bar in `theme/obsidian-codex.html` displays hardcoded `PCB BLUEPRINT | PIXEL STUDIO | WIN95` links alongside the floating Realm Switcher orb (`8`).

**Files:**
- `theme/obsidian-codex.html`

**Tasks:**
1. Locate `.browser-right-links` (around lines `940–952` with `PCB BLUEPRINT`, `PIXEL STUDIO`, `WIN95`).
2. Replace those 3 redundant hardcoded links with a clean, single styled **`REALM SWITCHER`** button (or neatly aligned compact pill buttons with consistent padding, `font-family`, and hover states) that invokes the Chameleon Realm Switcher modal (`window.openRealmSwitcher?.()` or clicks `#chameleon-orb-btn`).
3. Ensure `.browser-right-links` does not crowd or overlap the window title/URL bar on narrow screens (`flex-wrap` / `gap: 6px`).

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(obsidian): clean up top-bar theme switcher buttons to avoid redundant links`

---

## Phase 3 — Verify & Fix Obsidian Skills Codex + Artifact Vault Scroll (`theme/obsidian-codex.html`)
**Goal:** Confirm all `6` skill categories (`61` skills) render inside `#obsidian-skill-codex` right below the 5 mastery bars, and all `12` projects scroll cleanly inside the Artifact Vault container.

**Files:**
- `theme/obsidian-codex.html`

**Tasks:**
1. Check `onProfileHydrated` in `theme/obsidian-codex.html` (around lines `2006–2070`) for any runtime error or early return that could stop `#obsidian-skill-codex` from rendering (e.g., check selector `.col-skills-arsenal .beveled-box` and script load order relative to `shared/hydrator.js`).
2. Ensure `#obsidian-skill-codex` is created **outside** any `if (allCards.length)` guard so it always renders whenever `p.skills` or `p.skillsList` is populated.
3. Style `#obsidian-skill-codex` with crisp gold/amber category headers, readable sans/mono body text (so 61 skills stay legible instead of huge pixel letters!), and a matching dark/gold scrollbar (`max-height: 220px; overflow-y: auto;`).
4. Verify `[data-profile-container="projects"]` has `max-height: 60vh; overflow-y: auto; padding-right: 6px;` and a custom dark/gold scrollbar so only the projects list scrolls.
5. Make sure `window.SPARSH_HYDRATOR` is checked safely and any existing project count / weight header reflects `matchingProj.length` (`ARTIFACT VAULT // 12 PROJECTS`).

**Verification:**
- `node scripts/verify-themes.js`
- Verify inline `<script>` runs cleanly against `data/profile.json` via a quick Node check (or browser reload with DevTools Console showing 0 errors).

**Suggested Commit:**
`fix(obsidian): guarantee Passive Perks Codex and scrollable Artifact Vault render reliably`

---

## Phase 4 — Finalize Fintech Compact Order-Book & Isometric Studio Hydration (`theme/modern-fintech.html`, `css/fintech.css`, `theme/isometric-studio.html`)
**Goal:** Confirm the compact order-book blotter (`12` projects) in Fintech and all 4 nodes (`Projects`, `Experience`, `Skills`, `Summary`) in Isometric Studio render cleanly without layout overflow.

**Files:**
- `theme/modern-fintech.html`
- `css/fintech.css`
- `theme/isometric-studio.html`

**Tasks:**
1. In `theme/modern-fintech.html` + `css/fintech.css`:
   - Confirm `.orders-grid.compact-orderbook` renders **every** project as a crisp 1-line row (zero clipped text, clean `▾` expand indicator, and `ALL (12)` count matches `p.projects.filter(matches).length`).
   - Make sure clicking a row expands/collapses `.order-row-details` smoothly without breaking category filter tabs (`ALL`, `FEATURED`, `AI`, `IOT`, `WEB / DATA`).
   - Check that `css/fintech.css` `.orders-grid.compact-orderbook` overrides any earlier `display: grid` rule cleanly (increase specificity if needed).
2. In `theme/isometric-studio.html`:
   - Confirm `nodeData[1]` renders all `12` projects from `data/profile.json` (not old fallback items) with `MONITORS // FLAGSHIP PROJECTS (12)`.
   - Confirm `nodeData[3]` renders `6` clean category cards totaling `61` skills (not one flat wall).
   - Confirm `nodeData[4]` renders `p.summary` via `md(p.summary || '', true)` (no raw `**bold**` asterisks).
   - Confirm `selectNode()` tracks `activeNode` accurately (check if `activeNode` is declared in scope before referencing `typeof activeNode !== 'undefined'`).

**Verification:**
- `node scripts/verify-themes.js`

**Suggested Commit:**
`fix(themes): verify and harden Fintech compact orderbook and Isometric node hydration`

---

## Phase 5 — Image Thumbnail Polish & Live Browser Smoke Test (`shared/hydrator.js`)
**Goal:** Ensure wide/text-heavy images look sharp and readable across **Space**, **Win95**, **Isometric**, and **Obsidian**, then run a live browser verification across all 4 themes.

**Files:**
- `shared/hydrator.js`

**Tasks:**
1. Review `renderItemImagesHtml(item, theme)` in `shared/hydrator.js`:
   - Wrap each thumbnail in a neat small media card (`display:inline-flex; flex-direction:column; gap:3px; max-width:220px;`) with `height: 96px; width: auto; max-width: 210px; object-fit: contain;` inside a crisp dark framed container, plus a tiny `🔍` / caption label when `img.caption` is set.
   - Ensure clicking any thumbnail opens `#sparsh-hydrator-lightbox` cleanly and `Esc` closes it.
2. Run a live local server check (`studio-server.js` or static HTTP server) and open all 4 themes to visually confirm:
   - `theme/obsidian-codex.html`: top-bar switcher buttons clean, Realm Switcher modal legible (no purple text / truncation), 5 mastery bars + 61-skill Codex visible, Artifact Vault scrolls independently.
   - `theme/modern-fintech.html`: compact orderbook blotter shows 12 expandable rows with zero giant page scroll.
   - `theme/isometric-studio.html`: Node 1 shows 12 projects, Node 3 shows 6 grouped skill categories, Node 4 shows rendered bold Markdown summary.
   - `theme/space-theme.html` & `index.html`: OSCI image thumbnail is legible, uncropped, and zooms cleanly.

**Verification:**
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`
- Zero console errors in browser DevTools across all 4 themes.

**Suggested Commit:**
`polish(hydrator): frame opt-in image thumbnails with captions and verify themes live`

---

## Summary Table

| Phase | Target | Primary File(s) |
|---|---|---|
| **1** | Fix unreadable purple/pixel Realm Switcher modal (`Image 2`) | `shared/realm-switcher.js` |
| **2** | Clean up Obsidian top-bar theme-switch buttons (`Image 1`) | `theme/obsidian-codex.html` |
| **3** | Verify/harden Obsidian Skills Codex (61 skills) + Artifact Vault scroll | `theme/obsidian-codex.html` |
| **4** | Verify/harden Fintech compact orderbook + Isometric 4-node hydration | `theme/modern-fintech.html`, `css/fintech.css`, `theme/isometric-studio.html` |
| **5** | Polish image thumbnail cards + live browser smoke test | `shared/hydrator.js` |
