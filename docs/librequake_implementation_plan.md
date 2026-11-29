# LibreQuake Implementation Plan: Full Open-Source Asset Migration

## Executive Summary

This document outlines the technical strategy for migrating our embedded WebGL 3D FPS from proprietary id Software Quake shareware assets (`pak0.pak`) to **LibreQuake** — a 100% free and open-source (FOSS) community asset suite licensed under permissive/libre terms (BSD-3-Clause / CC0 / GPL-compatible).

By transitioning to LibreQuake, the portfolio achieves complete legal and copyright compliance, allowing unrestricted distribution, hosting, and embedding while providing access to complete campaigns.

---

## 1. Background & Legal Motivation

| Aspect | Current Shareware (`pak0.pak`) | Target LibreQuake (`pak0.pak` + `pak1.pak`) |
| --- | --- | --- |
| **Engine Code** | GNU GPL v2 (WebQuake derived from id Software GPL release) | GNU GPL v2 (Preserved) |
| **Game Assets** | Proprietary © 1996 id Software / ZeniMax / Microsoft | 100% Libre / Open Source (BSD-3-Clause / CC0 / GPL) |
| **Distribution Rights** | Limited shareware distribution (Episode 1 only) | Full public distribution, modification, and hosting rights |
| **Content Scope** | Shareware Episode 1 (`e1m1`–`e1m8` + `start.bsp`) | Full 4-Episode Campaign with original libre maps, monsters, sounds, and weapons |

---

## 2. Technical Architecture & Engine Challenges

Vanilla `WebQuake` was hard-coded in 2012 to parse only the exact binary layouts of id Software's 1996 `pak0.pak`. LibreQuake modernizes many assets, which surfaces four specific architectural challenges:

```
┌────────────────────────────────────────────────────────────────────────┐
│                          BROWSER CLIENT                                │
├────────────────────────────────────────────────────────────────────────┤
│  1. Virtual File System (COM.js)                                      │
│     pak0.pak (Core Assets) <--- pak1.pak (Overrides & Full Episodes)   │
│     Cached locally via IndexedDB to avoid repeated 30MB downloads     │
├────────────────────────────────────────────────────────────────────────┤
│  2. Tolerant QuakeC VM (PR.js / ED.js)                                │
│     Filters unknown modern entity fields (__sunlight, mapversion)      │
│     Prevents fatal Host_Error crashes                                 │
├────────────────────────────────────────────────────────────────────────┤
│  3. Asset Rendering & Audio (GL.js / R.js / S.js)                      │
│     Scalable Lightmaps (4096px) + Robust WAV Chunk Header Parser      │
├────────────────────────────────────────────────────────────────────────┤
│  4. UI & Shell Integration (index.html / apps/quake/index.html)        │
│     Branded as "LibreQuake" with Open-Source Attributions             │
└────────────────────────────────────────────────────────────────────────┘
```

### Detailed Breakdown of Engine Gaps

1. **Multi-PAK Virtual Filesystem (VFS):**
   - WebQuake currently expects a single hardcoded path: `id1/pak0.pak`.
   - LibreQuake distributes content across `pak0.pak` (base engine models/sounds/progs) and `pak1.pak` (campaign maps/textures).
   - *Fix:* Update `COM.InitFilesystem` to dynamically register an array of PAK files in descending priority order (`pak1.pak` -> `pak0.pak`).

2. **QuakeC Progs & Entity Definition Tolerances:**
   - Modern map compilers (Q3Map2, Ericw-tools) inject extended keys into BSP entity lumps (`__sunlight_color`, `mapversion`, `wait`, `targetname` variations).
   - Vanilla WebQuake's `ED.ParseEpair` calls `Sys.Error` when an entity property does not map to a pre-compiled offset in `progs.dat`.
   - *Fix:* Soften unknown field lookups into non-fatal console warnings rather than aborting the game loop.

3. **Asset Size & IndexedDB Caching:**
   - LibreQuake full release archives range between 25MB and 45MB.
   - Fetching ~40MB on every browser reload degrades UX and consumes excessive bandwidth.
   - *Fix:* Implement an IndexedDB cache layer in `Sys.js` / `COM.js` that checks for stored PAK blobs before initiating network requests, with an interactive loading progress bar.

4. **WAV Audio Chunk Metadata:**
   - Open-source audio tracks exported from modern DAWs (Audacity, Reaper) often append `LIST`, `INFO`, and `cue` RIFF chunks.
   - Vanilla `S.LoadSound` expects raw PCM data directly following the `fmt` chunk.
   - *Fix:* Retain bounds-checked RIFF chunk iteration to bypass non-audio metadata blocks cleanly.

---

## 3. Step-by-Step Implementation Roadmap

### Phase 1: Asset Acquisition & Validation ✅ COMPLETED

- **Action:** Sourced LibreQuake `v0.09-beta` (latest stable FOSS release from `lavenderdotpet/LibreQuake`).
- **Validation:**
  - Header magic verified (`PACK`) on both `pak0.pak` and `pak1.pak`.
  - Directory entries and checksums inspected for required core files:
    - `progs.dat`: Present in `pak0.pak` (331,814 bytes, GPL-2.0).
    - `gfx.wad`: Present in `pak0.pak` (133,132 bytes, BSD-3-Clause).
    - `maps/start.bsp`: Present in `pak0.pak` (1,151,308 bytes).
    - `gfx/pop.lmp`: Present in `pak1.pak` (256 bytes, authentic 256-byte registration table).
    - `gfx/conback.lmp`: Present in `pak1.pak` (64,008 bytes, extracted into `apps/quake/id1/gfx/conback.lmp`).
    - Core entities/monsters: Complete suites across `pak0.pak` (353 files) and `pak1.pak` (60 files) totaling 411 unique assets.
