# SPARSH Studio // Master 2-Phased Implementation Plan

## Architectural Overview

This plan solves the two foundational architectural challenges of the SPARSH Multiverse portfolio:
1. **The Heterogeneous Markup Challenge**: Different themes use fundamentally different HTML vocabularies (Win95 windows, Bloomberg terminal cards, broadsheet newspaper columns, executive resume items, card testbeds). Blindly appending generic markup breaks their aesthetics. We need theme-aware component adapters, missing section alerts, and per-theme section reordering.
2. **The Universal Realm Switcher**: Replacing hardcoded navbar links across 15+ templates with a unified, importable web component managed from a dedicated Studio deck, featuring a non-destructive comment-out baking engine.

---

```mermaid
flowchart TD
    subgraph PHASE 1: Heterogeneous Theme Architecture & Section Order
        A[Theme Section Inspector Engine] --> B[Missing Section Alerts in Studio]
        B --> C[Per-Theme Section Reordering Deck]
        C --> D[Theme Component Adapters: Native HTML Dialects]
        D --> E[False Theme Native Experience Section]
    end

    subgraph PHASE 2: Universal Realm Switcher & Delta Diff Engine
        F[shared/realm-switcher.js Component] --> G[Dedicated Studio Realm Switcher Tab]
        G --> H[Smart Comment-Out Static Baker]
        H --> I[Granular Delta Diff Action Engine]
        I --> J[Pre-Implementation Review Modal]
    end

    E --> K[Unified Multiverse Execution]
    J --> K
```

---

## Phase 1: Heterogeneous Theme Engine & Section Ordering Deck

### 1. The Core Problem Solved
You rejected Option A (blind auto-append at bottom) because templates cannot accept arbitrary markup without visual breakage. In Phase 1, we implement **Theme-Aware Component Adapters** and a **Section Reordering Deck**.

### 2. Concrete Components & Specifications

#### 1.1 Theme Section Inspector & Scanner Engine
* **File**: `studio-server.js` (`/api/scan-theme-sections`)
* Scans each HTML theme file to inspect which semantic section containers exist:
  * `identity`: `[data-profile="name"]` or header block
  * `projects`: `[data-profile-container="projects"]`
  * `skills`: `[data-profile-container="skills"]`
  * `experience`: `[data-profile-container="experience"]`
* Returns a live matrix of which sections are natively supported by each theme.

#### 1.2 Missing Section Alert & Safe Ingestion
* **Location**: Pre-Implementation Modal & Section Deck in `studio.html`
* When a role or project targets a theme that lacks that section (e.g. `false_test` or `newspaper` missing `experience`):
  * **Live Alert**: Displays a warning chip:
    > ⚠️ *Theme "False Test Realm" does not have an Experience section.*
  * **One-Click Ingestion Button**: `[+ Add Native Section to Theme]`
  * When clicked, the server writes the theme's native container block into the file at the appropriate structural location (not blindly at the bottom).

#### 1.3 Per-Theme Section Reordering Deck
* **Data Schema** in `data/profile.json`:
  ```json
  "themeConfigs": {
    "false_test": {
      "sectionOrder": ["identity", "experience", "projects", "skills"],
      "hiddenSections": []
    },
    "newspaper": {
      "sectionOrder": ["identity", "projects", "skills"],
      "hiddenSections": ["experience"]
    }
  }
  ```
* **Studio UI**: Inside Studio, you can select any theme from a dropdown and arrange its section order with `[↑]` and `[↓]` controls or toggle section visibility.

#### 1.4 Native Theme Component Adapters
Instead of injecting identical markup into every theme, the baking engine in `studio-server.js` and hydrator in `shared/hydrator.js` apply theme-specific templates:
* **Resume Dialect (`resume.html`)**: `<article class="experience-item">` with `.item-role-org`, `.bullet-list`.
* **Card Dialect (`false-theme.html`)**: `.card` with `Space Grotesk` headers, `#111827` background, and `.badge` tags.
* **Fintech Dialect (`modern-fintech.html`)**: `.terminal-card` with monospace timestamp pills and latency telemetry styling.
* **Newspaper Dialect (`newspaper.html`)**: Multi-column headline articles with drop caps and serif typography.

