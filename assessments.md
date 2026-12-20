# SPARSH OS — Project, Themes & Studio Assessment

*Saved: 2026-12-20*

---

## 1. Overall Project Assessment

Most developer portfolios are a predictable Next.js/Tailwind template with three project cards. **SPARSH OS** is genuinely rare because it is a **zero-framework browser OS** with real depth across systems, UI, gaming, and creative tools:

- **Windows 95 Desktop Shell (`index.html`, `shared/windowManager.js`, `shared/appRegistry.js`):** Draggable windows, process lifecycle, searchable **Program Manager** (`#app-launcher`), and curated `#quick-launch` dock.
- **Native Browser 3D & WASM Gaming:** **LibreQuake** (WebGL + `touchHUD` dual-stick with dynamic ghost move stick, 360° Sprint Ring, subtle right-stick resting opacity, nonlinear aim curve, edge-turn assist, optional gyroscope, owned-weapon radial wheel, top-left `[ ‹ WPN › ]` sprite slider, and left-stick menu navigation) plus **DOOM** & **Wolf3D** (JS-DOS WASM + upgraded `shared/retroTouchPad.js`).
- **Creative & Interactive Apps:** **SPARSH OS Creative Studio** (layer-based pixel-art editor), **SPARSH OS Music Studio** (Web Audio API tracker/mini-DAW with mobile tabs), **OS History Museum** (10 eras, 1971–2026, Compare mode, Lineage tree, Passport), and **Daily Commit** (live GitHub broadsheet).
- **Single Source of Truth:** `data/profile.json` (~19 KB) hydrated across realms via `shared/hydrator.js`.

---

## 2. Themes Assessment (`theme/` — 15 HTML Files)

Current files in `theme/`:
- `arcade.html`, `blueprint-pcb.html`, `false-theme.html`, `hacker-news.html`, `interstellar-flight-deck.html`, `interstellar-transit-hud.html`, `isometric-studio.html`, `jyotish-ephemeris.html`, `modern-fintech.html`, `neural.html`, `obsidian-codex.html`, `pcb-schematic.html`, `shokkenki.html`, `space-theme.html`, `terminal.html`.

**Takeaway:**
- The **Multiverse** concept is strong, but **15 themes** introduces overlap (`blueprint-pcb.html` vs `pcb-schematic.html`, `space-theme.html` vs `interstellar-flight-deck.html` vs `interstellar-transit-hud.html`, plus `false-theme.html`).
- **Recommendation:** Highlight the **4 Flagships** (`index.html`, `resume.html`, `theme/terminal.html`, `theme/space-theme.html`) + **3–4 strongest alternates** (`newspaper.html`, `modern-fintech.html`, `hacker-news.html`, `isometric-studio.html` / `arcade.html`), and move experimental/duplicate themes behind a "Lab / Archive" toggle so visitors always hit flagship-grade quality.

---

## 3. `studio.html` Assessment & Nuance on Strict Themes

`studio.html` (~58 KB) is a smart backstage CMS/cockpit backed by a local API and `data/profile.json`.

### Does the "minor change → big disruption" concern still hold if themes are strict?
**Partially — less than for a dynamic CMS, but not zero:**
- Because your themes are meant to be **strict and visually frozen** once built, you won't constantly break them during normal content edits (updating project titles, descriptions, links, or experience inside `data/profile.json` is safe).
- Where fragility *still* shows up:
  1. **When adding a brand-new theme** (or renaming/restructuring an existing theme file): if the file doesn't follow the exact `:root` token format, `<title>` pattern, or `data-profile-container` contract, the Single Theme Editor breaks or shows empty sections.
  2. **Monolithic maintenance inside `studio.html`:** All UI, state, parsing, preview logic, and API calls live in one ~58 KB file, making even small feature additions (like images) harder to test and debug.

So you don't need to rewrite themes to be "flexible" — keeping them strict is actually a *good* design choice. What helps is a tiny **contract check** inside Studio (`Re-Scan Themes`) rather than loosening the themes themselves.

---

## 4. Recommended Changes for `studio.html` (No Code Changes Yet)

### A. Images Inside Sections *(Requested Feature)*
Right now `shared/hydrator.js` has **zero** image/media/screenshot handling for project or section cards. A clean, non-destructive way to add it:

1. **Data Schema (`data/profile.json`):**
   Add an optional `media` / `images` array (or `image` field) to each project/experience item so existing themes ignore it harmlessly unless they opt in:
   ```json
   "images": [
     { "src": "assets/media/blinky-demo.png", "alt": "Blinky HUD preview", "caption": "Live agent UI" }
   ]
   ```
2. **Studio UI (`studio.html`):**
   - Add an **Images / Media** subsection inside each Project (and optionally Experience / About) card editor.
   - Support **two input modes:**
     - **Path / URL input** (fast, works everywhere, e.g. `assets/media/foo.png` or external URL).
     - **Local file upload / dropzone** via the Studio local API (saves the image into `assets/media/` and writes the relative path into `data/profile.json`).
   - Show a compact **thumbnail preview strip**, `alt` text input, optional `caption`, **reorder (`←`/`→`)**, and **remove** buttons.
3. **Safe Rendering (`shared/hydrator.js`):**
   - Render optional `<figure>` / `<img>` thumbnails (`loading="lazy" decoding="async"`) **only** when `proj.images?.length > 0`.
   - Provide a theme-overridable hook in `window.SPARSH_THEME_RENDERER` so strict themes keep total control over layout (e.g., `terminal.html` can show `[IMG: caption]` ASCII tag or skip images, while Win95 / Fintech / Resume render crisp thumbnails or skip cleanly).
4. **Live Preview in Single Theme Editor:**
   - Ensure the Studio preview iframe resolves relative paths (`assets/media/...`) cleanly so uploaded images show up immediately before committing.

### B. Theme Contract Validator (Small, High Value)
- Inside **Re-Scan Themes**, show a lightweight green/yellow/red checklist per theme file:
  - Has valid `<title>`
  - Has `data-profile-container="projects"` (or declares static/custom)
  - Has `:root` CSS variables (or flags "No `:root` tokens — raw HTML edit mode")
  - Exists on disk (matches `activeThemes` / `realm-switcher.js`)
- This keeps themes **strict**, while immediately surfacing mismatches before they become confusing runtime errors.

### C. Modularize `studio.html` Only When Adding Features
- No urgent rewrite needed; if adding Images + Validator, splitting Studio's JS into `studio/api.js`, `studio/media.js`, and `studio/theme-validator.js` keeps it clean and prevents the ~58 KB file from ballooning.

### D. Optional Quality-of-Life Additions
- **Unsaved changes indicator** + confirm-before-reload.
- **Image optimization warning** in Studio (warn if an uploaded PNG/JPG exceeds e.g. `500 KB` so static site load times stay fast).
- **Backup / snapshot** of `data/profile.json` before `Implement Changes` writes to disk.

---

## 5. Highest-ROI Moves Overall

1. **Extract `TouchDeck` (`shared/touch-sdk/`):** Turn the mobile virtual gamepad built across LibreQuake, DOOM, and Wolf3D into a standalone zero-dependency open-source library (analog + keyboard + poll adapters).
2. **Curate the Multiverse:** Spotlight the 4 flagships + top alternates; move duplicates/experiments behind a Lab toggle.
3. **Add Optional Section Images in Studio:** Using the opt-in `images[]` schema above so strict themes remain unbroken.
