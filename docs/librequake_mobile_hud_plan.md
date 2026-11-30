# LibreQuake — Mobile Touchscreen HUD Implementation Plan (Concept 2: Cyberpunk Full-Bleed Translucent HUD)

![Cyberpunk HUD Concept](image.png)

## Executive Summary

This document establishes the technical blueprint for building a customizable, high-performance mobile FPS touchscreen HUD for LibreQuake in landscape orientation on modern mobile devices (primarily Android smartphones).

Drawing design and ergonomic inspiration from top-tier mobile shooters (*Call of Duty Mobile*, *PUBG Mobile*), this system features full-bleed native widescreen 3D rendering (zero distortion), translucent frosted-glass controls, analog joystick movement, claw-grip ergonomics, an 8-slot radial weapon wheel, and a complete in-game visual HUD layout editor.

---

## Architecture Overview

```text
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                      LIBREQUAKE MOBILE HUD ARCHITECTURE                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  Layer 1: Viewport & Canvas Pipeline                                                   │
│    • Full-bleed 100vw x 100vh landscape WebGL canvas                                   │
│    • Dynamic FOV projection matrix scaling (zero texture/model distortion)             │
│    • Display notch & cut-out safe-area insets: env(safe-area-inset-*)                  │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  Layer 2: Multi-Touch Multiplexer & Gesture Engine                                     │
│    • Touch identifier isolation: moving, aiming, firing, and jumping simultaneously    │
│    • Left Quad: Movement Virtual Joystick (forward/back/strafe) with auto-sprint latch │
│    • Right Quad: Direction / Aim Virtual Joystick (yaw/pitch turn) with analog speed   │
│    • Web Haptics Engine: navigator.vibrate() tactile actuation                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  Layer 3: Cyberpunk Translucent HUD & Radial Weapon Selector                           │
│    • Translucent frosted-glass circular controls (backdrop-filter: blur(6px))          │
│    • Primary fire (+attack), Claw fire (top-left), Jump (+jump), Use (+use)            │
│    • 8-Slot Radial Weapon Wheel overlay (Axe through Thunderbolt)                      │
│    • Telemetry bar: Pause (M.ToggleMenu_f), Stats (+showscores), Settings              │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  Layer 4: In-Game Visual HUD Customizer & Layout Engine                                │
│    • Visual Drag-and-Drop layout editor with boundary guides                           │
│    • Per-control Size (60%-160%) and Opacity (15%-100%) sliders                        │
│    • Built-in Presets: 2-Finger, 3-Finger Claw, 4-Finger Pro, Left-Handed              │
│    • Persistent JSON storage in localStorage (librequake_hud_config_v2)                │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## The 3-Phase Implementation Plan

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                   ROADMAP SUMMARY                                      │
├────────────────────────────────────────────────────────────────────────────────────────┤
│  Phase 1: Full-Bleed Widescreen Viewport & Multi-Touch Input Engine                    │
│  Phase 2: Cyberpunk Frosted-Glass Controls & 8-Slot Radial Weapon Wheel                │
│  Phase 3: Visual HUD Customizer, Claw Presets & Persistence Engine                     │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

### Phase 1: Full-Bleed Widescreen Viewport & Multi-Touch Input Engine

#### 1.1 Native Ultra-Widescreen Canvas Scaling

- Configure the WebGL `#mainwindow` canvas and `#viewport` in `apps/quake/index.html` to render at `100vw` by `100vh` in landscape mode.
- Update `VID.SetMode` and `R.Init` in WebQuake to calculate projection matrices dynamically based on the window aspect ratio ($\approx 19.5:9$ or $20:9$).
- Adjust default Field of View (`fov`) dynamically ($\text{FOV} \approx 100^\circ - 105^\circ$) so the 3D world expands naturally to the screen edges with **zero stretching or distortion** of models or weapons.

#### 1.2 Multi-Touch Identifier Multiplexer (`apps/quake/touchHUD/touchHUD.js`)

- Implement a dedicated touch coordinator that captures `touchstart`, `touchmove`, `touchend`, and `touchcancel` on the HUD container.
- Track touches by their unique `touch.identifier` to prevent cross-talk between fingers:
  - **Touch Slot A:** Movement Joystick (Left screen region).
  - **Touch Slot B:** Camera Aiming / Swipe (Right screen region).
  - **Touch Slot C:** Primary or Secondary Fire trigger.
  - **Touch Slot D:** Jump / Weapon / Utility buttons.
- Guarantee 4-touch concurrent processing with zero dropped inputs during rapid multi-finger taps.