#### 1.5 False Theme Correction
* Upgrade [false-theme.html](file:///c:/users/khanna/projects/me/false-theme.html) to include `[4] WORK EXPERIENCE & LEADERSHIP` with `<div data-profile-container="experience">` matching its dark card theme.

---

## Phase 2: Universal Realm Switcher & Delta Diff Engine

### 1. The Core Problem Solved
Currently, each theme either has hardcoded links or no way to jump between realms. Manually updating 15+ files whenever a theme is added/removed is unmaintainable. Phase 2 introduces a reusable component, a dedicated Studio manager, smart commenting-out, and an actionable delta diff.

### 2. Concrete Components & Specifications

#### 2.1 Reusable Universal Switcher Component (`shared/realm-switcher.js`)
* **Zero-Dependency Script**: Can be imported by any theme via `<script src="shared/realm-switcher.js"></script>`.
* **Native Theme Preservation**:
  * Automatically detects `index.html` (Win95 Desktop & Start Menu) and `resume.html` (Executive action bar & native select).
  * **Completely disables itself** on these two files, preserving their bespoke UI.
* **Universal Floating Dock**: On all other themes, renders an elegant glassmorphism dropdown dock (`top: 14px; right: 18px; z-index: 9999`) that adapts to light/dark host pages.

#### 2.2 Dedicated Studio Tab: "🌐 Realm Switcher Deck"
* Added as a primary tab in the `studio.html` sidebar.
* **Features**:
  * **Theme Checklist**: Check/uncheck which themes are enabled in the universal dropdown.
  * **Reorder Engine**: `[↑]` `[↓]` to control the sequence of themes in the dropdown.
  * **Custom Display Labels**: Rename display names (e.g. "▲ HFT Fintech" vs "Fintech Terminal").
  * **Live Interactive Preview**: Test the switcher dropdown directly inside Studio.

#### 2.3 Non-Destructive "Comment-Out" Static Baker
* When a theme is disabled in Studio, the server baker in `studio-server.js` does **not** erase it from templates.
* It wraps the option in HTML comments:
  ```html
  <!-- SPARSH REALM SWITCHER (MANAGED BY STUDIO) -->
  <select class="realm-select" onchange="if(this.value) window.location.href=this.value">
      <option value="index.html">⊞ Win95 OS</option>
      <option value="modern-fintech.html">▲ HFT Fintech</option>
      <option value="space-theme.html">✦ Space HUD</option>
      <!-- <option value="jyotish-ephemeris.html">♈ Jyotish Ephemeris (Disabled in Studio)</option> -->
      <!-- <option value="secret.html">*** BSOD Recovery (Disabled in Studio)</option> -->
      <option value="false-theme.html">🧪 False Test Realm</option>
  </select>
  <!-- END SPARSH REALM SWITCHER -->
  ```
* Re-enabling the theme in Studio automatically uncomments it.

#### 2.4 Granular Actionable Delta Diff Calculator
* Upgrades `generateDiffSummary()` in `studio.html` to compare `initialSnapshot` against active `state`:
  * **Roles**: `+ Added Role: "Generative AI Intern" @ "PG Tech Solutions" (Nov 2025 - Present)`
  * **Projects**: `~ Modified Project "ReV": added Live Demo URL "https://..."`
  * **Skills Movement**: `+ Activated Skill "LangGraph" to Live Resume`, `↓ Stashed "Docker"`
  * **Switcher State**: `<!-- Commented Out Switcher Entry: "Jyotish Ephemeris" -->`
  * **Theme Sync Targets**: `✓ Syncing to 4 selected themes; 8 themes excluded`
  * **Clean State**: `✓ No modifications made since last sync (working tree clean)`

---

## Execution Matrix & Deliverables

| Deliverable | Phase | Files Touched |
| :--- | :--- | :--- |
| **Theme Section Inspector** | Phase 1 | `studio-server.js` (`/api/scan-theme-sections`) |
| **Section Reordering UI & Missing Alert** | Phase 1 | `studio.html`, `data/profile.json` |
| **Theme Component Adapters** | Phase 1 | `studio-server.js` (`bakeThemeHtmlFiles`), `shared/hydrator.js` |
| **False Theme Native Role Section** | Phase 1 | `false-theme.html` |
| **Universal Switcher Script** | Phase 2 | `shared/realm-switcher.js` |
| **Studio Switcher Management Tab** | Phase 2 | `studio.html` (`#tab-content-switcher`) |
| **Comment-Out Static Baker** | Phase 2 | `studio-server.js` |
| **Actionable Delta Diff Calculator** | Phase 2 | `studio.html` (`computeActionableDiff`) |
