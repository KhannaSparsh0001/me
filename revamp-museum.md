# OS History Museum Revamp Plan — Dark Spotlight Gallery Carousel (Option A)

## Objective
Replace the cluttered Win95 dashboard inside `apps/os-museum/` with a sleek, focused **Dark Spotlight Gallery Carousel** that visually tells the transition of operating systems from **1971 (UNIX)** to **2026 (SPARSH OS)**.

- **Aesthetic (Option A):** Deep matte charcoal/obsidian gallery backdrop (`#090b10`), soft radial spotlight tint matching each era, oversized subtle background watermark year (`1984`), centered Cover Flow OS monitor with peeking previous/next eras, authentic era-specific hardware bezels, minimal caption, and a clean bottom chronological timeline scrubber.
- **What Gets Removed:** Category filter buttons, `Compare` table, `Lineage` tree, `Visited: X / 10` passport badge, scrolling pill rail, and the always-open 50/50 text placard sidebar.
- **What Gets Kept & Reused:**
  - `apps/os-museum/exhibits.js` (all 10 eras: `unix`, `alto`, `msdos`, `mac1`, `nextstep`, `linux`, `win95`, `beos`, `aqua`, `sparsh`).
  - `apps/os-museum/sandboxes.js` (`window.OSMuseumSandboxes.mount(exhibit, container)`), moved behind an opt-in **Interact** button.
  - Zero npm dependencies, 100% vanilla HTML5 / CSS3 / ES6+.

> **Execution Strategy:** Each phase below touches only **1–2 files**, has an explicit contract, and ends with a verification check and commit message so each phase can be completed cleanly in one turn.

---

## Target Architecture (At a Glance)

```text
┌────────────────────────────────────────────────────────────────────────┐
│  OS EVOLUTION  1971–2026               [▶ Play]  [🔊]  [i Specs]       │  ← Minimal topbar
├────────────────────────────────────────────────────────────────────────┤
│                                                                        │
│                         1 9 9 5   (watermark)                          │
│    ┌─────────┐        ┌──────────────────────────┐        ┌─────────┐  │
│    │  Linux  │   ‹    │  ┌────────────────────┐  │   ›    │  BeOS   │  │  ← Cover Flow stage
│    │  (dim)  │        │  │  Windows 95 Screen │  │        │  (dim)  │  │    + hardware bezels
│    └─────────┘        │  └────────────────────┘  │        └─────────┘  │    + ambient glow
│                       └──────────────────────────┘                     │
│                                                                        │
│              1995 · Windows 95  —  [Interact]                          │  ← Minimal caption
│      "Introduced the Start Button, Taskbar, and Plug & Play."          │
│                                                                        │
├────────────────────────────────────────────────────────────────────────┤
│  1971 ●━━━●━━━●━━━●━━━●━━━●━━━◉━━━●━━━●━━━● 2026                       │  ← Timeline scrubber
└────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1 — Enrich Exhibit Presentation Metadata
**Goal:** Add visual tokens and bezel/transition metadata to `apps/os-museum/exhibits.js` without breaking any existing fields.

**Files:**
- `apps/os-museum/exhibits.js`

**Tasks:**
1. Keep every existing field untouched (`id`, `year`, `name`, `creator`, `category`, `kernel`, `minSpec`, `multitasking`, `filesystem`, `uiParadigm`, `parentIds`, `skinClass`, `tagline`, `previewTitle`, `previewSample`, `innovations`, `legacy`).
2. Add the following presentation fields to each of the 10 exhibit objects:
   - `accent`: primary spotlight hex (e.g. `unix: '#4ade80'`, `alto: '#d4d4d8'`, `msdos: '#f59e0b'`, `mac1: '#e5e7eb'`, `nextstep: '#a1a1aa'`, `linux: '#38bdf8'`, `win95: '#2dd4bf'`, `beos: '#60a5fa'`, `aqua: '#3b82f6'`, `sparsh: '#22d3ee'`).
   - `glow`: soft RGBA ambient spotlight color (e.g. `'rgba(45, 212, 191, 0.22)'`).
   - `bezelType`: hardware monitor shell identifier:
     - `unix` → `'crt-mono'`
     - `alto` → `'crt-portrait'`
     - `msdos` → `'crt-pc'`
     - `mac1` → `'compact-mac'`
     - `nextstep` → `'next-cube'`
     - `linux` → `'crt-tty'`
     - `win95` → `'beige-monitor'`
     - `beos` → `'workstation-95'`
     - `aqua` → `'aluminum-glass'`
     - `sparsh` → `'frameless-web'`
   - `transitionStyle`: `'crt-flicker' | 'bitmap-snap' | 'glass-sheen' | 'modern-fade'`.
   - `eraShort`: ultra-short label for the timeline scrubber tick (e.g. `'UNIX'`, `'Alto'`, `'DOS'`, `'Mac 1'`, `'NeXT'`, `'Linux'`, `'Win95'`, `'BeOS'`, `'Aqua'`, `'SPARSH'`).
   - `interactive`: boolean (`true` for eras handled by `OSMuseumSandboxes.mount`, `false` if no interactive sandbox exists — verify against `sandboxes.js` so `alto` and `sparsh` reflect actual support).
3. Ensure `window.OS_MUSEUM_EXHIBITS` order remains strictly chronological (`1971` → `2026`).

**Verification:**
- Run a quick Node `vm.Script` / sandbox load check confirming `OS_MUSEUM_EXHIBITS.length === 10` and every exhibit has `accent`, `glow`, `bezelType`, `transitionStyle`, `eraShort`, and `interactive`.

**Suggested Commit:**
`feat(os-museum): add visual tokens and bezel metadata to exhibits.js (Phase 1)`

---

## Phase 2 — Replace Dashboard Markup With Dark Spotlight Gallery Shell
**Goal:** Replace the cluttered Win95 dashboard DOM and CSS layout with the minimal `#090b10` Dark Spotlight Gallery shell.