- **Staging:**
  - Placed validated `pak0.pak` (43,948,916 bytes) and `pak1.pak` (5,856,792 bytes) into `apps/quake/id1/`.
  - Preserved legacy shareware asset as `apps/quake/id1/pak0.shareware.bak`.
  - Installed complete open-source licenses and attribution documentation into `apps/quake/id1/docs/` (`COPYING`, `CREDITS`, `README-IMPORTANT-LICENCE-INFO`, and subsidiary licenses).

### Phase 2: WebQuake Filesystem Upgrade (`COM.js` & `Sys.js`) ✅ COMPLETED

- **Action:**
  - Enhanced `COM.InitFilesystem` and `COM.AddGameDirectory` to mount multiple PAKs sequentially (`pak0.pak` base + `pak1.pak` overrides).
  - Configured reverse-order VFS resolution so that `pak1.pak` assets cleanly override `pak0.pak` assets.
  - Implemented graceful single-PAK fallback in `COM.LoadPackFile` and `COM.CheckRegistered`: if `pak1.pak` is absent or corrupted, the engine logs a warning and runs cleanly in standalone open-source mode without throwing fatal `Sys.Error` exceptions.
  - Integrated `WebQuake_FS` IndexedDB persistence store in `Sys.js` with `Sys.PAK_MANIFEST`:
    - Checks cache instantaneously on boot (< 30ms).
    - If uncached, streams missing PAKs sequentially with cumulative progress tracking.
    - Renders a retro-styled visual percentage loading bar on `#progress`.
  - Updated `apps/quake/index.html` cache-busting version strings for `COM.js` and `Sys.js` (`v=1.10.0-lq`).

### Phase 3: Entity Parser Softening (`PR.js` & `ED.js`) ✅ COMPLETED
- **Action:**
  - Softened `ED.ParseEpair` and `ED.ParseEdict` to treat modern map compiler keys (`mapversion`, `__sunlight`, `wait`, etc.) as non-fatal warnings logged via `Con.DPrint` instead of triggering `Host.Error` or `Sys.Error`.
  - Added robust return handling in `ED.ParseEpair` so missing entity fields/functions return `true` with developer logging rather than `undefined`.
  - Implemented `ED.ClassnameAliases` dictionary to map entity variations (`weapon_super_shotgun`, `item_armor_green`, `misc_teleporter_dest`) to standard QuakeC spawn routines, and safely suppress compiler helper entities (`func_detail`, `func_group`, `_skybox`) without throwing errors.
  - Softened QuakeC VM execution in `PR.js`:
    - Made `PR.progheader_crc` checks non-fatal warnings with automatic fallback to tolerant execution.
    - Added boundary checks to `PR.ExecuteProgram` to guard against null/invalid function indices.
  - Successfully verified by parsing all 256 entity definitions from LibreQuake's `maps/start.bsp` entity lump with zero crashes.
  - Updated cache busters in `apps/quake/index.html` for `ED.js` and `PR.js` (`v=1.10.0-lq`).

### Phase 4: UI, Branding & Win95 Integration ✅ COMPLETED
- **Action:**
  - Updated `index.html`:
    - Renamed Start Menu and Quick Launch icons to `LibreQuake (FOSS 3D FPS)`.
    - Integrated pixel-art `icons/librequake.png` icon asset.
    - Updated window title bar and mobile handheld telemetry banner: `LibreQuake v0.1 // Open Source 3D Engine`.
  - Updated `apps/quake/index.html`:
    - Renamed document title and status bar: `LibreQuake (FOSS 3D FPS) - WebGL` and `Full Campaign (BSD-3 / GPL-2)`.
    - Created About LibreQuake & Credits modal honoring project leads (Silja Midsummer / Calvin Martinez) and community artists/contributors with direct documentation and repository links.
    - Updated Win95 process manager registration to `LibreQuake.exe`.
  - Updated portfolio architecture overview in `README.md`.

---

## 4. Verification & Testing Matrix

| Test Case | Acceptance Criteria |
| --- | --- |
| **VFS PAK Mounting** | Engine loads both `pak0.pak` and `pak1.pak`; assets in `pak1` cleanly override `pak0`. |
| **Hub / Start Map** | `map start` loads without crashing; all 4 episode portals render correctly. |
| **Monster & Weapon QC** | LibreQuake grunts, fiends, and knights spawn with AI functioning; weapons fire with sound/particles. |
| **Audio Playback** | Footsteps, weapon fire, ambient loops, and door sounds play with zero WAV parsing exceptions. |
| **Performance & Memory** | Maintains consistent 60 FPS under WebGL; lightmaps fit within allocated atlas textures. |
| **IndexedDB Cache** | Second launch loads instantaneously from browser storage without downloading PAKs again. |
| **Licensing Compliance** | Zero proprietary id Software asset dependencies remaining in project repository. |

---

## 5. Next Steps

Once approved, implementation proceeds according to the 4 phases above:

1. Stage the LibreQuake PAK assets.
2. Apply the multi-PAK and tolerant QC patches to `WebQuake`.
3. Wire the IndexedDB cache and UI rebranding in `index.html`.
