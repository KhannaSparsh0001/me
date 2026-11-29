# Sparsh Khanna — Interactive Multiverse Developer Portfolio

A tactile, multi-paradigm developer portfolio that reimagines the personal website as an explorable operating system, multi-dimensional multiverse, and interactive retro gaming playground.

**Live Site:** [khannasparsh.cv](https://khannasparsh.cv) • **Flagship OS:** [Windows 95 Web Desktop](https://khannasparsh.cv/index.html)

---

## Overview

Most portfolio websites are passive scrolling landing pages. This repository explores a different philosophy: **visiting a portfolio should feel like booting an application or stepping into an alternate computing reality.**

The primary experience is a fully functional, browser-based Windows 95 desktop environment featuring draggable/resizable windows, active process management, retro sound design, a command-line terminal, and authentic in-browser ports of classic games—all running as a zero-framework, static deployment.

Across 12+ interconnected alternate themes, the portfolio translates developer background, AI engineering projects, and systems experience into distinct design dialects linked by a universal magnetic realm switcher.

---

## 🌌 The Multiverse Navigation System

All alternate themes are interconnected via the **Universal Magnetic Realm Switcher** (`shared/realm-switcher.js`):

- **Floating Magnetic Draggable Orb:** An AssistiveTouch-style orb that can be dragged freely across the screen on desktop and mobile, spring-snapping to the nearest wall with persistent positioning via `localStorage`.
- **100% Solid Opaque Preview Modal:** Zero background bleed-through, featuring single-row theme lists and real-time interactive canvas mockups with category badges, vibe descriptions, and instant dimensional warping.
- **Strict Native Preservation:** Preserves the authentic native layouts of `index.html` (Win95 Desktop & Start Menu) and `resume.html` (Executive action bar) without intrusive floating overlays.

---

## 🖥️ Flagship Experiences (Stable & Recommended)

### 1. Windows 95 Desktop OS (`index.html`)
The main entry point to the portfolio:
- **Window Manager:** Draggable, resizable retro windows with z-index stacking, taskbar management, and Start Menu navigation.
- **Classic Games:** Native in-browser WebGL & WASM execution of:
  - **LibreQuake (FOSS 3D FPS):** Native WebGL 3D port running 100% free and open-source LibreQuake assets with WASD movement, fluid mouselook, and dedicated mobile touch controls.
  - **DOOM & Wolfenstein 3D:** JS-DOS engine ports with responsive mobile overlays.
  - **Minesweeper, 2048, Mahjong:** Classic desktop mini-games.
- **Productivity Apps:** Interactive Terminal, Notepad, Paint, System Monitor, and Winamp music player.
- **Guestbook:** Live visitor message board powered serverlessly via GitHub Issues API.

### 2. Executive Minimal Resume (`resume.html`)
- An ATS-friendly, distraction-free, print-optimized technical resume designed for rapid scanning by recruiters and engineering managers.

---

## 🧪 Multiverse Themes & Dimensions

Each theme reimagines the portfolio through a distinct visual, historical, or technical paradigm:

| Realm | File | Dialect & Technical Concept | Status |
|---|---|---|---|
| **Win95 Desktop OS** | [`index.html`](index.html) | Authentic 1995 desktop OS with draggable windows, Start menu, and retro audio. | 🟢 Stable |
| **Normal Resume** | [`resume.html`](resume.html) | Distraction-free, ATS-optimized executive resume for rapid scanning. | 🟢 Stable |
| **HFT Fintech Terminal** | [`modern-fintech.html`](modern-fintech.html) | High-frequency trading desk with live order books, candlestick charts, and telemetry feeds. | 🟢 Active |
| **Space HUD & Flight Deck** | [`space-theme.html`](space-theme.html) | Heads-up flight telemetry with orbital vector navigation, telemetry coordinate grids, and targeting systems. | 🟢 Active |
| **Linux Shell & TTY** | [`terminal.html`](terminal.html) | Interactive VT100 Bourne-Again (bash) shell with live executable commands and CRT scanlines. | 🟢 Active |
| **The Daily Khanna** | [`newspaper.html`](newspaper.html) | Late 19th-century vintage broadsheet newspaper with multi-column typography and editorial dispatches. | 🟢 Active |
| **Synthwave 1986 Arcade** | [`arcade.html`](arcade.html) | 1980s coin-op cabinet with neon vector marquees, CRT scanlines, and 8-bit chip tunes. | 🟢 Active |
| **Ask HN Thread** | [`hacker-news.html`](hacker-news.html) | Minimalist Hacker News discussion board with clean nested threads and karma scoring. | 🟢 Active |
| **Isometric Studio** | [`isometric-studio.html`](isometric-studio.html) | 2.5D pixel art developer studio with interactive workstation monitors, clickable nodes, and cat. | 🟢 Active |
| **16-Bit Obsidian RPG** | [`obsidian-codex.html`](obsidian-codex.html) | Dark fantasy RPG interface with quest maps, spellbooks, inventory stats, and retro HP bars. | 🟢 Active |
| **Hardware EDA Blueprint** | [`blueprint-pcb.html`](blueprint-pcb.html) | Circuit schematic with millimeter grids, QFP-64 MCU pinouts, and live oscilloscope waveforms. | ⚠️ Experimental |
| **Ticket Vending Machine** | [`shokkenki.html`](shokkenki.html) | Japanese mechanical meal ticket dispenser with physics-enabled coin slot and thermal receipt output. | ⚠️ Experimental |
| **Vedic Ephemeris** | [`jyotish-ephemeris.html`](jyotish-ephemeris.html) | Vedic astronomical ephemeris charting planetary longitudes, nakshatras, and celestial houses. | ⚠️ Experimental |
| **Multiverse Studio** | [`studio.html`](studio.html) | Real-time configurator for reordering, customizing, and previewing multiverse themes. | 🛠️ Tools |

---

## 🎮 Gaming & Emulation Engine

- **LibreQuake (FOSS 3D FPS):** WebGL-accelerated WebQuake runtime with 100% libre community assets, dynamic aspect-ratio containment, mouse-look aiming, and custom mobile control overlays.
- **DOOM & Wolfenstein 3D:** JS-DOS WASM runtime with low-latency audio emulation.
- **Mini-Games:** Canvas-based 2048, tile-matching Mahjong, and authentic Win95 Minesweeper.

---

## 🛠️ Technology Stack

- **Frontend Core:** Pure Semantic HTML5, Modern CSS3 (Grid, Flexbox, Scanline Shaders, CSS Variables), Vanilla JavaScript (ES6+).
- **Graphics & 3D:** WebGL 1.0 (WebQuake), HTML5 Canvas 2D, SVG Isometric geometry.
- **Audio Engineering:** Native **Web Audio API** (polyphonic procedural chiptune synthesizers, noise generators, lo-fi chord progressions, ambient rain generators).
- **Emulation & Runtime:** JS-DOS (v6.22 WASM), WebQuake WASM/WebGL engine.
- **Persistence & API:** GitHub Issues REST API (serverless guestbook), LocalStorage/SessionStorage for UI state and orb dock coordinates.
- **Zero Heavy Frameworks:** 100% static, fast-loading, zero npm build dependencies.

---

## 📁 Project Structure

```text
├── index.html                      # Windows 95 Desktop OS (Main Flagship)
├── resume.html                     # Executive Minimal Resume (ATS-friendly)
├── style.css                       # Primary Win95 OS Stylesheet
│
├── [Multiverse Themes]
│   ├── modern-fintech.html         # HFT Bloomberg Terminal
│   ├── space-theme.html            # Deep Space HUD & Flight Deck
│   ├── terminal.html               # VT100 Linux Shell
│   ├── newspaper.html              # The Daily Khanna Broadsheet
│   ├── arcade.html                 # Synthwave 1986 Arcade Cabinet
│   ├── hacker-news.html            # Minimalist Ask HN Discussion Board
│   ├── isometric-studio.html       # 2.5D Isometric Pixel Studio
│   ├── obsidian-codex.html         # 16-Bit Obsidian RPG Codex
│   ├── blueprint-pcb.html          # Hardware Circuit Schematic
│   ├── shokkenki.html              # Japanese Ticket Vending Machine
│   ├── jyotish-ephemeris.html      # Vedic Planetary Ephemeris
│   └── studio.html                 # Multiverse Studio & Theme Configurator
│
├── apps/                           # Desktop & Retro Applications
│   ├── quake/                      # WebGL Quake 1 Engine & Assets
│   ├── doom/                       # JS-DOS DOOM Runner
│   ├── wolf3d/                     # JS-DOS Wolfenstein 3D Runner
│   ├── notepad/                    # Retro Text Editor
│   ├── paint/                      # In-Browser Canvas Paint App
│   ├── winamp/                     # Nostalgic Music Player
│   └── guestbook/                  # GitHub Issues-Powered Guestbook
│
├── shared/                         # Cross-Theme Infrastructure
│   ├── realm-switcher.js           # Universal Magnetic Draggable Switcher Orb & Modal
│   ├── windowManager.js            # Win95 Window Lifecycle & Z-Stacking
│   ├── processManager.js           # Simulated Process Lifecycle
│   └── dimensionalAudio.js         # Procedural Web Audio Sound Engine
│
└── data/
    └── profile.json                # Single Source of Truth Profile & Realm Config
```

---

## 👤 Author

**Sparsh Khanna**  
*Systems & AI Engineer*

- **Website:** [khannasparsh.cv](https://khannasparsh.cv)
- **GitHub:** [@KhannaSparsh0001](https://github.com/KhannaSparsh0001)

---

*Still under construction — just like every good operating system.*