**Files:**
- `apps/os-museum/index.html`
- `apps/os-museum/museum.css`

**Tasks:**
1. In `apps/os-museum/index.html`, remove:
   - `#filter-row` category filter buttons
   - `#btn-compare`, `#compare-view`
   - `#btn-lineage`, `#lineage-view`
   - `#timeline-rail` horizontal pill bar
   - `#placard-pane` permanent side column
   - `#passport-badge` visited counter
2. Build the new minimal semantic shell inside `.museum-gallery`:
   - `<header class="gallery-topbar">`: left brand (`OS EVOLUTION` + `1971–2026`), right compact icon/text buttons (`#btn-play`, `#btn-sound`, `#btn-info`).
   - `<main class="gallery-stage" role="region" aria-roledescription="carousel" aria-label="Operating System Evolution">`:
     - `#spotlight-backdrop` (radial glow driven by `--era-glow`)
     - `#bg-year` (giant subtle translucent background year watermark)
     - `#btn-prev` / `#btn-next` floating translucent circular arrows (`‹` / `›`)
     - `#carousel-viewport` containing `#carousel-track` (empty container rendered by JS in Phase 3/4)
   - `<section class="gallery-caption" aria-live="polite">`:
     - `#caption-year`, `#caption-name`, `#caption-tagline`
     - `#btn-interact` (hidden/disabled when `exhibit.interactive === false`)
   - `<footer class="gallery-scrubber">`:
     - `#timeline-scrubber` (rendered in Phase 5; keep placeholder div for now)
   - Keep empty placeholder containers for Phase 6 (`#sandbox-overlay`, `#info-drawer`, `#drawer-backdrop`) with `hidden` / closed state.
