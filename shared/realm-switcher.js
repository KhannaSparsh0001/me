/**
 * SPARSH MULTIVERSE // AUTHENTIC CHAMELEON REALM SWITCHER HUD WITH LIVE PREVIEW
 * Physicalized, theme-aware dimension navigators tailored specifically to each world,
 * complete with an interactive Real-Time Theme Preview Inspector!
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

    // Theme Previews Database
    const THEME_PREVIEWS = {
        win95: {
            title: 'Win95 Desktop OS',
            category: 'RETRO COMPUTING',
            vibe: 'Classic 1995 desktop environment with functional Start menu, draggable explorer windows, and nostalgic soundscapes.',
            bg: '#008080',
            borderColor: '#ffffff',
            accent: '#c0c0c0',
            textColor: '#000000',
            mockup: `
                <div style="background:#008080; height:90px; border-radius:3px; padding:4px; display:flex; flex-direction:column; justify-content:space-between; border:2px inset #fff; font-family:sans-serif;">
                    <div style="background:#000080; color:#fff; padding:2px 5px; font-size:9.5px; font-weight:bold; display:flex; justify-content:space-between;">
                        <span>⊞ My Computer</span>
                        <span style="background:#c0c0c0; color:#000; padding:0 3px; font-size:8px;">X</span>
                    </div>
                    <div style="display:flex; gap:12px; padding:4px;">
                        <div style="text-align:center; color:#fff; font-size:8.5px;"><span style="font-size:14px;">📁</span><br>Projects</div>
                        <div style="text-align:center; color:#fff; font-size:8.5px;"><span style="font-size:14px;">📄</span><br>Resume</div>
                        <div style="text-align:center; color:#fff; font-size:8.5px;"><span style="font-size:14px;">💣</span><br>Mines</div>
                    </div>
                    <div style="background:#c0c0c0; border-top:1px outset #fff; padding:2px 4px; display:flex; align-items:center; gap:4px;">
                        <span style="background:#c0c0c0; border:1px outset #fff; padding:1px 5px; font-size:8.5px; font-weight:bold;">⊞ Start</span>
                        <span style="flex:1;"></span>
                        <span style="font-size:8px; border:1px inset #808080; padding:1px 3px;">4:20 PM</span>
                    </div>
                </div>
            `
        },
        fintech: {
            title: 'HFT Bloomberg Terminal',
            category: 'FINANCIAL SYSTEMS',
            vibe: 'High-frequency algorithmic trading desk with live order books, candlestick charts, and telemetry feeds.',
            bg: '#07090e',
            borderColor: '#d97706',
            accent: '#f59e0b',
            textColor: '#f8fafc',
            mockup: `
                <div style="background:#07090e; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #d97706; font-family:monospace;">
                    <div style="display:flex; justify-content:space-between; font-size:9px; border-bottom:1px solid #374151; padding-bottom:2px;">
                        <span style="color:#f59e0b; font-weight:bold;">KHN:US 152.08 ▲ +0.3%</span>
                        <span style="color:#22c55e;">L2: LIVE</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:flex-end; height:38px; gap:3px; padding:2px 0;">
                        <div style="flex:1; background:#22c55e; height:40%;"></div>
                        <div style="flex:1; background:#ef4444; height:60%;"></div>
                        <div style="flex:1; background:#22c55e; height:85%;"></div>
                        <div style="flex:1; background:#22c55e; height:70%;"></div>
                        <div style="flex:1; background:#ef4444; height:35%;"></div>
                        <div style="flex:1; background:#22c55e; height:95%;"></div>
                    </div>
                    <div style="font-size:8.5px; color:#9ca3af; display:flex; justify-content:space-between;">
                        <span>BID: 152.05</span>
                        <span style="color:#f59e0b;">SPREAD: 0.03</span>
                        <span>ASK: 152.08</span>
                    </div>
                </div>
            `
        },
        space: {
            title: 'Space HUD & Flight Deck',
            category: 'AEROSPACE INTERFACE',
            vibe: 'Cockpit heads-up flight telemetry with orbital vector navigation, telemetry coordinate grids, and targeting systems.',
            bg: '#030b18',
            borderColor: '#00f0ff',
            accent: '#00f0ff',
            textColor: '#e0f2fe',
            mockup: `
                <div style="background:#030b18; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #00f0ff; font-family:sans-serif; position:relative; overflow:hidden;">
                    <div style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:50px; height:50px; border:1px dashed rgba(0,240,255,0.4); border-radius:50%; display:flex; align-items:center; justify-content:center;">
                        <div style="width:4px; height:4px; background:#00f0ff; border-radius:50%;"></div>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:9px; color:#38bdf8; z-index:1;">
                        <span>ORBIT: SECTOR-04</span>
                        <span>VELOCITY: 0.92c</span>
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:8.5px; color:#00f0ff; z-index:1;">
                        <span>COORD: 42.109 / 18.04</span>
                        <span style="color:#22c55e;">STATUS: LOCKED</span>
                    </div>
                </div>
            `
        },
        terminal: {
            title: 'Linux Shell & TTY',
            category: 'SYSTEM SHELL',
            vibe: 'Interactive VT100 Bourne-Again (bash) shell with live executable commands, CRT scanlines, and phosphor green glow.',
            bg: '#000000',
            borderColor: '#22c55e',
            accent: '#22c55e',
            textColor: '#4ade80',
            mockup: `
                <div style="background:#000000; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #22c55e; font-family:monospace; color:#22c55e; font-size:9.5px;">
                    <div>
                        <div>sparsh@multiverse:~$ cat about.txt</div>
                        <div style="color:#86efac; font-size:8.5px;">Software Dev & AI Engineer</div>
                    </div>
                    <div style="font-size:9px;">
                        <div>sparsh@multiverse:~$ ls projects/</div>
                        <div style="color:#4ade80;">[rag-agent] [esp32-quake] [hft-bot]</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:3px;">
                        <span>sparsh@multiverse:~$</span>
                        <span style="display:inline-block; width:5px; height:9px; background:#22c55e;"></span>
                    </div>
                </div>
            `
        },
        newspaper: {
            title: 'The Daily Khanna Broadsheet',
            category: 'PRINT EDITORIAL',
            vibe: 'Late 19th century vintage broadsheet newspaper with multi-column typography, classic woodcuts, and editorial dispatches.',
            bg: '#fcf8f2',
            borderColor: '#292524',
            accent: '#78350f',
            textColor: '#1c1917',
            mockup: `
                <div style="background:#fcf8f2; height:90px; border-radius:2px; padding:4px; display:flex; flex-direction:column; justify-content:space-between; border:2px double #292524; font-family:serif; color:#1c1917;">
                    <div style="text-align:center; border-bottom:1px solid #292524; padding-bottom:1px;">
                        <div style="font-size:11px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase;">The Daily Khanna</div>
                        <div style="font-size:7.5px; font-style:italic; color:#78716c;">Special Multiverse Edition · Est. 2026</div>
                    </div>
                    <div style="display:flex; gap:4px; font-size:7.5px; line-height:1.2;">
                        <div style="flex:1; border-right:1px solid #d6d3d1; padding-right:3px;">
                            <strong>ENGINEER SHIPS SUITE</strong><br>Autonomous throughput accelerated...
                        </div>
                        <div style="flex:1;">
                            <strong>PORTFOLIO WARP</strong><br>Cross-dimensional navigation live...
                        </div>
                    </div>
                </div>
            `
        },
        arcade: {
            title: 'Synthwave 1986 Arcade',
            category: 'RETRO GAMING',
            vibe: 'Authentic 1980s coin-op cabinet with neon vector marquees, CRT scanlines, 8-bit chip tunes, and stage bosses.',
            bg: '#11052c',
            borderColor: '#ff007f',
            accent: '#00ffff',
            textColor: '#ffffff',
            mockup: `
                <div style="background:#11052c; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:2px solid #ff007f; font-family:'Press Start 2P', monospace; color:#fff;">
                    <div style="display:flex; justify-content:space-between; font-size:7.5px; color:#00ffff;">
                        <span>1UP 048200</span>
                        <span>HIGH 999990</span>
                    </div>
                    <div style="text-align:center; font-size:9.5px; color:#ff007f; text-shadow:0 0 6px #ff007f;">
                        STAGE 01: WARP
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:7px; color:#facc15;">
                        <span>COIN(S) 04</span>
                        <span>PUSH START</span>
                    </div>
                </div>
            `
        },
        hn: {
            title: 'Ask HN Minimalist Thread',
            category: 'TECH COMMUNITY',
            vibe: 'Minimalist Hacker News discussion board with clean nested threads, karma scores, and ultra-fast lightweight reading layout.',
            bg: '#f6f6ef',
            borderColor: '#ff6600',
            accent: '#ff6600',
            textColor: '#222222',
            mockup: `
                <div style="background:#f6f6ef; height:90px; border-radius:2px; padding:4px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #ff6600; font-family:sans-serif; color:#222;">
                    <div style="background:#ff6600; padding:2px 5px; font-size:9px; font-weight:bold; color:#000; display:flex; gap:4px;">
                        <span style="background:#fff; padding:0 3px;">Y</span>
                        <span>Hacker News | Sparsh Khanna</span>
                    </div>
                    <div style="font-size:8px; padding:3px;">
                        <div>1. ▲ Show HN: Autonomous Multiverse Portfolio</div>
                        <div style="color:#828282; font-size:7px; margin-top:2px;">342 points by sparsh 4 hrs ago | 128 comments</div>
                    </div>
                </div>
            `
        },
        codex: {
            title: '16-Bit Obsidian RPG Codex',
            category: 'FANTASY CODEX',
            vibe: 'Dark fantasy spellbook and quest journal with medieval gold filigree, character stat rolls, and fast travel maps.',
            bg: '#141218',
            borderColor: '#d4af37',
            accent: '#d4af37',
            textColor: '#fef08a',
            mockup: `
                <div style="background:#141218; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:2px solid #854d0e; font-family:serif; color:#fef08a;">
                    <div style="border-bottom:1px solid #854d0e; font-size:9.5px; font-weight:bold; color:#d4af37; display:flex; justify-content:space-between;">
                        <span>⚔ REALM CODEX // LVL 42</span>
                        <span>MANA: 100%</span>
                    </div>
                    <div style="font-size:8px; line-height:1.2; color:#fef9c3;">
                        Equipped: [Python + LangGraph Core]<br>Active Quest: Multiverse Deployment
                    </div>
                    <div style="font-size:7.5px; color:#ca8a04;">
                        [FAST TRAVEL TO 11 ZONES]
                    </div>
                </div>
            `
        },
        studio: {
            title: 'Isometric 3D Studio',
            category: 'CAD / 3D WORKSPACE',
            vibe: 'Interactive 3D isometric architectural studio with orbital camera controls and CAD precision grid layout.',
            bg: '#18181b',
            borderColor: '#6366f1',
            accent: '#818cf8',
            textColor: '#f4f4f5',
            mockup: `
                <div style="background:#18181b; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #3f3f46; font-family:sans-serif; color:#f4f4f5;">
                    <div style="display:flex; justify-content:space-between; font-size:9px; color:#818cf8;">
                        <span>⬡ VIEWPORT: ISOMETRIC</span>
                        <span>AXIS: X/Y/Z</span>
                    </div>
                    <div style="display:flex; align-items:center; justify-content:center; height:40px;">
                        <div style="width:30px; height:30px; border:1px solid #818cf8; transform:rotateX(60deg) rotateZ(45deg); background:rgba(99,102,241,0.2);"></div>
                    </div>
                    <div style="font-size:7.5px; color:#94a3b8; display:flex; justify-content:space-between;">
                        <span>GRID: 10mm</span>
                        <span>WEBGL 2.0</span>
                    </div>
                </div>
            `
        },
        resume: {
            title: 'Executive Print Resume',
            category: 'PROFESSIONAL CV',
            vibe: 'Clean, single-page printable executive resume with ATS optimization and verified leadership credentials.',
            bg: '#ffffff',
            borderColor: '#0b57d0',
            accent: '#0b57d0',
            textColor: '#0f172a',
            mockup: `
                <div style="background:#ffffff; height:90px; border-radius:2px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #cbd5e1; font-family:sans-serif; color:#0f172a;">
                    <div style="border-bottom:1px solid #e2e8f0; padding-bottom:2px;">
                        <div style="font-size:10.5px; font-weight:bold; color:#0b57d0;">Sparsh Khanna</div>
                        <div style="font-size:7.5px; color:#475569;">Software Developer & AI Engineer</div>
                    </div>
                    <div style="font-size:7.5px; color:#334155; line-height:1.2;">
                        • Placement Head · Electronics Forum<br>• GenAI Intern · PG Tech Solutions
                    </div>
                    <div style="font-size:7px; color:#0b57d0; font-weight:600;">
                        [ATS SCORE: 98/100 · PRINT READY]
                    </div>
                </div>
            `
        },
        false_test: {
            title: 'Diagnostic Test Realm',
            category: 'DEVELOPER LAB',
            vibe: 'Modular testing realm designed for runtime container scanning and theme section reordering validation.',
            bg: '#111827',
            borderColor: '#10b981',
            accent: '#10b981',
            textColor: '#ecfdf5',
            mockup: `
                <div style="background:#111827; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #10b981; font-family:monospace; color:#ecfdf5;">
                    <div style="font-size:9px; color:#10b981; font-weight:bold;">🧪 LAB // CARD DIALECT</div>
                    <div style="font-size:8px; color:#9ca3af;">
                        [data-section="experience"] OK<br>[data-section="projects"] OK
                    </div>
                    <div style="font-size:7.5px; color:#34d399;">TEST COVERAGE: 100%</div>
                </div>
            `
        },
        jyotish: {
            title: 'Vedic Jyotish Ephemeris',
            category: 'ASTRONOMICAL CHART',
            vibe: 'Vedic astronomical ephemeris charting planetary longitudes, nakshatras, and celestial houses.',
            bg: '#2e1065',
            borderColor: '#c084fc',
            accent: '#c084fc',
            textColor: '#faf5ff',
            mockup: `
                <div style="background:#2e1065; height:90px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #c084fc; font-family:sans-serif; color:#faf5ff;">
                    <div style="font-size:9px; color:#c084fc; font-weight:bold;">♈ CELESTIAL EPHEMERIS</div>
                    <div style="font-size:7.5px; color:#e9d5ff;">Sun: Scorpio 14° · Anuradha<br>Jupiter: Taurus 24° · Rohini</div>
                    <div style="font-size:7.5px; color:#f0abfc;">LAGNA: SAGITTARIUS</div>
                </div>
            `
        }
    };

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

    function injectStyles() {
        if (document.getElementById('sparsh-chameleon-pro-styles')) return;

        const css = `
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
                width: 680px;
                max-width: 96vw;
                max-height: 520px;
                border-radius: 6px;
                box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
                z-index: 10000000;
                animation: chmFade 0.15s ease-out;
            }

            .chm-menu.open {
                display: flex;
                flex-direction: column;
            }

            @keyframes chmFade {
                from { opacity: 0; transform: translateY(-6px); }
                to { opacity: 1; transform: translateY(0); }
            }

            .chm-split-body {
                display: flex;
                flex: 1;
                overflow: hidden;
            }

            /* Single row per theme name (clean horizontal bar, no text wrapping) */
            .chm-grid-col {
                flex: 1.15;
                padding: 10px;
                display: flex;
                flex-direction: column;
                gap: 4px;
                max-height: 430px;
                overflow-y: auto;
            }

            .chm-grid-col::-webkit-scrollbar {
                width: 4px;
            }
            .chm-grid-col::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.2);
                border-radius: 4px;
            }

            .chm-preview-col {
                flex: 1;
                min-width: 280px;
                padding: 14px 16px;
                border-left: 1px solid rgba(255, 255, 255, 0.12);
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                background: rgba(0, 0, 0, 0.25);
            }

            /* ── THEME SKINS ── */
            .chm-skin-terminal { font-family: "Courier New", Courier, monospace; }
            .chm-skin-terminal .chm-btn {
                background: #000; color: #22c55e; border: 1px solid #16a34a; padding: 5px 12px; font-size: 12px;
                font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px;
                box-shadow: 0 0 10px rgba(34, 197, 94, 0.25);
            }
            .chm-skin-terminal .chm-btn:hover { background: #052e16; }
            .chm-skin-terminal .chm-cursor { display: inline-block; width: 7px; height: 12px; background: #22c55e; animation: chmBlink 1s infinite steps(1); }
            @keyframes chmBlink { 50% { opacity: 0; } }
            .chm-skin-terminal .chm-menu { background: #000; color: #22c55e; border: 2px solid #22c55e; box-shadow: 0 0 24px rgba(34, 197, 94, 0.35); }
            .chm-skin-terminal .chm-tui-header { background: #14532d; color: #fff; padding: 6px 10px; font-size: 11px; font-weight: bold; display: flex; justify-content: space-between; border-bottom: 1px solid #22c55e; }
            .chm-skin-terminal .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; color: #4ade80; text-decoration: none; font-size: 11.5px; border: 1px solid transparent; }
            .chm-skin-terminal .chm-item:hover, .chm-skin-terminal .chm-item.highlighted { background: #22c55e; color: #000; font-weight: bold; }
            .chm-skin-terminal .chm-item.active { background: #14532d; color: #fff; border-color: #22c55e; }
            .chm-skin-terminal .chm-tui-footer { padding: 6px 10px; border-top: 1px solid #16a34a; font-size: 10px; color: #86efac; display: flex; justify-content: space-between; background: #052e16; }

            .chm-skin-fintech { font-family: ui-monospace, "JetBrains Mono", monospace; }
            .chm-skin-fintech .chm-btn {
                background: #07090e; color: #fbbf24; border: 1px solid #d97706; padding: 5px 12px; font-size: 11.5px;
                font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px; border-radius: 4px;
            }
            .chm-skin-fintech .chm-btn:hover { border-color: #f59e0b; }
            .chm-skin-fintech .chm-menu { background: #07090e; color: #f8fafc; border: 1px solid #d97706; }
            .chm-skin-fintech .chm-bloomberg-bar { background: #111827; border-bottom: 1px solid #374151; padding: 6px 10px; font-size: 10.5px; display: flex; justify-content: space-between; color: #9ca3af; }
            .chm-skin-fintech .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; background: #0d121d; border: 1px solid #1f2937; border-radius: 3px; color: #e2e8f0; text-decoration: none; font-size: 11px; }
            .chm-skin-fintech .chm-item:hover, .chm-skin-fintech .chm-item.highlighted { background: #1e293b; border-color: #f59e0b; color: #f59e0b; }
            .chm-skin-fintech .chm-item.active { background: #3b2806; border-color: #f59e0b; color: #fbbf24; }

            .chm-skin-arcade { font-family: "Press Start 2P", monospace, system-ui; }
            .chm-skin-arcade .chm-btn {
                background: #13092c; color: #fff; border: 2px solid #ff007f; padding: 6px 14px; font-size: 9.5px;
                font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px; border-radius: 4px;
                box-shadow: 0 0 10px #ff007f88;
            }
            .chm-skin-arcade .chm-menu { background: #0e0520; border: 2px solid #00ffff; box-shadow: 0 0 24px rgba(0, 255, 255, 0.4); }
            .chm-skin-arcade .chm-arcade-marquee { background: linear-gradient(90deg, #ff007f, #7928ca); color: #fff; padding: 7px 10px; font-size: 9.5px; display: flex; justify-content: space-between; text-shadow: 1px 1px #000; }
            .chm-skin-arcade .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 7px 8px; background: #180936; border: 1px solid #ff007f55; color: #fff; text-decoration: none; font-size: 8.5px; }
            .chm-skin-arcade .chm-item:hover, .chm-skin-arcade .chm-item.highlighted { background: #ff007f; color: #fff; border-color: #00ffff; box-shadow: 0 0 8px #ff007f; }
            .chm-skin-arcade .chm-item.active { background: #00ffff; color: #000; font-weight: bold; border-color: #fff; }

            .chm-skin-newspaper { font-family: "Playfair Display", Georgia, "Times New Roman", serif; }
            .chm-skin-newspaper .chm-btn {
                background: #fbf7ee; color: #1c1917; border: 1px solid #78716c; padding: 5px 14px; font-size: 12.5px;
                font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px; border-radius: 2px;
            }
            .chm-skin-newspaper .chm-menu { background: #fcf8f2; color: #1c1917; border: 2px solid #292524; }
            .chm-skin-newspaper .chm-masthead-ribbon { background: #f5ece1; border-bottom: 2px double #292524; padding: 8px 12px; text-align: center; }
            .chm-skin-newspaper .chm-masthead-ribbon h4 { margin: 0; font-size: 13px; font-family: inherit; text-transform: uppercase; letter-spacing: 1px; font-weight: 800; }
            .chm-skin-newspaper .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; border-bottom: 1px solid #e7e5e4; color: #292524; text-decoration: none; font-size: 11.5px; }
            .chm-skin-newspaper .chm-item:hover, .chm-skin-newspaper .chm-item.highlighted { background: #f0e6d6; color: #854d0e; font-weight: bold; }
            .chm-skin-newspaper .chm-item.active { background: #e7dac7; font-weight: bold; }

            .chm-skin-space { font-family: "Rajdhani", "Orbitron", -apple-system, sans-serif; }
            .chm-skin-space .chm-btn {
                background: rgba(4, 16, 32, 0.9); color: #e0f2fe; border: 1px solid #00f0ff; padding: 5px 14px; font-size: 12px;
                font-family: inherit; cursor: pointer; display: flex; align-items: center; gap: 8px; border-radius: 20px;
                box-shadow: 0 0 14px rgba(0, 240, 255, 0.35);
            }
            .chm-skin-space .chm-menu { background: rgba(3, 11, 24, 0.96); color: #f0fdf4; border: 1px solid #00f0ff; box-shadow: 0 0 30px rgba(0, 240, 255, 0.3); }
            .chm-skin-space .chm-space-hud-bar { background: rgba(0, 240, 255, 0.12); border-bottom: 1px solid #00f0ff; padding: 6px 12px; font-size: 11px; color: #38bdf8; display: flex; justify-content: space-between; font-weight: bold; }
            .chm-skin-space .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(0, 240, 255, 0.2); border-radius: 4px; color: #e0f2fe; text-decoration: none; font-size: 11.5px; }
            .chm-skin-space .chm-item:hover, .chm-skin-space .chm-item.highlighted { background: rgba(0, 240, 255, 0.2); border-color: #00f0ff; }
            .chm-skin-space .chm-item.active { background: rgba(0, 240, 255, 0.3); border-color: #00f0ff; font-weight: bold; }

            .chm-skin-glass { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            .chm-skin-glass .chm-btn {
                background: rgba(15, 23, 42, 0.88); color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.2); padding: 5px 14px; font-size: 12px;
                cursor: pointer; display: flex; align-items: center; gap: 8px; border-radius: 9999px; box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
            }
            .chm-skin-glass .chm-menu { background: rgba(15, 23, 42, 0.96); color: #f8fafc; border: 1px solid rgba(255, 255, 255, 0.18); border-radius: 12px; }
            .chm-skin-glass .chm-glass-header { padding: 8px 12px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); display: flex; justify-content: space-between; font-size: 11px; color: #94a3b8; font-weight: 600; }
            .chm-skin-glass .chm-item { display: flex; justify-content: space-between; align-items: center; padding: 6px 8px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 6px; color: #f8fafc; text-decoration: none; font-size: 11.5px; }
            .chm-skin-glass .chm-item:hover, .chm-skin-glass .chm-item.highlighted { background: rgba(56, 189, 248, 0.15); border-color: #38bdf8; color: #38bdf8; }
            .chm-skin-glass .chm-item.active { background: rgba(56, 189, 248, 0.22); border-color: #38bdf8; font-weight: 700; color: #38bdf8; }
        `;

        const style = document.createElement('style');
        style.id = 'sparsh-chameleon-pro-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    // 4. Render Chameleon HUD & Theme Preview Stage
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

        // A. TRIGGER BUTTON HTML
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

        // B. 2-COLUMN ITEM GRID
        const itemsGridHtml = activeItems.map((it, idx) => {
            const isCurrent = filename === it.file.toLowerCase();
            const num = String(idx + 1).padStart(2, '0');
            const icon = it.icon || '⬡';
            const tag = it.tag || it.file;

            return `
                <a href="${it.file}" class="chm-item ${isCurrent ? 'active' : ''}" data-realm-id="${it.id}" role="menuitem">
                    <div style="display:flex; align-items:center; gap:8px; min-width:0;">
                        <span style="opacity:0.6; font-size:10px; font-family:monospace;">[${num}]</span>
                        <span style="font-size:13px; min-width:18px; text-align:center;">${icon}</span>
                        <span style="font-weight:600; font-size:12px; white-space:nowrap;">${it.name}</span>
                        ${isCurrent ? '<span style="font-size:9.5px; opacity:0.85; margin-left:4px;">(Current)</span>' : ''}
                    </div>
                    <span style="font-size:10px; opacity:0.65; font-family:monospace; margin-left:12px; white-space:nowrap;">${it.file}</span>
                </a>
            `;
        }).join('');

        // C. HEADER & FOOTER
        let menuHeaderHtml = '';
        let menuFooterHtml = '';

        if (skin === 'terminal') {
            menuHeaderHtml = `<div class="chm-tui-header"><span>┌── [ MULTIVERSE WARP GATE // LIVE REALM INSPECTOR ] ──┐</span><span>ESC: ABORT</span></div>`;
            menuFooterHtml = `<div class="chm-tui-footer"><span>[HOVER / SELECT TO INSPECT PREVIEW]</span><span>SPARSH OS v2.0</span></div>`;
        } else if (skin === 'fintech') {
            menuHeaderHtml = `<div class="chm-bloomberg-bar"><span><strong>ORDER BOOK: MULTIVERSE REALMS</strong> (L2 DEPTH &amp; PREVIEW)</span><span style="color:#22c55e;">FEED: LIVE</span></div>`;
            menuFooterHtml = `<div style="padding:6px 10px; background:#07090e; border-top:1px solid #1f2937; font-size:10px; color:#6b7280; display:flex; justify-content:space-between;"><span>INSTRUMENT: 12 ASSETS</span><span style="color:#f59e0b;">HOVER ROW TO PREVIEW REALM</span></div>`;
        } else if (skin === 'arcade') {
            menuHeaderHtml = `<div class="chm-arcade-marquee"><span>★ STAGE SELECTOR &amp; WORLD PREVIEW ★</span><span>CREDITS: 04</span></div>`;
            menuFooterHtml = `<div style="padding:6px 10px; background:#13092c; border-top:1px solid #ff007f55; font-size:8.5px; color:#00ffff; display:flex; justify-content:space-between;"><span>HOVER STAGE FOR RADAR SCAN</span><span>HIGH SCORE: 999,990</span></div>`;
        } else if (skin === 'newspaper') {
            menuHeaderHtml = `<div class="chm-masthead-ribbon"><h4>The Daily Khanna · Special Editions &amp; Dispatch Preview</h4><span>Hover over any edition to view its print layout &amp; telegraph preview</span></div>`;
            menuFooterHtml = `<div style="padding:6px 10px; background:#f5ece1; border-top:1px solid #d6d3d1; font-size:10.5px; color:#78716c; font-style:italic; text-align:right;">Published daily · Sparsh Multiverse Press</div>`;
        } else if (skin === 'space') {
            menuHeaderHtml = `<div class="chm-space-hud-bar"><span>NAV-COMPUTER // SECTOR JUMP COORDINATES &amp; VISUAL SCAN</span><span style="color:#22c55e;">WARP READY</span></div>`;
            menuFooterHtml = `<div style="padding:6px 10px; background:rgba(3,11,24,0.9); border-top:1px solid rgba(0,240,255,0.2); font-size:10.5px; color:#38bdf8; display:flex; justify-content:space-between;"><span>TARGETING TELEMETRY ACTIVE</span><span>ESC TO DISENGAGE</span></div>`;
        } else {
            menuHeaderHtml = `<div class="chm-glass-header"><span>Multiverse Realms &amp; Visual Inspector</span><span style="opacity:0.7;">ESC to close</span></div>`;
        }

        const menuHtml = `
            <div class="chm-menu" id="chm-dropdown" role="menu">
                ${menuHeaderHtml}
                <div class="chm-split-body">
                    <div class="chm-grid-col" id="chm-items-col">
                        ${itemsGridHtml}
                    </div>
                    <div class="chm-preview-col" id="chm-preview-col">
                        <!-- Populated by showThemePreview() -->
                    </div>
                </div>
                ${menuFooterHtml}
            </div>
        `;

        dock.innerHTML = btnHtml + menuHtml;

        // D. EVENT WIRING & PREVIEW LOGIC
        const trigger = dock.querySelector('#chm-trigger');
        const menu = dock.querySelector('#chm-dropdown');
        const previewCol = dock.querySelector('#chm-preview-col');
        const itemEls = dock.querySelectorAll('.chm-item');

        function updatePreview(realmId) {
            const info = THEME_PREVIEWS[realmId] || THEME_PREVIEWS.glass || {
                title: 'Multiverse Realm',
                category: 'PORTFOLIO THEME',
                vibe: 'Interactive dimension in the Sparsh Multiverse ecosystem.',
                mockup: '<div style="height:90px; background:#1e293b; border-radius:4px;"></div>'
            };

            const targetItem = activeItems.find(it => it.id === realmId) || activeItems[0];

            previewCol.innerHTML = `
                <div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
                        <span style="font-size:9.5px; font-weight:800; letter-spacing:0.5px; opacity:0.7; text-transform:uppercase;">${info.category}</span>
                        <code style="font-size:10px; opacity:0.6;">${targetItem ? targetItem.file : ''}</code>
                    </div>
                    <div style="font-size:13px; font-weight:700; margin-bottom:8px; display:flex; align-items:center; gap:6px;">
                        <span>${targetItem ? (targetItem.icon || '⬡') : '⬡'}</span>
                        <span>${info.title}</span>
                    </div>

                    <!-- Mini Visual Mockup Wireframe -->
                    <div style="margin-bottom:10px;">
                        ${info.mockup}
                    </div>

                    <!-- Vibe Description -->
                    <p style="font-size:11px; line-height:1.45; opacity:0.8; margin:0 0 10px 0;">
                        ${info.vibe}
                    </p>
                </div>

                <a href="${targetItem ? targetItem.file : '#'}" style="display:flex; justify-content:center; align-items:center; gap:6px; background:${skin === 'terminal' ? '#22c55e' : skin === 'fintech' ? '#f59e0b' : skin === 'arcade' ? '#ff007f' : skin === 'newspaper' ? '#78350f' : '#0284c7'}; color:${skin === 'terminal' || skin === 'fintech' ? '#000000' : '#ffffff'}; font-weight:700; font-size:11.5px; padding:7px 12px; border-radius:4px; text-decoration:none; box-shadow:0 2px 8px rgba(0,0,0,0.3); transition:all 0.1s;">
                    <span>WARP TO THIS REALM</span>
                    <span>→</span>
                </a>
            `;
        }

        // Default initial preview is current realm (or first active realm)
        const currentItem = activeItems.find(it => filename === it.file.toLowerCase()) || activeItems[0];
        if (currentItem) updatePreview(currentItem.id);

        itemEls.forEach(el => {
            el.addEventListener('mouseenter', () => {
                itemEls.forEach(i => i.classList.remove('highlighted'));
                el.classList.add('highlighted');
                const rId = el.getAttribute('data-realm-id');
                if (rId) updatePreview(rId);
            });
        });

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