#### 1.3 Analog Virtual Movement Joystick

- **Dynamic / Floating Anchor:** Touching down anywhere in the lower-left zone establishes the joystick base center $(X_0, Y_0)$.
- **Vector Processing:** Calculates normalized displacement vector $(V_x, V_y) \in [-1.0, 1.0]$ with an internal deadzone ($10\%$) to prevent drift.
- **Sprint / Run Lock Latch:** Pulling the thumbstick knob upward past $120\%$ distance automatically latches into Auto-Sprint mode until tapped or pulled backward.
- **Engine Injection:** Hooks directly into `CL.BaseMove` in `CL.js`:

  ```javascript
  if (window.TouchHUD && window.TouchHUD.active) {
      cmd.forwardmove += TouchHUD.move.y * CL.forwardspeed.value;
      cmd.sidemove += TouchHUD.move.x * CL.sidespeed.value;
  }
  ```

  Provides authentic analog control: walking slowly on partial deflection, sprinting on full deflection.

#### 1.4 Dedicated Direction / Aim Joystick (Right Thumb)

- **Dedicated Right Virtual Thumbstick:** Specifically engineered for camera direction, turning, and aiming (Twin-Stick architecture).
- **Proportional Angular Deflection:**
  - Horizontal tilt $(V_x)$ continuously drives camera yaw (turn left/right) at a speed proportional to thumb displacement.
  - Vertical tilt $(V_y)$ drives pitch (look up/down) with clamp limits to prevent flipping.
  - User-adjustable sensitivity multipliers ($S_x, S_y$) and deadzone configuration.
- **Dual-Mode Aiming:** Supports both fixed/floating directional joystick control AND ambient free-swipe gesture aiming across the right zone.
- Injects smoothly on every game frame into `IN.InjectDelta(dx, dy)`.

#### Phase 1 Verification Gate

- [ ] Canvas renders edge-to-edge in landscape with correct 3D perspective and zero distortion.
- [ ] Left thumb joystick smoothly controls variable-speed walk/run and strafing.
- [ ] Right thumb swiping rotates camera yaw and pitch with fluid responsiveness.
- [ ] Moving and looking simultaneously exhibits zero input jitter or touch collisions.

---

### Phase 2: Cyberpunk Frosted-Glass Controls & 8-Slot Radial Weapon Wheel

#### 2.1 Visual Design & DOM Overlay (`apps/quake/touchHUD/touchHUD.css`)

- **Cyberpunk Translucent Aesthetic:**
  - Frosted glass circles: `background: rgba(10, 16, 26, 0.40); backdrop-filter: blur(6px);`
  - Subtle glowing outlines: `border: 1.5px solid rgba(0, 240, 255, 0.45);` with active amber state `rgba(255, 180, 0, 0.85)`.
  - High-contrast SVG vector glyphs for Crosshair (Fire), Chevron Up (Jump), Hand (Use), Lightning (Run), and Grid (Menu).
- **Notch Safe-Area Handling:**
  - Container padding respects `env(safe-area-inset-left)` and `env(safe-area-inset-right)` to protect controls from camera hole-punches.

#### 2.2 Core Combat Controls

- **Primary Fire Button (`+attack`):** Large, thumb-accessible trigger on the lower-right with tactile glow and continuous autofire while held.
- **Secondary / Claw Fire Button (Top-Left):** Optional floating trigger for 3-finger and 4-finger claw players (allows firing with the left index finger while left thumb moves and right thumb aims).
- **Jump Button (`+jump`):** Positioned adjacent to the primary fire button for thumb sweeping.
- **Environmental Use Button (`+use`):** Trigger for opening doors, pressing switches, and operating lifts.
- **Tactile Haptic Feedback:** Triggers `navigator.vibrate(10)` on button press for crisp physical feedback where supported.

#### 2.3 8-Slot Radial Weapon Selector Wheel (`apps/quake/touchHUD/weaponWheel.js`)

- **Quick Cycle Buttons:** Next Weapon (`impulse 10`) and Prev Weapon (`impulse 12`) for sequential switching.
- **Holographic 8-Slot Radial Wheel:**
  - Long-pressing or swiping the active weapon badge summons an 8-slice SVG radial wheel centered on the finger:
    1. `impulse 1` — Axe
    2. `impulse 2` — Shotgun
    3. `impulse 3` — Super Shotgun
    4. `impulse 4` — Nailgun
    5. `impulse 5` — Super Nailgun
    6. `impulse 6` — Grenade Launcher
    7. `impulse 7` — Rocket Launcher
    8. `impulse 8` — Thunderbolt (Lightning Gun)
  - Angle detection highlights the active sector with a subtle haptic tick; releasing touch executes the corresponding impulse command instantly.