3. Keep script imports `<script src="exhibits.js"></script>` and `<script src="sandboxes.js"></script>` intact.
4. Rewrite base layout styles in `apps/os-museum/museum.css`:
   - Gallery tokens: `--bg: #090b10`, `--surface: #11151d`, `--border: rgba(255,255,255,0.1)`, `--text: #f1f5f9`, `--muted: #94a3b8`, `--era-accent: #4ade80`, `--era-glow: rgba(74,222,128,0.2)`.
   - `height: 100dvh; overflow: hidden;` flex column so everything fits without scrolling in both iframe and fullscreen mobile.
   - Clean, modern typography (system UI sans + monospace for years/CLI) — no Win95 gray bevels fighting the dark gallery.
   - Include minimal inline script temporarily rendering exhibit #0 caption + basic `#carousel-track` placeholder so Phase 2 is visually clean even before Phase 3/4.

**Verification:**
- Node `vm.Script` syntax check on inline `<script>` in `apps/os-museum/index.html`.
- Verify zero stray references to removed IDs (`#compare-view`, `#lineage-view`, `#placard-pane`, `#passport-badge`, `#filter-row`).

**Suggested Commit:**
`feat(os-museum): replace dashboard layout with Dark Spotlight Gallery shell (Phase 2)`

---

## Phase 3 — Era-Authentic Hardware Bezels & Crisp Slide Visuals
**Goal:** Make every OS slide inside the carousel look like an unmistakable miniature hardware monitor running that era's OS UI — even before clicking `Interact`.

**Files:**
- `apps/os-museum/museum.css`
- `apps/os-museum/index.html` (slide screen template helper `renderSlideScreen(exhibit)`)

**Tasks:**
1. Add CSS hardware bezel styles for all 10 `bezelType` values in `apps/os-museum/museum.css`:
   - `.bezel-crt-mono`: dark charcoal thick CRT frame, rounded inner phosphor mask, faint green power LED, subtle horizontal scanlines.
   - `.bezel-crt-portrait`: tall cream/gray research workstation bezel (`aspect-ratio: 4/4.4` scaled to fit slide height cleanly).
   - `.bezel-crt-pc`: dark IBM-style boxy CRT bezel with amber/green edge glow.
   - `.bezel-compact-mac`: iconic warm beige compact Macintosh face with tiny recessed screen slot and floppy slit detail below.
   - `.bezel-next-cube`: matte magnesium-black sharp-edged NeXT monitor frame.
   - `.bezel-crt-tty`: dark curved CRT with cool cyan edge glow.
   - `.bezel-beige-monitor`: classic 1995 putty/beige curved plastic bezel with green power LED & subtle chin ridges.
   - `.bezel-workstation-95`: sleek slate-blue/gray workstation bezel.
   - `.bezel-aluminum-glass`: thin brushed-aluminum / dark glass frame (2001 Apple cinema vibe).
   - `.bezel-frameless-web`: ultra-thin edge-to-edge modern glass viewport with minimal browser window dots.
2. Add inner screen glass reflection overlay (`::after` subtle diagonal sheen) and soft floor shadow beneath each monitor so it sits grounded in the spotlight.
3. Build `renderSlideScreen(exhibit)` in `apps/os-museum/index.html` rendering authentic crisp HTML/CSS mini-UIs (zero external image downloads required):
   - **UNIX (1971):** green phosphor shell prompt + piped command output + blinking block cursor.
   - **Xerox Alto (1973):** monochrome portrait bitmap desktop with overlapping Smalltalk window, title bar, and tiny menu popup.
   - **MS-DOS (1981):** crisp white-on-black `C:\>` boot summary + `DIR` listing + blinking underscore cursor.
   - **Mac System 1 (1984):** 1-bit stippled wallpaper, top menu bar (` File Edit View Special`), Finder window with pixel icons, Trash icon.
   - **NeXTSTEP (1989):** dark gray workspace, vertical icon Dock on the right, clean white/gray NeXT window with scrollbar on the left.
   - **Linux (1991):** boot `dmesg` lines + `[ OK ]` status badges + bash prompt.
   - **Windows 95 (1995):** teal `#008080` desktop, tiny desktop icons, mini beveled window, bottom gray Taskbar + `[Start]` button + clock.
   - **BeOS R5 (1995):** slate-blue desktop, yellow tabbed Tracker window, vertical Deskbar on top-right.
   - **Mac OS X Aqua (2001):** vibrant blue wallpaper, translucent top menu bar, white window with red/yellow/green traffic lights, glassy bottom Dock.
   - **SPARSH OS (2026):** miniature preview of the live retro Win95 desktop + floating glowing Multiverse Switcher orb + modern window cards.

