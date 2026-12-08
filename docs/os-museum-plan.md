# Interactive OS History Museum — Multi-Phase Plan

Zero-bloat (`~60 KB` total) interactive Operating System evolution museum inside `apps/os-museum/`, combining live mini-OS sandboxes with architectural curator placards.

## Phase 1: Museum Shell, Timeline & Registry
- `apps/os-museum/index.html`, `museum.css`, `exhibits.js`: Timeline rail (1971–2001), paradigm filters (`All`, `CLI`, `Early GUI`, `Workstation`, `Consumer OS`), split Sandbox + Curator Placard view, `Prev/Next` tour, and mobile responsive layout.
- `icons/museum.svg`, `shared/appRegistry.js` (`os-museum`), and `#quick-launch` shortcut in `index.html`.

## Phase 2: CLI & Pioneering GUI Exhibits (1971–1985)
- **UNIX V6/V7 (1971):** Green-phosphor TTY (`ls`, `cat`, `ps`, `cat log | grep err` pipe simulation).
- **MS-DOS 5.0 (1981):** Interactive `C:\>` prompt (`DIR`, `VER`, `MEM` 640 KB limit, `TREE`).
- **Xerox Alto / Mac System 1 (1973 / 1984):** 1-bit monochrome desktop with draggable/clickable Finder & Calculator.

## Phase 3: 90s Desktop & Kernel Wars (1989–2001)
- **NeXTSTEP (1989) & BeOS (1995):** NeXT Dock + BeOS multi-thread meter.
- **Windows 3.1 -> Windows 95 (1992 / 1995):** Program Manager vs Start Menu + Taskbar interactive comparison.
- **Linux (1991) & Mac OS X Aqua (2001):** Live `dmesg` boot sequence + Aqua traffic-light Dock.

## Phase 4: Web Audio Era Synth & Polish
- Pure Web Audio API synthesized era sounds (teletype clacks, PC-speaker beep, startup chords) + keyboard/touch polish.
