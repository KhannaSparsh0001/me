# Classic Board, Card & Logic Games — Multi-Phase Implementation Plan

Zero-dependency, lightweight (`~15–45 KB` per game) pure HTML/CSS/JS games styled in classic Windows 95 / Entertainment Pack aesthetics, built for instant mobile loading, touch + mouse play, and future Google Cloud Saves (`docs/google-save.md`).

---

## Core Design Principles
- **Zero Mobile Bloat:** Pure vanilla HTML/CSS/JS — no external frameworks, no multi-MB assets, lazy-loaded inside Win95 iframes (`0 KB` on initial page load).
- **Unified Win95 Chrome:** Classic `#c0c0c0` bevels, `#000080` status bars, crisp pixel/bitmap typography, and optional `SystemAPI.playSound()` integration.
- **Touch-First Ergonomics:** Tap-to-select + target highlights (works smoothly on ~390px phones without needing drag-and-drop), `mobileControls: 'native-touch'`, `requiresOverlay: false`.
- **Save-Ready Architecture:** Every game persists state locally (`localStorage`) and exposes `serializeState()` / `restoreState()` via a shared `game-bridge.js` so Google Sign-In cloud saves plug in cleanly later.

---

## Phase 1: Shared Game Foundation & Launcher (`apps/games/`)
**Goal:** Avoid duplicating Win95 UI, responsive board CSS, and save/load plumbing across every game.

1. **Create `apps/games/shared-game.css`:**
   - Standard Win95 toolbar, bevelled status bar, difficulty/mode selector, responsive square/card board container (`min(92vw, 72vh)`), and mobile touch target sizing (`>= 40px`).
2. **Create `apps/games/game-bridge.js`:**
   - Thin helper providing `saveState(gameId, state)` / `loadState(gameId)` backed by `localStorage` and ready for `window.parent.postMessage({ type: 'SPARSH_SAVE_STATE' | 'SPARSH_LOAD_STATE', ... })`.
3. **Launcher & Registry (`shared/appRegistry.js` + `apps/games/index.html`):**
   - Register each game (`chess`, `checkers`, `solitaire`, `connect4`, `sudoku`) in `shared/appRegistry.js` so they work from Start Menu, Terminal (`open chess`), and Arcade.
   - Add a **Win95 Games Pack** folder window (`apps/games/index.html`) + single tray/Start icon so the quick-launch bar stays uncluttered while giving 1-click access to every game.

---

## Phase 2: Flagship Strategy Pair (Chess & Checkers)
**Goal:** Ship the two core two-player / vs-AI board games first.

1. **Chess (`apps/games/chess.html`):**
   - Complete legal move engine: castling, en passant, pawn promotion modal, check/checkmate/stalemate/draw detection.
   - Modes: **2-Player Pass & Play** + **vs AI** (Minimax with Alpha-Beta pruning, Easy / Medium depth).
   - UX: Tap-to-select piece + legal-move dot highlights, last-move highlight, move history list, Undo, Flip Board, and auto-saved FEN/state.
2. **Checkers (`apps/games/checkers.html`):**
   - Standard 8×8 rules with **mandatory captures**, **multi-jump chains**, and **kinging**.
   - Modes: **2-Player Pass & Play** + **vs AI** (Alpha-Beta search).
   - UX: Clear capture-path highlights, piece counter, Undo, and auto-save.

---

## Phase 3: Win95 Entertainment Pack Classics (Solitaire & Connect Four)
**Goal:** Add iconic quick-session single-player and head-to-head classics.

1. **Klondike Solitaire (`apps/games/solitaire.html`):**
   - Classic green felt (`#008080` / `#006400`) Win95 table.
   - **Draw 1** and **Draw 3** modes, tap-to-move + auto-move to foundations, full Undo stack, score/timer, and Auto-Complete when all tableau cards are face-up.
2. **Connect Four (`apps/games/connect4.html`):**
   - 7×6 grid with smooth disc-drop animation and winning-4 highlight.
   - **2-Player** + **vs AI** (Minimax with center-column preference).

---

## Phase 4: Logic & Puzzle Pack (Sudoku + Optional Extras)
**Goal:** Add a replayable daily logic puzzle.

1. **Sudoku (`apps/games/sudoku.html`):**
   - Deterministic unique-solution puzzle generator (**Easy / Medium / Hard**).
   - **Pencil/Notes mode** toggle, conflict highlighting, hint button, timer, and auto-save.
2. **Optional Phase 4b (if desired later):** Reversi/Othello or 15-Puzzle.

---

## Phase 5: Integration & Verification
1. **Desktop & Mobile Testing:**
   - Verify each game inside `index.html` Win95 windows on desktop (cascading, resize/fullscreen, taskbar tab close) and mobile (~390px `retro-fullscreen`, no horizontal overflow, responsive tap targets).
2. **AI & Rules Verification:**
   - Run Node unit tests on Chess move legality (castling, en passant, checkmate), Checkers multi-jump forced captures, and Sudoku board validity.
3. **Persistence Check:**
   - Verify mid-game reload restores exact board state from `localStorage` via `game-bridge.js`.