**Verification:**
- Confirm all 10 `bezelType` classes match `exhibits.js` 1-to-1.
- Confirm inline `<script>` syntax passes via `vm.Script`.
- Confirm zero external image URLs or broken paths inside `renderSlideScreen`.

**Suggested Commit:**
`feat(os-museum): add era-authentic hardware bezels and miniature OS screen visuals (Phase 3)`

---

## Phase 4 — Cover Flow Carousel Engine, Transitions & Navigation
**Goal:** Bring the carousel to life with smooth 3D Cover Flow positioning, spotlight morphing, era-specific transition cues, and effortless navigation.

**Files:**
- `apps/os-museum/index.html`
- `apps/os-museum/museum.css`

**Tasks:**
1. Render all 10 slides once into `#carousel-track` (`data-idx`, `data-id`, `class="carousel-slide"`). Never tear down and recreate the DOM on every arrow click — only update position state classes/transforms so CSS transitions glide smoothly.
2. Add `applyCarouselPositions(activeIdx)` computing relative offset `d = idx - activeIdx`:
   - `d === 0`: center (`translateX(0) scale(1) rotateY(0deg)`), `opacity: 1`, `z-index: 10`, active glow shadow.
   - `d === -1` / `d === 1`: peeking side neighbors (`translateX(±62%) scale(0.72) rotateY(∓18deg)`), `opacity: 0.42`, `z-index: 5`, clickable to jump straight to that era.
   - `d === -2` / `d === 2`: faint far edge depth (`translateX(±105%) scale(0.54) rotateY(∓26deg)`), `opacity: 0.14`, `z-index: 2`, `pointer-events: none`.
   - `|d| > 2`: hidden (`opacity: 0`, `pointer-events: none`).
   - Add `perspective: 1200px` on `#carousel-viewport` and smooth `transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease`.
3. Update spotlight & caption seamlessly on slide change:
   - Set `--era-accent` and `--era-glow` on `.museum-gallery` so the radial spotlight crossfades smoothly between era colors.
   - Animate `#bg-year` watermark with a subtle fade/scale swap.
   - Trigger optional micro transition class based on `exhibit.transitionStyle`:
     - `'crt-flicker'`: brief 220ms phosphor brightness flash on activation.
     - `'glass-sheen'`: diagonal specular light sweep across the bezel screen.
     - `'bitmap-snap'`: crisp contrast settle.
     - `'modern-fade'`: gentle opacity/scale lift.
