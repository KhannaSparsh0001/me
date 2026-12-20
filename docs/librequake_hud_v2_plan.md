# LibreQuake Mobile HUD v2 — Multi-Phase Implementation Plan

Redesign `apps/quake/touchHUD/` and `apps/quake/index.html` into an uncluttered, COD/PUBG-style thumb-ergonomic layout aligned for future reuse across other web/DOS games.

## Phase 1: Mobile Chrome Cleanup & Top Bar (`[ HUD | MENU | START ]`)
- **`apps/quake/index.html`:** Hide desktop `.menu-bar`, `.status-bar`, and overlapping `LIBREQUAKE // v0.1` header text on touch/compact mobile screens (`@media (pointer: coarse), (max-height: 560px)`).
- **`apps/quake/touchHUD/touchHUD.js` & `touchHUD.css`:**
  - Remove the center-screen `◀ ▲ ▼ ▶ ↵ START` navigation strip and the non-functional `STATS` button.
  - Consolidate top controls into **`[ HUD | MENU | START ]`** at the top bar, where **`START`** (`Enter`) dynamically appears only when a Quake menu/title screen is active (`M.state.value !== M.state.none`) and hides during gameplay.

## Phase 2: Ghost-on-Touch Sticks, 360° Sprint Ring & Bottom-Right Combat Arc
- **Ghost-on-Touch Joysticks (`touchHUD.css`, `touchHUD.js`):**
  - Keep both left (movement) and right (aim) joystick rings hidden (`opacity: 0`) at rest and visible (`opacity: 0.85`) only while touched.
  - Anchor the right aim indicator toward the bottom-right thumb arc (`rightStickCenter`) to match the ergonomic layout.
- **360° Outer Sprint Ring (`touchHUD.js`):**
  - Remove the separate `⚡ RUN` and `⚡ SPRINT` buttons.
  - Activate sprint (`+speed`) whenever the left stick thumb travels into the outer **360° Sprint Ring** (`dist >= maxRadius * 0.90` in *any* direction — forward, backward, or strafe), with a subtle outer-ring highlight while sprinting.
- **Bottom-Right Combat Cluster (`touchHUD.js`, `touchHUD.css`, `hudPresets.js`):**
  - Arrange `FIRE`, `JUMP`, and `USE` in a clean bottom-right thumb arc around the aim zone with zero overlap.

## Phase 3: Top-Left Weapon Slider (`[ < {WPN} > ]`) & Reusable Pattern Alignment
- **Weapon Slider Pill (`touchHUD.js`, `touchHUD.css`, `weaponWheel.js`):**
  - Move weapon switching from the right edge to the **top-left corner** as a larger **`[ < {WPN} > ]`** slider pill.
  - Support horizontal thumb-slide (`slide left` → prev weapon, `slide right` → next weapon), quick-tap (last weapon), and press-and-hold (8-slot radial wheel).
- **Reusable Module Alignment (`hudPresets.js` & `shared/retroTouchPad.js`):**
  - Update default presets in `hudPresets.js` to match the new coordinates and keep the Ghost Stick + 360° Sprint Ring + Weapon Slider pattern clean for reuse in other games.
