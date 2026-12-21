# Future Image Section Plan (SPARSH Studio)

This document defines the planned drag-and-drop image uploader, UI upgrades, folder structure, and `data/profile.json` metadata rules for sections in SPARSH Studio.

---

## Core Design Rule: Flat Logical Folders + Explicit Targeting in `profile.json`

> Since there are multiple ways a theme can be changed — for example, adding or updating a special image for only *some* themes while leaving the rest without a special image — `data/profile.json` **must explicitly mention which themes an image applies to alongside the path of the image**. This avoids the need to account for a billion folder-based combinations based on how the user approached theme editing.

Instead of encoding theme combinations into nested folder names, **folders represent only what the image belongs to** (`identity`, `projects`, `experience`, `sections`, `misc`), while **theme scoping lives explicitly on each image entry in `data/profile.json`**:

```json
{
  "src": "assets/uploads/sections/certifications/isc-2024-1734812345.png",
  "alt": "India Skill Competition 2024 Certificate",
  "caption": "State Winner Certificate",
  "targetThemes": ["neural", "resume"]
}
```

- `targetThemes: ["all"]` (or omitted): display in every theme that renders this section.
- `targetThemes: ["neural", "false_test"]`: display **only** in those specific themes; all other themes receive no special image for this entry.
- Same image can be reused across multiple themes without duplicating files on disk.

---

## 1. Studio UI Upgrades (`#card-custom-sections`)

- **Full-width form layout:** Stretch `#cs-title`, `#cs-id`, and the `#cs-body` Markdown textarea to `width: 100%` with proper vertical height (fixing the cramped narrow inputs and empty right-hand gap).
- **Drag-and-drop multi-image dropzone:**
  - Support dragging and dropping one or more images (plus click-to-browse file picker).
  - Keep an optional external URL input fallback.
  - Render **live thumbnail cards** for every attached image with:
    - Inline **caption** and **alt text** inputs
    - **Target themes** selector (`all` or specific themes)
    - **Reorder** (`←` / `→`) controls
    - **Remove (`×`)** button

---

## 2. Upload Folder Structure (`assets/uploads/`)

All uploaded images are stored under a single predictable root folder:

```text
assets/uploads/
├── identity/                  # Profile photo, avatar, banners
├── projects/
│   └── <project-id>/          # Screenshots, architecture diagrams, demos
├── experience/
│   └── <exp-id>/              # Certificates, LOR scans, event photos
├── sections/
│   └── <section-id>/          # Custom sections (certifications, awards, gallery, etc.)
└── misc/                      # Shared / unassigned fallback assets
```

### Mapping by Section Type
| Section Type | Folder Path | Stored `src` in `data/profile.json` |
|---|---|---|
| **Identity / Profile** | `assets/uploads/identity/` | `assets/uploads/identity/<file>` |
| **Project** | `assets/uploads/projects/<project-slug>/` | `assets/uploads/projects/<project-slug>/<file>` |
| **Experience / Role** | `assets/uploads/experience/<exp-slug>/` | `assets/uploads/experience/<exp-slug>/<file>` |
| **Custom Section** | `assets/uploads/sections/<section-slug>/` | `assets/uploads/sections/<section-slug>/<file>` |
| **Shared / Fallback** | `assets/uploads/misc/` | `assets/uploads/misc/<file>` |

---

## 3. Filename, Validation & Path Rules

- **Slug sanitization:** Lowercase, `[a-z0-9_-]` only; reject spaces, slashes, and `..` path traversal.
- **Unique filenames:** `<sanitized-original-name>-<timestamp-or-hash>.<ext>` to prevent overwriting previously uploaded files with the same name.
- **Allowed extensions:** `.png`, `.jpg`, `.jpeg`, `.webp`, `.gif`.
- **File size limit:** 8 MB per image.
- **Root-relative paths:** Always store `assets/uploads/...` in `data/profile.json`. `shared/hydrator.js` (and `theme/neural.html`) prepend `../` automatically when rendering from inside `theme/*.html`.
- **Safe deletion:** Removing an image from a section in Studio detaches its metadata entry from `profile.json` without deleting the file unless no other entry references it.

---

## 4. Planned Upload Endpoint (`studio-server.js`)

- Add `POST /api/upload-image` using built-in Node `fs` and `path` (zero extra dependencies).
- Request payload: `{ scope, slug, filename, dataUrl }`.
- Server validates `scope`, `slug`, extension, and byte size; creates the directory with `fs.mkdirSync(..., { recursive: true })`; writes the decoded binary file; and responds with `{ ok: true, src: "assets/uploads/..." }`.
- Update `shared/hydrator.js` to filter each image by its own `img.targetThemes` (defaulting to `["all"]` when omitted).
