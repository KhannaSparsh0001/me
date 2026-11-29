/**
 * SPARSH MULTIVERSE // AUTHENTIC CHAMELEON REALM SWITCHER HUD
 * Physicalized, theme-aware dimension navigators tailored specifically to each world:
 * - Terminal: Authentic Unix NCurses / Midnight Commander TUI with box-drawing chars
 * - Fintech: Bloomberg Trade Bar & L2 Order Book with amber/green tickers
 * - Arcade: 1980s Cabinet Coin-Door Bezel with glowing INSERT COIN marquee
 * - Newspaper: Vintage 1990s Broadsheet Masthead with aged parchment ribbon
 * - Space HUD: Aerospace Nav-Computer with Holographic Jump Vectors
 *
 * PRESERVATION GUARANTEE:
 * Explicitly skips mounting on index.html (Win95 Desktop) and resume.html (Executive bar).
 */

(function () {
    // 1. Strict Native Preservation Check
    const pathname = window.location.pathname.toLowerCase();
    const filename = pathname.split('/').pop() || 'index.html';

    if (filename === 'index.html' || filename === '' || filename === 'resume.html' || window.SPARSH_DISABLE_REALM_SWITCHER) {
        return;
    }

    const DEFAULT_REALMS = [
        { id: 'win95', name: 'Win95 OS', file: 'index.html', icon: '⊞', tag: 'CLASSIC OS', enabled: true },
        { id: 'fintech', name: 'HFT Fintech', file: 'modern-fintech.html', icon: '▲', tag: 'NASDAQ: KHN', enabled: true },
        { id: 'space', name: 'Space HUD', file: 'space-theme.html', icon: '✦', tag: 'SECTOR-04', enabled: true },
        { id: 'terminal', name: 'Linux Shell', file: 'terminal.html', icon: '$', tag: 'TTY / BASH', enabled: true },
        { id: 'newspaper', name: 'The Daily Khanna', file: 'newspaper.html', icon: '📰', tag: 'EVENING ED.', enabled: true },
        { id: 'resume', name: 'Normal Resume', file: 'resume.html', icon: '≡', tag: 'EXECUTIVE', enabled: true },
        { id: 'arcade', name: 'Synthwave Arcade', file: 'arcade.html', icon: '🕹', tag: 'STAGE 1-1', enabled: true },
        { id: 'hn', name: 'Ask HN', file: 'hacker-news.html', icon: 'Y', tag: 'YC THREAD', enabled: true },
        { id: 'studio', name: 'Isometric Studio', file: 'isometric-studio.html', icon: '⬡', tag: 'CAD VIEWPORT', enabled: true },
        { id: 'codex', name: '16-Bit Obsidian RPG', file: 'obsidian-codex.html', icon: '⚔', tag: 'QUEST MAP', enabled: true },
        { id: 'false_test', name: 'False Test Realm', file: 'false-theme.html', icon: '🧪', tag: 'DEV LAB', enabled: true },
        { id: 'jyotish', name: 'Jyotish / Astrology', file: 'jyotish-ephemeris.html', icon: '♈', tag: 'EPHEMERIS', enabled: false }
    ];

    // 2. Identify Theme Dialect
    function detectThemeSkin(fn) {
        if (fn.includes('terminal')) return 'terminal';
        if (fn.includes('fintech')) return 'fintech';
        if (fn.includes('arcade')) return 'arcade';
        if (fn.includes('newspaper')) return 'newspaper';
        if (fn.includes('space') || fn.includes('interstellar') || fn.includes('hud') || fn.includes('flight-deck')) return 'space';
        if (fn.includes('hacker-news')) return 'hn';
        if (fn.includes('obsidian-codex') || fn.includes('codex')) return 'codex';
        if (fn.includes('isometric-studio')) return 'isometric';
        if (fn.includes('blueprint') || fn.includes('pcb')) return 'blueprint';
        if (fn.includes('shokkenki')) return 'shokkenki';
        return 'glass';
    }

    const skin = detectThemeSkin(filename);

    async function loadSwitcherConfig() {
        try {
            const res = await fetch('data/profile.json', { cache: 'no-cache' });
            if (res.ok) {
                const data = await res.json();
                if (data.realmSwitcher) return data.realmSwitcher;
            }
        } catch (e) {
            if (window.__SPARSH_PROFILE__ && window.__SPARSH_PROFILE__.realmSwitcher) {
                return window.__SPARSH_PROFILE__.realmSwitcher;
            }
        }
        return { enabled: true, items: DEFAULT_REALMS };
    }

    // 3. Inject CSS for All Thematic Skins
    function injectStyles() {
        if (document.getElementById('sparsh-chameleon-pro-styles')) return;

        const css = `
            /* ── CHAMELEON REALM SWITCHER HUD ROOT ── */
            #sparsh-chameleon-dock {
                position: fixed;
                top: 14px;
                right: 18px;
                z-index: 9999999;
                user-select: none;
                -webkit-font-smoothing: antialiased;
            }

            .chm-menu {
                display: none;
                position: absolute;
                top: calc(100% + 8px);
                right: 0;
                width: 520px;
                max-width: 95vw;
                max-height: 480px;
                overflow-y: auto;
                border-radius: 6px;
                box-shadow: 0 16px 40px rgba(0, 0, 0, 0.65);
                z-index: 10000000;
                animation: chmFade 0.15s ease-out;
            }

            .chm-menu.open {
                display: block;
            }

            @keyframes chmFade {
                from { opacity: 0; transform: translateY(-6px); }
                to { opacity: 1; transform: translateY(0); }
            }

            .chm-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
                padding: 10px;
            }

            /* ══════════════════════════════════════════════════════════
               1. TERMINAL THEME (NCURSES / MIDNIGHT COMMANDER TUI)
            ══════════════════════════════════════════════════════════ */
            .chm-skin-terminal {
                font-family: "Courier New", Courier, monospace;
            }
            .chm-skin-terminal .chm-btn {
                background: #000000;
                color: #22c55e;
                border: 1px solid #16a34a;
                padding: 5px 12px;
                font-size: 12px;
                font-family: inherit;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 0 10px rgba(34, 197, 94, 0.25);
            }
            .chm-skin-terminal .chm-btn:hover {
                background: #052e16;
                box-shadow: 0 0 16px rgba(34, 197, 94, 0.45);
            }
            .chm-skin-terminal .chm-cursor {
                display: inline-block;
                width: 7px;
                height: 12px;
                background: #22c55e;
                animation: chmBlink 1s infinite steps(1);
            }
            @keyframes chmBlink { 50% { opacity: 0; } }
            .chm-skin-terminal .chm-menu {
                background: #000000;
                color: #22c55e;
                border: 2px solid #22c55e;
                box-shadow: 0 0 20px rgba(34, 197, 94, 0.35);
            }
            .chm-skin-terminal .chm-tui-header {
                background: #14532d;
                color: #ffffff;
                padding: 6px 10px;
                font-size: 11px;
                font-weight: bold;
                letter-spacing: 0.5px;
                display: flex;
                justify-content: space-between;
                border-bottom: 1px solid #22c55e;
            }
            .chm-skin-terminal .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 6px 8px;
                color: #4ade80;
                text-decoration: none;
                font-size: 12px;
                border: 1px solid transparent;
            }
            .chm-skin-terminal .chm-item:hover {
                background: #22c55e;
                color: #000000;
                font-weight: bold;
            }
            .chm-skin-terminal .chm-item.active {
                background: #14532d;
                color: #ffffff;
                border-color: #22c55e;
            }
            .chm-skin-terminal .chm-tui-footer {
                padding: 6px 10px;
                border-top: 1px solid #16a34a;
                font-size: 10px;
                color: #86efac;
                display: flex;
                justify-content: space-between;
                background: #052e16;
            }

            /* ══════════════════════════════════════════════════════════
               2. FINTECH THEME (BLOOMBERG TRADE BAR & ORDER BOOK)
            ══════════════════════════════════════════════════════════ */
            .chm-skin-fintech {
                font-family: ui-monospace, "JetBrains Mono", monospace;
            }
            .chm-skin-fintech .chm-btn {
                background: #07090e;
                color: #fbbf24;
                border: 1px solid #d97706;
                padding: 5px 12px;
                font-size: 11.5px;
                font-family: inherit;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.5);
                border-radius: 4px;
            }
            .chm-skin-fintech .chm-btn:hover {
                border-color: #f59e0b;
                box-shadow: 0 0 12px rgba(245, 158, 11, 0.35);
            }
            .chm-skin-fintech .chm-menu {
                background: #07090e;
                color: #f8fafc;
                border: 1px solid #d97706;
                box-shadow: 0 16px 36px rgba(0, 0, 0, 0.7);
            }
            .chm-skin-fintech .chm-bloomberg-bar {
                background: #111827;
                border-bottom: 1px solid #374151;
                padding: 6px 10px;
                font-size: 10.5px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                color: #9ca3af;
            }
            .chm-skin-fintech .chm-bloomberg-bar strong {
                color: #f59e0b;
            }
            .chm-skin-fintech .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 6px 10px;
                background: #0d121d;
                border: 1px solid #1f2937;
                border-radius: 3px;
                color: #e2e8f0;
                text-decoration: none;
                font-size: 11.5px;
                transition: all 0.1s;
            }
            .chm-skin-fintech .chm-item:hover {
                background: #1e293b;
                border-color: #f59e0b;
                color: #f59e0b;
            }
            .chm-skin-fintech .chm-item.active {
                background: #3b2806;
                border-color: #f59e0b;
                color: #fbbf24;
            }

            /* ══════════════════════════════════════════════════════════
               3. ARCADE THEME (CABINET COIN-DOOR & 1980s MARQUEE)
            ══════════════════════════════════════════════════════════ */
            .chm-skin-arcade {
                font-family: "Press Start 2P", monospace, system-ui;
            }
            .chm-skin-arcade .chm-btn {
                background: #13092c;
                color: #ffffff;
                border: 2px solid #ff007f;
                padding: 6px 14px;
                font-size: 9.5px;
                font-family: inherit;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                border-radius: 4px;
                box-shadow: 0 0 10px #ff007f88, inset 0 0 8px #ff007f44;
                text-shadow: 0 0 4px #00ffff;
            }
            .chm-skin-arcade .chm-btn:hover {
                border-color: #00ffff;
                box-shadow: 0 0 16px #00ffffaa, inset 0 0 10px #00ffff66;
            }
            .chm-skin-arcade .chm-menu {
                background: #0e0520;
                border: 2px solid #00ffff;
                box-shadow: 0 0 24px rgba(0, 255, 255, 0.4);
            }
            .chm-skin-arcade .chm-arcade-marquee {
                background: linear-gradient(90deg, #ff007f, #7928ca);
                color: #ffffff;
                padding: 8px 10px;
                font-size: 9.5px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                text-shadow: 1px 1px #000;
            }
            .chm-skin-arcade .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 8px;
                background: #180936;
                border: 1px solid #ff007f55;
                color: #ffffff;
                text-decoration: none;
                font-size: 9px;
            }
            .chm-skin-arcade .chm-item:hover {
                background: #ff007f;
                color: #ffffff;
                border-color: #00ffff;
                box-shadow: 0 0 8px #ff007f;
            }
            .chm-skin-arcade .chm-item.active {
                background: #00ffff;
                color: #000000;
                font-weight: bold;
                border-color: #ffffff;
            }

            /* ══════════════════════════════════════════════════════════
               4. NEWSPAPER THEME (VINTAGE MASTHEAD & PARCHMENT RIBBON)
            ══════════════════════════════════════════════════════════ */
            .chm-skin-newspaper {
                font-family: "Playfair Display", Georgia, "Times New Roman", serif;
            }
            .chm-skin-newspaper .chm-btn {
                background: #fbf7ee;
                color: #1c1917;
                border: 1px solid #78716c;
                padding: 5px 14px;
                font-size: 12.5px;
                font-family: inherit;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                border-radius: 2px;
                box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
                font-style: italic;
            }
            .chm-skin-newspaper .chm-btn:hover {
                background: #f5ece1;
                border-color: #292524;
            }
            .chm-skin-newspaper .chm-menu {
                background: #fcf8f2;
                color: #1c1917;
                border: 2px solid #292524;
                box-shadow: 0 8px 24px rgba(41, 37, 36, 0.25);
            }
            .chm-skin-newspaper .chm-masthead-ribbon {
                background: #f5ece1;
                border-bottom: 2px double #292524;
                padding: 8px 12px;
                text-align: center;
            }
            .chm-skin-newspaper .chm-masthead-ribbon h4 {
                margin: 0;
                font-size: 14px;
                font-family: inherit;
                text-transform: uppercase;
                letter-spacing: 1px;
                font-weight: 800;
            }
            .chm-skin-newspaper .chm-masthead-ribbon span {
                font-size: 10px;
                color: #78716c;
                font-style: italic;
            }
            .chm-skin-newspaper .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 6px 10px;
                border-bottom: 1px solid #e7e5e4;
                color: #292524;
                text-decoration: none;
                font-size: 12px;
            }
            .chm-skin-newspaper .chm-item:hover {
                background: #f0e6d6;
                color: #854d0e;
                font-weight: bold;
            }
            .chm-skin-newspaper .chm-item.active {
                background: #e7dac7;
                font-weight: bold;
            }

            /* ══════════════════════════════════════════════════════════
               5. SPACE HUD & FLIGHT DECK (NAV-COMPUTER VECTOR)
            ══════════════════════════════════════════════════════════ */
            .chm-skin-space {
                font-family: "Rajdhani", "Orbitron", -apple-system, sans-serif;
            }
            .chm-skin-space .chm-btn {
                background: rgba(4, 16, 32, 0.9);
                color: #e0f2fe;
                border: 1px solid #00f0ff;
                padding: 5px 14px;
                font-size: 12px;
                font-family: inherit;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                border-radius: 20px;
                box-shadow: 0 0 14px rgba(0, 240, 255, 0.35);
                backdrop-filter: blur(8px);
            }
            .chm-skin-space .chm-btn:hover {
                box-shadow: 0 0 20px rgba(0, 240, 255, 0.6);
            }
            .chm-skin-space .chm-menu {
                background: rgba(3, 11, 24, 0.95);
                color: #f0fdf4;
                border: 1px solid #00f0ff;
                box-shadow: 0 0 30px rgba(0, 240, 255, 0.3);
                backdrop-filter: blur(16px);
            }
            .chm-skin-space .chm-space-hud-bar {
                background: rgba(0, 240, 255, 0.12);
                border-bottom: 1px solid #00f0ff;
                padding: 6px 12px;
                font-size: 11px;
                color: #38bdf8;
                display: flex;
                justify-content: space-between;
                font-weight: bold;
                letter-spacing: 0.5px;
            }
            .chm-skin-space .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 7px 10px;
                background: rgba(255, 255, 255, 0.04);
                border: 1px solid rgba(0, 240, 255, 0.2);
                border-radius: 4px;
                color: #e0f2fe;
                text-decoration: none;
                font-size: 12px;
            }
            .chm-skin-space .chm-item:hover {
                background: rgba(0, 240, 255, 0.2);
                border-color: #00f0ff;
                box-shadow: 0 0 10px rgba(0, 240, 255, 0.4);
            }
            .chm-skin-space .chm-item.active {
                background: rgba(0, 240, 255, 0.3);
                border-color: #00f0ff;
                font-weight: bold;
            }

            /* ══════════════════════════════════════════════════════════
               6. DEFAULT GLASS / HN / OBSIDIAN / OTHER REALMS
            ══════════════════════════════════════════════════════════ */
            .chm-skin-glass, .chm-skin-hn, .chm-skin-codex, .chm-skin-isometric, .chm-skin-blueprint, .chm-skin-shokkenki {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }
            .chm-skin-glass .chm-btn, .chm-skin-hn .chm-btn, .chm-skin-codex .chm-btn, .chm-skin-isometric .chm-btn, .chm-skin-blueprint .chm-btn, .chm-skin-shokkenki .chm-btn {
                background: rgba(15, 23, 42, 0.88);
                color: #f8fafc;
                border: 1px solid rgba(255, 255, 255, 0.2);
                padding: 5px 14px;
                font-size: 12px;
                cursor: pointer;
                display: flex;
                align-items: center;
                gap: 8px;
                border-radius: 9999px;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
                backdrop-filter: blur(12px);
            }
            .chm-skin-glass .chm-btn:hover, .chm-skin-hn .chm-btn:hover, .chm-skin-codex .chm-btn:hover, .chm-skin-isometric .chm-btn:hover, .chm-skin-blueprint .chm-btn:hover, .chm-skin-shokkenki .chm-btn:hover {
                background: rgba(15, 23, 42, 0.98);
                border-color: #38bdf8;
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.5), 0 0 10px rgba(56, 189, 248, 0.4);
            }
            .chm-skin-glass .chm-menu, .chm-skin-hn .chm-menu, .chm-skin-codex .chm-menu, .chm-skin-isometric .chm-menu, .chm-skin-blueprint .chm-menu, .chm-skin-shokkenki .chm-menu {
                background: rgba(15, 23, 42, 0.96);
                color: #f8fafc;
                border: 1px solid rgba(255, 255, 255, 0.18);
                box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7);
                backdrop-filter: blur(20px);
                border-radius: 12px;
            }
            .chm-skin-glass .chm-glass-header {
                padding: 8px 12px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.1);
                display: flex;
                justify-content: space-between;
                align-items: center;
                font-size: 11px;
                color: #94a3b8;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }
            .chm-skin-glass .chm-item, .chm-skin-hn .chm-item, .chm-skin-codex .chm-item, .chm-skin-isometric .chm-item, .chm-skin-blueprint .chm-item, .chm-skin-shokkenki .chm-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 7px 10px;
                background: rgba(255, 255, 255, 0.05);
                border: 1px solid rgba(255, 255, 255, 0.08);
                border-radius: 8px;
                color: #f8fafc;
                text-decoration: none;
                font-size: 12px;
                transition: all 0.12s;
            }
            .chm-skin-glass .chm-item:hover, .chm-skin-hn .chm-item:hover, .chm-skin-codex .chm-item:hover, .chm-skin-isometric .chm-item:hover, .chm-skin-blueprint .chm-item:hover, .chm-skin-shokkenki .chm-item:hover {
                background: rgba(56, 189, 248, 0.15);
                border-color: #38bdf8;
                color: #38bdf8;
                transform: translateX(-1px);
            }
            .chm-skin-glass .chm-item.active, .chm-skin-hn .chm-item.active, .chm-skin-codex .chm-item.active, .chm-skin-isometric .chm-item.active, .chm-skin-blueprint .chm-item.active, .chm-skin-shokkenki .chm-item.active {
                background: rgba(56, 189, 248, 0.22);
                border-color: #38bdf8;
                font-weight: 700;
                color: #38bdf8;
            }
        `;

        const style = document.createElement('style');
        style.id = 'sparsh-chameleon-pro-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    // 4. Render the Full Thematic Chameleon Widget
    function renderChameleonHUD(config) {
        if (!config || config.enabled === false) return;

        const items = config.items || DEFAULT_REALMS;
        const activeItems = items.filter(it => it.enabled !== false);
        if (!activeItems.length) return;

        injectStyles();

        let dock = document.getElementById('sparsh-chameleon-dock');
        if (!dock) {
            dock = document.createElement('div');
            dock.id = 'sparsh-chameleon-dock';
            document.body.appendChild(dock);
        }

        dock.className = `chm-skin-${skin}`;
        const count = activeItems.length;

        // A. BUILD TRIGGER BUTTON HTML PER SKIN
        let btnHtml = '';
        if (skin === 'terminal') {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="Switch Multiverse Shell (${count} active)">
                    <span>┌[ sparsh@multiverse:~$ switch --realm ]</span>
                    <span style="background:#15803d; color:#fff; padding:1px 5px; font-size:10px; font-weight:bold;">${count}</span>
                    <span class="chm-cursor"></span>
                    <span>▾</span>
                </button>
            `;
        } else if (skin === 'fintech') {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="Bloomberg Trade Bar (${count} active)">
                    <span style="color:#d97706; font-weight:bold;">Bloomberg Trade Bar</span>
                    <span style="opacity:0.6;">|</span>
                    <span style="color:#22c55e;">152.08 ▲ 0.3%</span>
                    <span style="opacity:0.6;">|</span>
                    <span>EXCHANGE: MULTIVERSE</span>
                    <span style="background:#d97706; color:#000; font-weight:800; padding:1px 5px; border-radius:3px; font-size:10px;">${count}</span>
                    <span>▾</span>
                </button>
            `;
        } else if (skin === 'arcade') {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="Insert Coin · Select World (${count} active)">
                    <span>🪙 INSERT COIN · SELECT WORLD</span>
                    <span style="background:#ff007f; color:#fff; padding:2px 6px; font-size:8px;">25¢ [${count}]</span>
                    <span>▾</span>
                </button>
            `;
        } else if (skin === 'newspaper') {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="The Daily Khanna Editions (${count} active)">
                    <span>~ The Daily Khanna · Dispatch Editions ~</span>
                    <span style="background:#292524; color:#fbf7ee; padding:1px 6px; font-size:10px; border-radius:2px;">${count}</span>
                    <span>▾</span>
                </button>
            `;
        } else if (skin === 'space') {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="Orbital Sector Warp (${count} active)">
                    <span style="color:#00f0ff;">✦ SECTOR JUMP VECTOR</span>
                    <span style="background:#0284c7; color:#fff; padding:1px 6px; font-size:10px; border-radius:9999px;">${count}</span>
                    <span>▾</span>
                </button>
            `;
        } else {
            btnHtml = `
                <button class="chm-btn" id="chm-trigger" aria-haspopup="true" aria-expanded="false" title="Multiverse Dimension Portal (${count} active)">
                    <span>🌐 Multiverse Dimension Portal</span>
                    <span style="background:#0284c7; color:#fff; padding:1px 6px; font-size:10px; border-radius:9999px; font-weight:700;">${count}</span>
                    <span>▾</span>
                </button>
            `;
        }

        // B. BUILD 2-COLUMN ITEM GRID
        const itemsGridHtml = activeItems.map((it, idx) => {
            const isCurrent = filename === it.file.toLowerCase();
            const num = String(idx + 1).padStart(2, '0');
            const icon = it.icon || '⬡';
            const tag = it.tag || it.file;

            return `
                <a href="${it.file}" class="chm-item ${isCurrent ? 'active' : ''}" role="menuitem" title="Warp to ${it.name}">
                    <div style="display:flex; align-items:center; gap:6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                        <span style="opacity:0.65; font-size:10px;">[${num}]</span>
                        <span style="font-size:13px;">${icon}</span>
                        <span style="font-weight:600;">${it.name}</span>
                        ${isCurrent ? '<span style="font-size:9.5px; opacity:0.85; margin-left:2px;">(Active)</span>' : ''}
                    </div>
                    <span style="font-size:10px; opacity:0.6; font-family:monospace; margin-left:6px;">${tag}</span>
                </a>
            `;
        }).join('');

        // C. BUILD HEADER / FOOTER PER SKIN
        let menuHeaderHtml = '';
        let menuFooterHtml = '';

        if (skin === 'terminal') {
            menuHeaderHtml = `
                <div class="chm-tui-header">
                    <span>┌── [ MULTIVERSE WARP GATE // SELECT DIMENSION ] ──┐</span>
                    <span>ESC: ABORT</span>
                </div>
            `;
            menuFooterHtml = `
                <div class="chm-tui-footer">
                    <span>[ENTER: WARP]</span>
                    <span>[${count} REALMS ONLINE]</span>
                    <span>SPARSH OS v2.0</span>
                </div>
            `;
        } else if (skin === 'fintech') {
            menuHeaderHtml = `
                <div class="chm-bloomberg-bar">
                    <span><strong>ORDER BOOK: MULTIVERSE REALMS</strong> (L2 DEPTH)</span>
                    <span style="color:#22c55e;">FEED: REAL-TIME</span>
                </div>
            `;
            menuFooterHtml = `
                <div style="padding:6px 10px; background:#07090e; border-top:1px solid #1f2937; font-size:10px; color:#6b7280; display:flex; justify-content:space-between;">
                    <span>INSTRUMENT: 12 MULTIVERSE ASSETS</span>
                    <span style="color:#f59e0b;">PRESS ESC TO CANCEL</span>
                </div>
            `;
        } else if (skin === 'arcade') {
            menuHeaderHtml = `
                <div class="chm-arcade-marquee">
                    <span>★ SELECT WORLD / STAGE ★</span>
                    <span>CREDITS: 04</span>
                </div>
            `;
            menuFooterHtml = `
                <div style="padding:6px 10px; background:#13092c; border-top:1px solid #ff007f55; font-size:8.5px; color:#00ffff; display:flex; justify-content:space-between;">
                    <span>PUSH ANY BUTTON TO PLAY</span>
                    <span>HIGH SCORE: 999,990</span>
                </div>
            `;
        } else if (skin === 'newspaper') {
            menuHeaderHtml = `
                <div class="chm-masthead-ribbon">
                    <h4>The Daily Khanna · Special Editions</h4>
                    <span>Select an edition below for immediate delivery across the realm</span>
                </div>
            `;
            menuFooterHtml = `
                <div style="padding:6px 10px; background:#f5ece1; border-top:1px solid #d6d3d1; font-size:10.5px; color:#78716c; font-style:italic; text-align:right;">
                    Published daily · Sparsh Multiverse Press
                </div>
            `;
        } else if (skin === 'space') {
            menuHeaderHtml = `
                <div class="chm-space-hud-bar">
                    <span>NAV-COMPUTER // SECTOR JUMP COORDINATES</span>
                    <span style="color:#22c55e;">WARP DRIVE READY</span>
                </div>
            `;
            menuFooterHtml = `
                <div style="padding:6px 10px; background:rgba(3,11,24,0.9); border-top:1px solid rgba(0,240,255,0.2); font-size:10.5px; color:#38bdf8; display:flex; justify-content:space-between;">
                    <span>SUB-LIGHT VELOCITY: 0.92c</span>
                    <span>ESC TO DISENGAGE</span>
                </div>
            `;
        } else {
            menuHeaderHtml = `
                <div class="chm-glass-header">
                    <span>Multiverse Dimensions</span>
                    <span style="opacity:0.7;">Press ESC to close</span>
                </div>
            `;
        }

        const menuHtml = `
            <div class="chm-menu" id="chm-dropdown" role="menu">
                ${menuHeaderHtml}
                <div class="chm-grid">
                    ${itemsGridHtml}
                </div>
                ${menuFooterHtml}
            </div>
        `;

        dock.innerHTML = btnHtml + menuHtml;

        // D. EVENT WIRING
        const trigger = dock.querySelector('#chm-trigger');
        const menu = dock.querySelector('#chm-dropdown');

        function openMenu() {
            menu.classList.add('open');
            trigger.setAttribute('aria-expanded', 'true');
        }

        function closeMenu() {
            menu.classList.remove('open');
            trigger.setAttribute('aria-expanded', 'false');
        }

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            if (menu.classList.contains('open')) closeMenu();
            else openMenu();
        });

        document.addEventListener('click', (e) => {
            if (!dock.contains(e.target)) closeMenu();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeMenu();
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => loadSwitcherConfig().then(renderChameleonHUD));
    } else {
        loadSwitcherConfig().then(renderChameleonHUD);
    }
})();
