# SPARSH OS Creative Studio — Multi-Phase Implementation Plan

Browser-based graphics & pixel-art editor (`apps/creative-studio/`) combining classic MS Paint simplicity with an Aseprite-style layer & pixel-perfect workflow.

## Phase 1: Core Canvas, Pixel-Perfect Drawing & Shell
- `apps/creative-studio/layers.js`: Offscreen `<canvas>` per layer, composite renderer (`imageSmoothingEnabled = false`), Undo/Redo history.
- `apps/creative-studio/tools.js`: Bresenham Pencil, Brush (size/opacity), Eraser, Eyedropper, Scanline Flood Fill Bucket, Zoom & Pan, Pixel Grid toggle.
- `apps/creative-studio/index.html` & `studio.css`: Top menu (`File/Edit/Image/Layer/View`), left vertical toolbar, central checkerboard canvas, right layers/properties panel, bottom status bar.
- `icons/creative-studio.svg`, `shared/appRegistry.js` (`creative-studio`), and `#quick-launch` shortcut in `index.html`.

## Phase 2: Shape Primitives, Marquee Selection & Clipboard
- Non-destructive preview overlay for **Line**, **Rectangle**, **Ellipse**, and **Polygon** tools.
- Rectangular **Marquee Selection**, drag-to-move floating pixels, **Copy (`Ctrl+C`)**, **Paste (`Ctrl+V`)**, **Delete**, and **Select All (`Ctrl+A`)**.

## Phase 3: Full Layer Stack & Canvas Management
- Rename, reorder (Up/Down), Merge Down, and resize/crop/rotate `90°` canvas operations + background color toggle.

## Phase 4: Color & Palette System (`palette.js`)
- RGB/HEX sliders, built-in retro palettes (PICO-8, Game Boy, MS Paint 16, Endesga 32), custom palette editor, and recent colors.

## Phase 5: Image Import/Export, Project Persistence & Verification (`project-io.js`)
- Import PNG/JPEG/WebP, export flattened PNG (`1x–8x` nearest-neighbor upscale) + individual layer PNG, `.json` project save/reopen, and `localStorage` autosave.
