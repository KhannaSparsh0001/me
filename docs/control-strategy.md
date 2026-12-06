# Mobile Control Strategy & Open-Source Module Plan (`retro-touchpad`)

Roadmap for unifying mobile touch controls across desktop-first web games/apps and extracting `shared/retroTouchPad.js` into a standalone, downloadable open-source package.

---

## 1. Current Architecture & Game Input Endpoints

| Engine / Type | Examples | Exposed Input Endpoints | Current Adapter |
| :--- | :--- | :--- | :--- |
| **JS-DOS / Emscripten SDL** | `doom`, `wolf3d` | `KeyboardEvent` (`keydown`/`keyup` with `key`, `code`, `keyCode`, `which`, `location`) on focused `<canvas>`, `document`, `window` | `shared/retroTouchPad.js` inside iframe (`requiresOverlay: false` in `shared/appRegistry.js`) |
| **WebQuake** | `quake` | `KeyboardEvent` -> `Key.Event(key, down)` (`Key.js`); Mouse look via `document.onmousemove` + `requestPointerLock` (`IN.js`) | Parent `.mobile-game-overlay` in `js/win95-desktop.js` (`requiresOverlay: true`) |
| **HTML5 / DOM / Canvas** | `2048`, `penny-farthing`, `mahjong` | Native `touchstart`/`touchmove`/`touchend`, `pointerdown`/`click`, `Arrow*` `KeyboardEvent` | Native touch (`mobileControls: 'native-touch'`) |

---

## 2. What Is Already Built (`shared/retroTouchPad.js` Core)
- Zero-dependency single-file IIFE (~16 KB).
- 8-way analog-style touch-slide thumbstick (`ArrowUp/Down/Left/Right`) with deadzone.
- Right-half swipe-to-turn look zone (`.rtp-look-zone`).
- Multi-key combo buttons (one-tap strafe `◀ S` / `S ▶` = `Alt` + `ArrowLeft`/`ArrowRight`), toggle buttons (`RUN`), and cycle buttons (`WPN`).
- Dynamic `<canvas>` lookup + `tabIndex = -1` focus guard (handles async Emscripten canvas mounts).
- Stuck-key cleanup (`releaseAllKeys()` on `blur`, `pagehide`, and `visibilitychange`).
- Haptic feedback (`navigator.vibrate`) + safe-area mobile CSS.

---

## 3. Steps to Package as a Standalone Open-Source Repo

### A. Code Generalization (Decouple from `me`)
1. **Remove host coupling:** Remove `global.parent.AppRegistry.isMobile()` check; rely purely on `(pointer: coarse)` / touch detection + `force: true` option for desktop testing.
2. **Config-Driven Presets & Custom Schema:**
   - Built-in presets: `'fps'`, `'wasd'`, `'platformer'`, `'terminal'`, `'custom'`.
   - Declarative options:
     ```js
     TouchPad.init({
       preset: 'fps', // or 'wasd' | 'platformer' | 'terminal' | 'custom'
       dpad: { mode: 'arrows', deadzone: 0.14 },
       lookZone: { enabled: true, mode: 'keys', sensitivity: 1.0 }, // 'keys' | 'mousemove' | 'callback'
       buttons: [
         { label: 'FIRE', key: 'Control', variant: 'fire' },
         { label: '◀ S', combo: ['Alt', 'ArrowLeft'] },
         { label: 'RUN', key: 'Shift', toggle: true },
         { label: 'WPN', cycle: ['1', '2', '3', '4', '5', '6', '7'] }
       ],
       haptics: true,
       force: false
     });
     ```
3. **Flexible Look-Zone Modes:** Support `keys` (JS-DOS), `mousemove` deltas (Pointer Lock / WebQuake / Three.js), and `onLook(dx, dy)` callback.
4. **Lifecycle Cleanup:** Add `TouchPad.destroy()` to cleanly remove DOM elements and window listeners for SPA frameworks.
5. **UMD + ESM Support:** Zero-dependency module working in both `<script src="...">` and `import TouchPad from '...'`.

### B. Target Repository Structure
```text
retro-touchpad/
├── src/
│   └── retro-touchpad.js   # Zero-dependency UMD + ESM source
├── demo/
│   └── index.html          # Interactive playground (preset switcher + live key-event monitor)
├── test/
│   └── touchpad.test.js    # Unit tests (key dispatch, stuck-key cleanup, presets)
├── package.json
├── LICENSE                 # MIT
└── README.md               # Usage, presets, API table, CDN & npm instructions
```

### C. Distribution Channels (How Developers Download It)
1. **Direct CDN (`<script>` tag via jsDelivr):**
   ```html
   <script src="https://cdn.jsdelivr.net/gh/KhannaSparsh0001/retro-touchpad@v1.0.0/src/retro-touchpad.js"></script>
   ```
2. **npm (`npm install retro-touchpad`):** Publish via `npm publish` with `"main"`, `"module"`, `"exports"`, and `"license": "MIT"` in `package.json`.
3. **GitHub Releases + Live Demo:** Tag `v1.0.0` for direct `.zip`/`.js` downloads and enable GitHub Pages on `/demo` so users can test presets on mobile.

---

## 4. Future Scope (v2)
- **Physical Bluetooth / USB Controller Support:** Poll `navigator.getGamepads()` in `requestAnimationFrame` and map axes/buttons to the same `dispatchKey` / look pipeline so Xbox, PlayStation, and Backbone controllers work automatically.
