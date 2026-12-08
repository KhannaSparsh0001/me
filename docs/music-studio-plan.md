# SPARSH OS Music Studio — Multi-Phase Implementation Plan

Lightweight, offline-capable Web Audio chiptune DAW & tracker integrated into SPARSH OS (`apps/music-studio/`).

## Phase 1: Audio Engine, Lookahead Sequencer & Shell
- `apps/music-studio/audio-engine.js`: Web Audio synth (`square`, `triangle`, `sawtooth`, `sine`), noise-based percussion (`kick`, `snare`, `hihat`), per-channel ADSR + volume + pitch, shared feedback Delay & algorithmic Impulse Reverb, and `AnalyserNode` for real-time oscilloscope visualization.
- `apps/music-studio/sequencer.js`: Lookahead scheduler (`25ms` tick + `100ms` `audioCtx.currentTime` lookahead), BPM (`60–200`), time signatures (`4/4`, `3/4`, `6/8`), play/pause/stop, and loop control.
- `apps/music-studio/index.html` & `studio.css`: Dark retro tracker workstation with transport bar, live oscilloscope, 4-channel Mute/Solo/ADSR/FX rack, and starter chiptune pattern.
- `icons/music-studio.svg`, `shared/appRegistry.js` (`music-studio`), and `#quick-launch` shortcut in `index.html`.

## Phase 2: Interactive Piano Roll & Editing Shortcuts
- `apps/music-studio/piano-roll.js`: Scrollable pitch (`C2–B6`) × step grid, audition keys, click/tap add/remove, drag move, drag-edge duration resize, snap-to-grid (`1/4`, `1/8`, `1/16`), and keyboard shortcuts (`Space`, `Delete`, `Arrows`, `Ctrl+D`).

## Phase 3: Pattern & Song Arrangement
- Multi-pattern CRUD (create, duplicate, rename, delete) per track + Song Timeline arranger (`Pattern` vs `Song` playback mode).

## Phase 4: Project Persistence, JSON, WAV & MIDI Export
- `apps/music-studio/project-store.js`: New/Open/Save/Save As, `localStorage` autosave, JSON import/export, offline `OfflineAudioContext` 16-bit PCM `.wav` export, and SMF Type 1 `.mid` export.

## Phase 5: Verification & Polish
- Unit tests for step timing, JSON round-trip, WAV RIFF header, and MIDI binary headers + responsive desktop/mobile verification.
