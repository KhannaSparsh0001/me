# New Theme Design Protocol (SPARSH Multiverse)

Whenever creating or modifying a theme in this repository, follow every rule below so the theme integrates cleanly with `studio.html`, `studio-server.js`, `shared/hydrator.js`, and `shared/realm-switcher.js`.

## 1. File Placement & Auto-Discovery
- Save new theme HTML files inside `theme/<slug>.html` (lowercase kebab-case, e.g., `theme/quantum-lab.html`).
- Do **not** manually add new themes to `DEFAULT_REALMS` in `shared/realm-switcher.js` or `AVAILABLE_THEMES` in `js/studio-app.js`.
- `studio-server.js` (`discoverThemeFiles()` / `GET /api/discover-themes`) automatically scans `theme/*.html` and registers unseen themes in Studio's Realm Switcher as **unselected (`enabled: false`)**.

## 2. Metadata in `<head>`
- Provide a concise `<title>` (avoid overly long prefixes).
- Optionally include discovery metadata tags read by `discoverThemeFiles()`:
  ```html
  <meta name="realm-id" content="my_theme_id">
  <meta name="realm-name" content="My Theme">
  <meta name="realm-icon" content="◈">
  ```

## 3. Mandatory Shared Scripts
- Include both shared scripts at the end of `<body>` in this order:
  ```html
  <script src="../shared/hydrator.js"></script>
  <script src="../shared/realm-switcher.js"></script>
  ```
- Optionally set `<html data-theme="<slug>">` so `shared/hydrator.js` (`detectTheme()`) identifies the theme reliably without editing `detectTheme()`.

## 4. Data & Profile Sync (`shared/hydrator.js`)
Every theme must stay in sync with `data/profile.json` using one of two patterns:
- **Pattern A — Declarative DOM Themes:**
  - Identity fields: `data-profile="name"`, `title`, `tagline`, `location`, `summary`, `email`, `github`, `linkedin`, `lor`.
  - Dynamic containers: `data-profile-container="projects"`, `experience`, `skills`, `extra-links`.
  - Section reordering/visibility: `data-section="identity"`, `experience`, `projects`, `skills`.
- **Pattern B — Canvas / Interactive / Custom-Rendered Themes (like `theme/neural.html`):**
  - Implement `window.onProfileHydrated = function(p, theme) { ... }` to hydrate identity, `p.projects`, `p.experience`, and `p.skillsList`.
  - Filter `p.projects` and `p.experience` by `targetThemes`:
    ```js
    !item.targetThemes || !item.targetThemes.length || item.targetThemes.includes('all') || item.targetThemes.includes(theme)
    ```
  - Use `window.SPARSH_HYDRATOR.getProjectLinks(proj)` (if available) for links.

## 5. Image & Media Handling
- Because theme files live under `theme/`, resolve any relative `img.src` from `data/profile.json` by prefixing `../` unless it already starts with `http://`, `https://`, `data:`, `/`, or `../`.
- For graph/canvas or dense HUD themes, keep the main stage clean and display `images` only inside the active selection/inspection view when a node or item is selected.

## 6. Realm Switcher & Preview
- `shared/realm-switcher.js` automatically provides a scaled live `<iframe>` preview for any theme not listed in `THEME_PREVIEWS`.
- Only add a custom entry to `THEME_PREVIEWS` in `shared/realm-switcher.js` if a bespoke lightweight mockup is explicitly wanted.

## 7. Verification Before Finishing
- Verify inline `<script>` syntax with `node` (`vm.Script`) and ensure no console errors.
- Confirm the theme works both standalone and via `studio-server.js` (appears unselected in Studio's Realm Switcher after **Re-Scan Themes**, and renders/previews cleanly when enabled).
