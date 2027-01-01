# Mobile UX, Theme Polish & Multi-Theme Switcher Plan

## Overview
While `win95` provides a strong mobile and overall experience (single-focus windows, predictable vertical flow, zero competing sidebars or canvas physics), several themes need targeted responsive improvements and bug fixes—especially on smaller screens (`<= 768px`).

---

## Known Bug: Multi-Theme Switcher Broken on Obsidian & Isometric
- **Affected Themes:**
  - `theme/obsidian-codex.html`
  - `theme/isometric-studio.html`
- **Symptom:** The multi-theme switcher (Realm Switcher / floating orb) does not work on these two themes.
- **Investigation Checklist:**
  1. Verify `shared/realm-switcher.js` (and any required CSS/mount container) is loaded cleanly without console errors or script order conflicts.
  2. Check if 3D CSS `transform`, `perspective`, `filter`, or `overflow: hidden` on parent containers in `isometric-studio.html` / `obsidian-codex.html` traps `position: fixed` or clips/blocks the switcher's `z-index` and pointer events.
  3. Ensure the switcher's trigger button and drawer/menu sit in a top-level `document.body` portal with unobstructed `z-index` and working click/touch handlers on both desktop and mobile.

---

## Theme-Specific UX Improvements

### 1. Obsidian (`theme/obsidian-codex.html`) & Isometric (`theme/isometric-studio.html`)
*Current state: Great on desktop, not built for smaller screens.*
- **Slide-Over Drawers (`<= 768px`):** Collapse multi-pane sidebars (file tree, graph/outline, inspector) into a slide-over drawer toggled by a compact top-bar button (`Menu` / `Explorer`).
- **Flatten 3D Isometric Transforms on Touch:** In `isometric-studio.html`, keep the palette, grid, and crisp shadows, but disable `rotate` / `skew` / `perspective` transforms below `768px` so cards stack cleanly at full width without clipping or horizontal overflow.
- **Compact Mobile Section Switcher:** Add a 3-tab pill bar (`Overview` | `Projects` | `Experience & Skills`) on mobile so users don't have to scroll past desktop sidebar chrome.
- **Touch-Friendly Controls:** Under `@media (hover: none)`, keep action links and badges visible rather than hidden behind `:hover`.

### 2. Neural (`theme/neural.html`)
*Current state: Gets too messy with overlapping/drifting nodes on smaller screens.*
- **Ambient Canvas + Structured Cards (`<= 768px`):** Switch mobile to a non-blocking ambient neural background behind clean, scrollable vertical cards (or lock nodes to a fixed non-drifting grid) so nodes don't pile up or hijack vertical touch scrolling.
- **Bottom-Sheet Inspector:** Open tapped node details in a fixed bottom sheet instead of floating popovers that clip off-screen.
- **Throttle Physics & Node Count on Touch:** Cap active animated nodes on narrow viewports for readability and smooth frame rates.

### 3. Space (`theme/space-theme.html`) & Fintech (`theme/modern-fintech.html`)
*Current state: Already good on mobile; can be elevated further.*
- **Space (`theme/space-theme.html`):**
  - Add a slim sticky quick-jump HUD bar (`Overview` · `Projects` · `Work` · `Skills`).
  - Trim excessive horizontal padding and hide secondary decorative corner gauges on `< 640px` so text and `155px` image banners get maximum width.
  - Lower starfield/canvas particle density on mobile for smoother 60fps scrolling.
- **Fintech (`theme/modern-fintech.html`):**
  - Add mobile section tabs / quick filters (`Holdings / Projects`, `Ledger / Work`, `Specs / Skills`) to reduce long vertical scrolling.
  - Wrap any dense metric tables or ticker strips in `overflow-x: auto` guards so the viewport never exceeds `100vw`.

### 4. Global Mobile Polish (All Themes)
- **Single-Axis Scrolling on Mobile (`< 768px`):** Disable nested `.sparsh-scroll-box` `max-height` scrolling on small screens (or pair with tabbed sections) so thumb scrolling never gets stuck between competing vertical scrollers.
- **Viewport Hygiene:** Enforce `overflow-x: hidden` / `100dvh` safely across all theme shells.

---

## Suggested Implementation Phases
1. **Phase 1 — Fix Multi-Theme Switcher on Obsidian & Isometric:** Diagnose and fix the Realm Switcher in `theme/obsidian-codex.html`, `theme/isometric-studio.html`, and `shared/realm-switcher.js` (if shared).
2. **Phase 2 — Mobile Layout for Obsidian & Isometric:** Add responsive drawer toggles, flatten 3D transforms on `< 768px`, and add mobile section tabs.
3. **Phase 3 — Mobile Overhaul for Neural:** Add `< 768px` ambient-canvas + structured card layout and bottom-sheet node inspector.
4. **Phase 4 — Space & Fintech Polish + Global Mobile Scroll:** Add sticky quick-jump bars, `< 640px` padding/chrome cleanup, and single-axis mobile scroll behavior in `shared/hydrator.js`.
5. **Phase 5 — Cross-Viewport Verification & Docs:** Run `scripts/verify-themes.js` and test mobile (`375px`) + desktop (`1440px`) viewports across all updated themes.