4. Wire all navigation inputs (blocking carousel keys when focus is inside an input inside `#sandbox-overlay`):
   - `#btn-prev` / `#btn-next` buttons (disable cleanly at boundaries OR wrap? Prefer boundary clamping with subtle disabled state so `1971 → 2026` feels chronological).
   - Clicking a visible neighbor slide jumps directly to it.
   - Keyboard: `ArrowLeft`, `ArrowRight`, `Home`, `End`.
   - Touch/Pointer horizontal swipe drag on `#carousel-viewport` (live drag feedback + commit when `|dx| > 50px` or high velocity).
   - Horizontal wheel / trackpad gesture (throttled ~350ms so one swipe doesn't skip 5 eras).
5. Support URL hash sync (`#win95`, `#aqua`, etc.)? Optional — nice lightweight touch via `history.replaceState` if clean.

**Verification:**
- Node `vm.Script` syntax check on inline `<script>`.
- Verify `applyCarouselPositions` logic in Node (or quick browser check) for `activeIdx = 0`, `4`, `9`.

**Suggested Commit:**
`feat(os-museum): implement 3D Cover Flow carousel engine and swipe/keyboard controls (Phase 4)`

---

## Phase 5 — Chronological Timeline Scrubber & "Play Evolution" Reel
**Goal:** Replace the clunky pill rail with a sleek chronological scrubber bar and add a one-click **Play Evolution** auto-advance reel plus opt-in era audio chime.

**Files:**
- `apps/os-museum/index.html`
- `apps/os-museum/museum.css`

**Tasks:**
1. Render `#timeline-scrubber` with:
   - Continuous track line (`height: 2px`) + active progress fill (`width: (activeIdx / (len - 1)) * 100%`) tinted with `--era-accent`.
   - 10 evenly spaced dot nodes (button elements for accessibility) with year label (`1971`, `1973`, … `2026`) and `eraShort` tooltip on hover/focus.
   - Active node pulses/scales slightly and illuminates with `--era-accent`.
   - Direct click on any dot jumps to that era; pointer drag along the scrubber track smoothly scrubs through eras in real time.
2. Implement **Play Evolution** auto-reel (`#btn-play`):
   - Toggles between `▶ Play` and `⏸ Pause` (`Space` shortcut when sandbox overlay is closed).
   - Advances to the next era every **3200 ms**, displaying a thin progress bar animation filling along the active indicator/topbar edge.
   - If currently on the final era (`2026`), clicking Play restarts cleanly from `1971`. When auto-play reaches `2026`, it pauses smoothly and switches label to `↻ Replay`.
   - Automatically pauses when the user manually navigates, scrubs, swipes, or opens **Interact** / **Specs Drawer**.
3. Keep Web Audio era transition synth (`#btn-sound`), **defaulted to OFF (`muted`)** so opening the museum never triggers surprise beeps. Subtle soft tonal sweep/click per era when toggled ON.

**Verification:**
- Node `vm.Script` syntax check.
- Verify scrubbing, Play/Pause, reaching 2026, and Replay state transitions work cleanly with zero leaked timers (`clearInterval` / `clearTimeout`).

**Suggested Commit:**
`feat(os-museum): add timeline scrubber, Play Evolution auto-reel, and mute-by-default synth (Phase 5)`

---

## Phase 6 — Opt-In Interactive Sandbox Overlay & Specs Drawer
**Goal:** Keep the main gallery pure while making the existing `sandboxes.js` demos and `exhibits.js` technical specs one click away.

**Files:**
- `apps/os-museum/index.html`
- `apps/os-museum/museum.css`
- `shared/appRegistry.js` *(optional tiny width/height bump)*

**Tasks:**
1. **Opt-In `Interact` Sandbox Overlay (`#sandbox-overlay`):**
   - Clicking `#btn-interact` pauses auto-play, opens a clean spotlight-framed modal/overlay matching the active era's `bezelType` & `skinClass`, and mounts `window.OSMuseumSandboxes.mount(exhibit, sandboxBodyEl)`.
   - Includes a compact top bar with `← Back to Gallery` (`Esc` closes it) and the era title.
   - Unmounts/clears `#sandbox-body` on close so stale inputs/listeners don't persist.
   - Keep `btn-interact` cleanly hidden or labeled `Static Preview` on eras where `exhibit.interactive === false`.
2. **Slide-Over Specs Drawer (`#info-drawer` + `#drawer-backdrop`):**
   - Clicking `#btn-info` (`i` button, or pressing `i`) slides in a clean translucent dark panel from the right (`width: min(360px, 92vw)`).
   - Displays cleanly formatted metadata from `exhibits.js`:
     - Year, Name, Creator, Tagline
     - Spec grid: `Kernel`, `Min Hardware`, `Multitasking`, `Filesystem`, `UI Paradigm`
     - `Key Innovations` bullet list
     - `Legacy` note
   - Closes on `✕`, backdrop click, or `Esc` (also updates live if user navigates while drawer is open, or closes cleanly on swipe).
3. **Optional Window Sizing Polish (`shared/appRegistry.js`):**
   - Consider bumping `'os-museum'` default window from `780px × 560px` to `920px × 600px` (only if it fits desktop comfortably) so peeking left/right monitors look cinematic inside Win95 OS.

**Verification:**
- Node `vm.Script` syntax check on `apps/os-museum/index.html` (and `shared/appRegistry.js` if touched).
- Confirm `OSMuseumSandboxes.mount()` works cleanly for interactive eras (`unix`, `msdos`, `mac1`, `nextstep`, `linux`, `win95`, `beos`, `aqua`) and closes cleanly with `Esc`.

**Suggested Commit:**
`feat(os-museum): wire opt-in sandbox overlay and slide-over specs drawer (Phase 6)`

---

## Phase 7 — Mobile Responsive Polish, Accessibility & Final E2E Check
**Goal:** Make sure the gallery feels great inside Win95 desktop iframes, standalone tabs, and mobile phones, with full reduced-motion and keyboard support.

**Files:**
- `apps/os-museum/museum.css`
- `apps/os-museum/index.html`
- *(Optional)* `docs/os-museum-plan.md` (add a 1-line note pointing to `revamp-museum.md` as the current V2 architecture)

**Tasks:**
1. **Responsive Media Queries:**
   - `@media (max-width: 720px)`: slightly tighter bezel sizing, closer neighbor peek (`±58%`), compact scrubber year ticks (hide alternate minor years on very narrow widths so labels never collide, keeping `1971`, `1984`, `1995`, `2001`, `2026` visible + active year always shown).
   - `@media (max-width: 480px)`: hide `d = ±2` slides, keep clean `d = ±1` subtle edge peek, larger touch targets (`40px`) for arrows and scrubber, respect `env(safe-area-inset-bottom)`.
2. **Reduced Motion & Accessibility:**
   - `@media (prefers-reduced-motion: reduce)`: disable 3D `rotateY` tilts, CRT flicker, glass sheen sweep, and long transform transitions (use crisp fast opacity fade instead).
   - Verify keyboard focus rings (`:focus-visible`) on arrows, Play, Sound, Info, Interact, and scrubber dots.
   - Confirm `aria-label` on all icon buttons and `aria-current="step"` on the active scrubber dot.
3. **Final Verification Suite:**
   - Write & run a small Node verification check (in scratch dir) validating:
     - `vm.Script` syntax for `exhibits.js`, `sandboxes.js`, and inline `<script>` in `index.html`.
     - Every exhibit in `exhibits.js` maps to a CSS `.bezel-<bezelType>` rule in `museum.css`.
     - Zero references to removed dashboard IDs.
   - Visually inspect in a browser at **desktop iframe (~920×600)** and **mobile (~390×844)**:
     - Verify Cover Flow peek + bezel proportions + watermark year readability.
     - Test clicking neighbors, arrows, scrubber drag, Play Evolution, `Interact` overlay (`unix` / `win95` / `aqua`), and `i` Specs drawer.

**Suggested Commit:**
`polish(os-museum): finalize mobile responsiveness, reduced-motion, and accessibility (Phase 7)`

---

## Summary Table

| Phase | Scope | Primary File(s) |
|---|---|---|
| **1** | Visual tokens, bezel types, short labels, `interactive` flags | `exhibits.js` |
| **2** | Dark `#090b10` Gallery shell (remove dashboard bloat) | `index.html`, `museum.css` |
| **3** | 10 era-authentic hardware bezels + miniature OS screens | `museum.css`, `index.html` |
| **4** | 3D Cover Flow engine, spotlight crossfade, swipe/keys | `index.html`, `museum.css` |
| **5** | Bottom timeline scrubber + Play Evolution reel + muted-default synth | `index.html`, `museum.css` |
| **6** | Opt-in `Interact` sandbox overlay + slide-over Specs drawer | `index.html`, `museum.css`, *(optional `shared/appRegistry.js`)* |
| **7** | Mobile layout, reduced-motion, accessibility & E2E verification | `museum.css`, `index.html` |