#### 2.4 Navigation Telemetry Bar

- **Top Utility Bar:**
  - **Pause / Menu:** Calls `M.ToggleMenu_f()` / `Key.Event(Key.k.escape)`.
  - **Scoreboard / Stats:** Toggles `+showscores` to display kills, secrets, and level time.
  - **HUD Settings:** Gear icon opening the customizer in Phase 3.

#### Phase 2 Verification Gate

- [ ] All buttons actuate the correct Quake commands (+attack, +jump, +use, +speed).
- [ ] Holding the weapon badge brings up the 8-slot radial wheel and equips weapons seamlessly.
- [ ] Claw fire button functions simultaneously with movement and aiming.
- [ ] Haptic feedback provides responsive clicks on supported Android devices.

---

### Phase 3: Visual HUD Customizer, Claw Presets & Persistence Engine

#### 3.1 Interactive In-Game HUD Layout Editor (`apps/quake/touchHUD/hudCustomizer.js`)

- Tapping the **Settings Gear** pauses the game and transitions into **HUD Edit Mode**.
- An alignment grid appears with dashed bounding boxes and interactive drag handles over every control.
- Players can drag and reposition any button freely across the screen. Coordinates are saved as normalized percentages (`left: x%`, `top: y%`), preserving layout integrity across all phone screen ratios.

#### 3.2 Floating Inspector & Per-Element Tweaks

Selecting any control displays a sleek glass inspector:

- **Size Slider:** Scale element from $60\%$ to $160\%$.
- **Opacity Slider:** Adjust transparency from $15\%$ (minimal obstruction) to $100\%$ (high visibility).
- **Show / Hide Checkbox:** Toggle visibility for individual buttons (e.g. hide next/prev buttons if using the radial wheel).
- **Global Settings Panel:**
  - Horizontal & Vertical Look Sensitivity sliders.
  - Invert Y-Axis toggle.
  - Haptic Feedback enable/disable.
  - Joystick Auto-Sprint threshold slider.

#### 3.3 Built-in Layout Presets

- **Preset A: 2-Finger Standard (Default):**
  - Left thumb: Analog movement joystick.
  - Right thumb: Aim surface, Primary Fire, Jump, Weapon Next/Prev.
- **Preset B: 3-Finger Claw:**
  - Left index: Top-left Fire button.
  - Left thumb: Movement joystick.
  - Right thumb: Aim surface, Jump, Radial weapon wheel.
- **Preset C: 4-Finger Claw Pro:**
  - Left index: Top-left Fire button.
  - Right index: Top-right Jump and Weapon selector.
  - Left thumb: Movement joystick.
  - Right thumb: Aim surface.
- **Preset D: Left-Handed Mirror:**
  - Complete horizontal flip of all controls for left-handed players.

#### 3.4 Persistence Engine & Desktop Auto-Detection

- Layout and configuration serialized to JSON and persisted in `localStorage` under `librequake_hud_config_v2`.
- Includes **"Reset to Default"** and **"Export/Import Layout JSON"** options.
- **Auto-Detection:** The HUD automatically activates on touch devices or when touch events are detected, and hides itself when mouse pointer lock is engaged on desktop.

#### Phase 3 Verification Gate

e- [ ] Entering Edit Mode allows dragging and resizing every button with boundary clamping.

- [ ] Switching between 2-finger, 3-finger, 4-finger, and left-handed presets updates the screen layout immediately.
- [ ] Custom layouts and slider values survive page reloads and browser cache clears.
- [ ] Controls adapt gracefully across 16:9, 19.5:9, and 21:9 landscape viewports.

---

## File Deliverables & Component Map

```text
apps/quake/
├── index.html                           # Updated with 100vw/100vh landscape canvas and HUD script tags
├── WebQuake/
│   ├── CL.js                            # Hook in CL.BaseMove for analog touch joystick movement
│   └── IN.js                            # Enhanced with TouchHUD look delta integration
└── touchHUD/
    ├── touchHUD.js                      # Core multi-touch coordinator & analog input engine
    ├── touchHUD.css                     # Cyberpunk frosted-glass styles & notch safe-area rules
    ├── weaponWheel.js                   # 8-Slot SVG radial weapon selector & cycling
    ├── hudCustomizer.js                 # Drag-and-drop layout editor & element transformer
    └── hudPresets.js                    # 2-Finger, 3-Finger, 4-Finger Claw, and Left-Handed layouts
```
