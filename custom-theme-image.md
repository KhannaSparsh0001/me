# Custom Theme Image Displayer — Implementation Plan

## Goal
Extend the bespoke image displayer & Picture Viewer pattern built for `win95` in `shared/hydrator.js` across **all themes** (`terminal`, `codex`, `fintech`, `space`, `neural`, `newspaper`, `resume`, `arcade`, `hn`, `studio`, `jyotish`, `secret`, `false_test`) using a clean, data-driven skin registry—avoiding duplicated HTML/CSS while giving every theme an authentic inline frame and full-image modal viewer with Prev/Next gallery navigation and Fit/1:1 zoom.

---

## Architecture Overview
- **Single Source of Truth**: `THEME_IMAGE_SKINS` in `shared/hydrator.js` maps each theme ID returned by `detectTheme()` to:
  - Modal chrome tokens (header title format, background, border, accent, font family, close/nav button style, caption/status bar style).
  - Inline gallery frame tokens (border, background, badge/prefix like `FIG.`, `EXHIBIT`, `[IMG]`, `FEED`, compact height, hover/cursor behavior).
- **`win95` Preserved**: `win95` keeps its 115px beveled horizontal banner (`objectPosition` crop) and `#sparsh-win95-viewer` window untouched (with optional Prev/Next gallery support).
- **No Theme HTML Bloat**: All logic lives in `shared/hydrator.js` (plus optional Studio preview polish in `js/studio-app.js`), so the 18 theme HTML files stay clean and pass `scripts/verify-themes.js`.

---

## Phase 1 — Skin Registry & Gallery Context (`shared/hydrator.js`)
**Scope**:
1. Add `THEME_IMAGE_SKINS` in `shared/hydrator.js` covering all themes detected by `detectTheme()`:
   - **Code / CLI**: `terminal`, `codex` (monospace phosphor/slate window, `[ IMAGE_VIEWER // ... ]`, `[ESC] CLOSE`)
   - **HUD / Sci-Fi**: `space`, `neural` (translucent dark console, cyan/indigo hairline border, `VISUAL TELEMETRY // EXHIBIT`)
   - **Institutional / Finance**: `fintech` (crisp slate drawer, tabular `EXHIBIT` tag, emerald/slate border)
   - **Editorial / Print**: `newspaper`, `resume` (warm paper/cream mat border, double-rule frame, serif italic `Fig.` caption)
   - **Retro / Pixel**: `arcade` (pixel-bevel cabinet frame, bold arcade header, high-contrast `[X]`)
   - **Minimal / Specialty**: `hn` (`#f6f6ef` / `#ff6600` bar), `studio` (clean modern inspector), `jyotish` (gold/saffron double-border folio), `secret` / `false_test` (clean fallback skin)
2. Update `renderItemImagesHtml(item, theme)` to build a `visible` gallery array (`[{ src, caption, alt }]`) and pass gallery context (or `data-sparsh-gallery` JSON / index) when invoking `openImageLightbox`, so the viewer knows all images belonging to that Project, Experience, or Custom Section item.

**Verification**:
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

---

## Phase 2 — Theme-Skinned Lightbox Viewer + Gallery Navigation (`shared/hydrator.js`)
**Scope**:
1. Upgrade `openImageLightbox(src, caption, galleryItems, startIndex)` in `shared/hydrator.js`:
   - Keep `#sparsh-win95-viewer` for `win95` (optionally wiring Prev/Next buttons in the status bar when `galleryItems.length > 1`).
   - Rework `#sparsh-hydrator-lightbox` to apply `THEME_IMAGE_SKINS[detectTheme()]` dynamically on open (header bar, border style, font, mat background, caption/status bar, close button).
2. Add **Prev / Next** navigation buttons + `ArrowLeft` / `ArrowRight` keyboard shortcuts when an item has 2+ images, plus an index indicator (`1 / N`).
3. Add a **Fit / 1:1** zoom toggle button in the modal header/footer so users can inspect high-res architecture diagrams or screenshots at native scale (`overflow: auto`).

**Verification**:
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

---

## Phase 3 — Theme-Native Inline Card Frames (`shared/hydrator.js`)
**Scope**:
1. Replace the generic `imgStyle` in `renderItemImagesHtml(item, theme)` for non-`win95` themes with a skin-driven `<figure>` builder:
   - Compact thumbnail/frame height (`96px`–`110px`) so cards with `.sparsh-scroll-box` remain clean and scannable.
   - Theme-appropriate header/caption strip (e.g., `FIG. 1` for `newspaper`/`resume`, `EXHIBIT` for `fintech`, `[IMG]` for `terminal`/`codex`, `FEED` for `space`/`neural`, pixel border for `arcade`).
   - Subtle `[Expand]` / zoom hint on hover or click, wired to `openImageLightbox(..., visible, idx)`.
   - Preserve `object-fit: contain` (or `cover` with `img.objectPosition` only where appropriate) so non-Win95 images aren't unexpectedly clipped.

**Verification**:
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

---

## Phase 4 — Studio Preview & Crop Hints (`js/studio-app.js`, Optional Polish)
**Scope**:
1. Review `renderMediaRepeaterHtml()` and `renderCustomSectionImagesDraft()` in `js/studio-app.js`:
   - Keep the Win95 `115px` draggable `objectPosition` cropper intact.
   - Add a brief helper note clarifying that `Win95 Crop` adjusts the 115px Win95 banner slice, while all themes open the full uncropped image in their theme-native Picture Viewer.
   - Ensure `targetThemes` filtering and captions preview cleanly.

**Verification**:
- `node --check js/studio-app.js`
- `node --check shared/hydrator.js`
- `node scripts/verify-themes.js`

---

## Phase 5 — Cross-Theme Verification & Documentation
**Scope**:
1. Run full automated checks:
   - `node --check shared/hydrator.js`
   - `node --check js/studio-app.js`
   - `node scripts/verify-themes.js`
2. Smoke-test image rendering & modal viewer across representative themes (`win95`, `terminal`, `fintech`, `space`, `newspaper`, `arcade`) — checking single-image click, multi-image `←`/`→` navigation, `Fit / 1:1` toggle, and `Esc` close.
3. Update `README.md` (and Studio's "How This Works" section if relevant) with a short note on the theme-native Picture Viewers.
