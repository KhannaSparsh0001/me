# Future Scope

This document captures planned architectural upgrades that are intentionally deferred for a future iteration.

---

## 1. Remote Phone-Editable Studio (`/api/studio` + `/api/profile`)

Currently, `studio.html` is excluded from public Vercel deployments via `.vercelignore` and runs locally via `node studio-server.js` (`npm run studio`).

To enable **authenticated remote editing from a phone or any browser** while keeping the public portfolio read-only:

### Architecture
1. **Environment Secrets (Vercel Dashboard Only — never committed to Git):**
   - `STUDIO_PASSWORD`: Admin passphrase protecting access to the Studio UI and write API.
   - `STUDIO_SESSION_SECRET`: Signing key for `HttpOnly`, `Secure`, `SameSite=Strict` session cookies.
   - `GITHUB_TOKEN`: Fine-grained GitHub Personal Access Token scoped **strictly** to `KhannaSparsh0001/me` (`Contents: Read & Write`).
2. **Protected Studio Endpoint (`/api/studio`):**
   - Keep `studio.html` excluded from public static hosting (served only by `/api/studio` after verifying the signed session cookie).
   - Unauthenticated requests receive `401 Unauthorized` or a minimal login prompt.
3. **Remote Persistence Endpoint (`/api/profile`):**
   - `GET /api/profile` reads `data/profile.json`.
   - `POST /api/profile` validates the session cookie and updates `data/profile.json` directly in `KhannaSparsh0001/me` via the **GitHub Contents API** (`PUT /repos/{owner}/{repo}/contents/data/profile.json`).
   - GitHub commit triggers an automatic Vercel redeploy (~20–30s), and `shared/hydrator.js` serves the updated data across all themes.

---

## 2. Modularizing Monolithic HTML Files

- Split `index.html` (~3,680 lines) into `css/win95.css` + `js/win95-desktop.js`.
- Split `studio.html` (~3,600 lines) into `css/studio.css` + `js/studio-state.js` + `js/studio-sortable.js` + `js/studio-diff.js`.
- Optionally group standalone theme HTML files into `themes/` with Vercel `rewrites` preserving root URLs.
