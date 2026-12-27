/**
 * SPARSH MULTIVERSE // UNIVERSAL MAGNETIC REALM SWITCHER HUD & DRAGGABLE ORB
 * 
 * Features:
 * 1. Floating Magnetic Draggable Orb (#sparsh-realm-orb):
 *    - Snaps magnetically to left/right walls (exactly like Win95 mobile version)
 *    - Persists wall-dock position in localStorage
 *    - Zero collision with any page navbar or top header
 * 2. Solid Opaque Modal Dialog (#chm-modal):
 *    - 100% solid opaque background (no transparency bleed-through)
 *    - Single-row per theme list (no column squishing, no wrapping)
 *    - Live Theme Preview Stage with interactive mockups and Warp CTA
 * 3. Strict Native Preservation:
 *    - Explicitly skips mounting on index.html (Win95) and resume.html (Executive bar)
 */

(function () {
    // 1. Strict Native Preservation Check
    const pathname = window.location.pathname.toLowerCase();
    const filename = pathname.split('/').pop() || 'index.html';
    let isEmbedded = false;
    try { isEmbedded = window.self !== window.top; } catch (_) { isEmbedded = true; }

    if (filename === 'index.html' || filename === '' || filename === 'resume.html' || window.SPARSH_DISABLE_REALM_SWITCHER || isEmbedded) {
        return;
    }

    const ROOT_PREFIX = pathname.includes('/theme/') ? '../' : '';
    const ROOT_ONLY_HTML = new Set(['index.html', 'resume.html', 'newspaper.html', 'studio.html']);

    function resolveRealmHref(file) {
        if (!file) return ROOT_PREFIX + 'index.html';
        const clean = file.replace(/^\.\.\//, '');
        if (clean.startsWith('theme/') || ROOT_ONLY_HTML.has(clean)) {
            return ROOT_PREFIX + clean;
        }
        return ROOT_PREFIX + 'theme/' + clean;
    }

    const DEFAULT_REALMS = [
        { id: 'win95', name: 'Win95 OS', file: 'index.html', icon: '⊞', tag: 'CLASSIC OS', enabled: true },
        { id: 'fintech', name: 'HFT Fintech', file: 'theme/modern-fintech.html', icon: '▲', tag: 'NASDAQ: KHN', enabled: true },
        { id: 'space', name: 'Space HUD', file: 'theme/space-theme.html', icon: '✦', tag: 'SECTOR-04', enabled: true },
        { id: 'terminal', name: 'Linux Shell', file: 'theme/terminal.html', icon: '$', tag: 'TTY / BASH', enabled: true },
        { id: 'newspaper', name: 'Daily Commit', file: 'newspaper.html', icon: '📰', tag: 'EVENING ED.', enabled: true },
        { id: 'resume', name: 'Normal Resume', file: 'resume.html', icon: '≡', tag: 'EXECUTIVE', enabled: true },
        { id: 'arcade', name: 'Synthwave Arcade', file: 'theme/arcade.html', icon: '🕹', tag: 'STAGE 1-1', enabled: true },
        { id: 'hn', name: 'Ask HN', file: 'theme/hacker-news.html', icon: 'Y', tag: 'YC THREAD', enabled: true },
        { id: 'studio', name: 'Isometric Studio', file: 'theme/isometric-studio.html', icon: '⬡', tag: 'CAD VIEWPORT', enabled: true },
        { id: 'codex', name: '16-Bit Obsidian RPG', file: 'theme/obsidian-codex.html', icon: '⚔', tag: 'QUEST MAP', enabled: true },
        { id: 'false_test', name: 'False Test Realm', file: 'theme/false-theme.html', icon: '🧪', tag: 'DEV LAB', enabled: true },
        { id: 'jyotish', name: 'Jyotish / Astrology', file: 'theme/jyotish-ephemeris.html', icon: '♈', tag: 'EPHEMERIS', enabled: false }
    ];

    // 2. High-Fidelity Theme Mockup & Metadata Database
    const THEME_PREVIEWS = {
        win95: {
            title: 'Win95 Desktop OS',
            category: 'RETRO COMPUTING',
            vibe: 'Classic 1995 desktop environment with functional Start menu, draggable explorer windows, and nostalgic soundscapes.',
            accent: '#008080',
            btnBg: '#000080',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#008080; height:95px; border-radius:3px; padding:4px; display:flex; flex-direction:column; justify-content:space-between; border:2px inset #fff; font-family:sans-serif;">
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
                        <span style="background:#c0c0c0; border:1px outset #fff; padding:1px 5px; font-size:8.5px; font-weight:bold; color:#000;">⊞ Start</span>
                        <span style="flex:1;"></span>
                        <span style="font-size:8px; border:1px inset #808080; padding:1px 3px; color:#000;">4:20 PM</span>
                    </div>
                </div>
            `
        },
        fintech: {
            title: 'HFT Bloomberg Terminal',
            category: 'FINANCIAL SYSTEMS',
            vibe: 'High-frequency algorithmic trading desk with live order books, candlestick charts, and telemetry feeds.',
            accent: '#f59e0b',
            btnBg: '#d97706',
            btnText: '#000000',
            mockup: `
                <div style="background:#07090e; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #d97706; font-family:monospace;">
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
            accent: '#00f0ff',
            btnBg: '#0284c7',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#030b18; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #00f0ff; font-family:sans-serif; position:relative; overflow:hidden;">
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
            accent: '#22c55e',
            btnBg: '#15803d',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#000000; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #22c55e; font-family:monospace; color:#22c55e; font-size:9px;">
                    <div>
                        <div>sparsh@multiverse:~$ cat about.txt</div>
                        <div style="color:#86efac; font-size:8px;">Software Dev & AI Engineer</div>
                    </div>
                    <div style="font-size:8.5px;">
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
            title: 'Daily Commit Broadsheet',
            category: 'PRINT EDITORIAL',
            vibe: 'Late 19th century vintage broadsheet newspaper with multi-column typography, classic woodcuts, and editorial dispatches.',
            accent: '#78350f',
            btnBg: '#854d0e',
            btnText: '#fcf8f2',
            mockup: `
                <div style="background:#fcf8f2; height:95px; border-radius:2px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:2px double #292524; font-family:serif; color:#1c1917;">
                    <div style="text-align:center; border-bottom:1px solid #292524; padding-bottom:1px;">
                        <div style="font-size:11px; font-weight:800; letter-spacing:0.5px; text-transform:uppercase;">Daily Commit</div>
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
        neural: {
            title: 'Neural Brain Graph',
            category: 'INTERACTIVE SYNAPSE MAP',
            vibe: 'Force-directed neural network mapping Agentic AI skills, shipped projects, career milestones, and node-level media inspection.',
            accent: '#56f0e0',
            btnBg: '#0ea5e9',
            btnText: '#03121a',
            mockup: `
                <div style="background:#030612; height:95px; border-radius:4px; padding:6px; position:relative; overflow:hidden; border:1px solid rgba(86,240,224,0.3); font-family:monospace; color:#e6edf3;">
                    <svg viewBox="0 0 240 80" style="width:100%; height:100%; display:block;">
                        <line x1="120" y1="40" x2="55" y2="20" stroke="#56f0e0" stroke-opacity="0.45" stroke-width="1.2"/>
                        <line x1="120" y1="40" x2="185" y2="22" stroke="#7ce38b" stroke-opacity="0.45" stroke-width="1.2"/>
                        <line x1="120" y1="40" x2="60" y2="62" stroke="#ff71ce" stroke-opacity="0.45" stroke-width="1.2"/>
                        <line x1="120" y1="40" x2="182" y2="60" stroke="#f2cc60" stroke-opacity="0.45" stroke-width="1.2"/>
                        <circle cx="120" cy="40" r="9" fill="#56f0e0"/>
                        <circle cx="55" cy="20" r="5.5" fill="#56f0e0"/>
                        <circle cx="185" cy="22" r="5.5" fill="#7ce38b"/>
                        <circle cx="60" cy="62" r="5.5" fill="#ff71ce"/>
                        <circle cx="182" cy="60" r="5.5" fill="#f2cc60"/>
                    </svg>
                    <div style="position:absolute; top:5px; left:7px; font-size:8px; color:#56f0e0; letter-spacing:0.6px;">SYNAPSE // LIVE GRAPH</div>
                </div>
            `
        },
        resume: {
            title: 'Executive PDF Resume',
            category: 'EXECUTIVE / FORMAL',
            vibe: 'Clean, print-perfect executive curriculum vitae structured for ATS parsers, recruiters, and formal reviews.',
            accent: '#2563eb',
            btnBg: '#1d4ed8',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#ffffff; height:95px; border-radius:2px; padding:6px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #cbd5e1; font-family:sans-serif; color:#0f172a;">
                    <div style="border-bottom:1px solid #0f172a; padding-bottom:2px;">
                        <div style="font-size:11px; font-weight:bold; letter-spacing:0.5px;">SPARSH KHANNA</div>
                        <div style="font-size:7.5px; color:#64748b;">Software Engineer · AI & Distributed Systems</div>
                    </div>
                    <div style="font-size:8px; line-height:1.3;">
                        <div><strong>Experience:</strong> LangGraph Multi-Agent Swarms</div>
                        <div style="color:#475569;">ESP32 Embedded Systems & Microcontrollers</div>
                    </div>
                    <div style="font-size:7.5px; color:#2563eb; font-weight:600;">sparsh-k.dev · github.com/Sparsh-Khanna</div>
                </div>
            `
        },
        arcade: {
            title: 'Synthwave 1986 Arcade',
            category: 'RETRO GAMING',
            vibe: 'Authentic 1980s coin-op cabinet with neon vector marquees, CRT scanlines, 8-bit chip tunes, and stage bosses.',
            accent: '#ff007f',
            btnBg: '#ff007f',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#11052c; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:2px solid #ff007f; font-family:monospace; color:#fff;">
                    <div style="display:flex; justify-content:space-between; font-size:8px; color:#00ffff;">
                        <span>1UP 048200</span>
                        <span>HIGH 999990</span>
                    </div>
                    <div style="text-align:center; font-size:10px; color:#ff007f; font-weight:bold; text-shadow:0 0 6px #ff007f;">
                        STAGE 01: WARP
                    </div>
                    <div style="display:flex; justify-content:space-between; font-size:7.5px; color:#facc15;">
                        <span>COIN(S) 04</span>
                        <span>PUSH START</span>
                    </div>
                </div>
            `
        },
        hn: {
            title: 'Ask HN Minimalist Thread',
            category: 'TECH COMMUNITY',
            vibe: 'Minimalist Hacker News discussion board with clean nested threads, karma scores, and ultra-fast lightweight layout.',
            accent: '#ff6600',
            btnBg: '#ff6600',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#f6f6ef; height:95px; border-radius:2px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #ff6600; font-family:sans-serif; color:#222;">
                    <div style="background:#ff6600; color:#000; padding:2px 4px; font-size:8.5px; font-weight:bold; display:flex; gap:6px;">
                        <span style="border:1px solid #fff; padding:0 2px;">Y</span>
                        <span>Hacker News · Sparsh Khanna</span>
                    </div>
                    <div style="font-size:8px; line-height:1.2; padding:2px 0;">
                        <div>▲ <strong>Ask HN: Why multi-agent DAGs beat linear pipelines</strong> (sparsh-k.dev)</div>
                        <div style="color:#828282; font-size:7.5px;">142 points by sparsh_k 3 hours ago | 48 comments</div>
                    </div>
                    <div style="font-size:7.5px; color:#828282; border-top:1px solid #dededc; padding-top:2px;">
                        Guidelines | FAQ | Lists | API | Security | Legal
                    </div>
                </div>
            `
        },
        studio: {
            title: 'Isometric Studio / CAD',
            category: '3D PIXEL ART',
            vibe: 'Isometric pixel workspace featuring interactive monitors, clickable nodes, dynamic lighting, and room layout.',
            accent: '#818cf8',
            btnBg: '#6366f1',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#18181b; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #6366f1; font-family:monospace; color:#e2e8f0;">
                    <div style="display:flex; justify-content:space-between; font-size:8.5px; color:#a5b4fc;">
                        <span>ISOMETRIC ENGINE // 2.5D</span>
                        <span>CAM: 45° ISO</span>
                    </div>
                    <div style="display:flex; justify-content:center; align-items:center; height:45px;">
                        <div style="width:26px; height:26px; border:1px solid #818cf8; transform:rotate(45deg); display:flex; align-items:center; justify-content:center;">
                            <div style="width:12px; height:12px; background:#6366f1;"></div>
                        </div>
                    </div>
                    <div style="font-size:8px; color:#94a3b8; display:flex; justify-content:space-between;">
                        <span>NODE: WORKSTATION</span>
                        <span style="color:#22c55e;">STATUS: ACTIVE</span>
                    </div>
                </div>
            `
        },
        codex: {
            title: '16-Bit Obsidian Codex RPG',
            category: 'RETRO RPG QUEST',
            vibe: '16-bit dark fantasy RPG interface with quest maps, gold inventory, spell books, and vintage pixel health bars.',
            accent: '#d4af37',
            btnBg: '#854d0e',
            btnText: '#fef08a',
            mockup: `
                <div style="background:#141218; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:2px solid #854d0e; font-family:serif; color:#fef08a;">
                    <div style="display:flex; justify-content:space-between; font-size:8.5px; border-bottom:1px solid #78350f; padding-bottom:2px;">
                        <span>⚔ OBSIDIAN CODEX</span>
                        <span style="color:#facc15;">LVL 42 ARCHMAGE</span>
                    </div>
                    <div style="font-size:8px; line-height:1.3;">
                        <div style="color:#ef4444;">HP [████████░░] 380/450</div>
                        <div style="color:#3b82f6;">MP [██████████] 220/220</div>
                    </div>
                    <div style="font-size:8px; color:#d4af37; font-style:italic;">
                        Quest: "Deploy Universal Multi-Dimensional Bridge"
                    </div>
                </div>
            `
        },
        false_test: {
            title: 'Developer Test Lab',
            category: 'EXPERIMENTAL',
            vibe: 'Experimental test chamber for verifying theme synchronization, telemetry endpoints, and layout integrity.',
            accent: '#a855f7',
            btnBg: '#9333ea',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#1e1b4b; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #a855f7; font-family:monospace; color:#e0e7ff;">
                    <div style="font-size:8.5px; color:#c084fc; font-weight:bold;">🧪 SYNTHESIS TEST LAB</div>
                    <div style="font-size:8px; color:#a5b4fc;">Telemetry: 100% PASS<br>Diff Engine: Synchronized</div>
                    <div style="font-size:7.5px; color:#22c55e;">STATUS: VERIFIED</div>
                </div>
            `
        },
        jyotish: {
            title: 'Vedic Jyotish Ephemeris',
            category: 'ASTRONOMICAL CHART',
            vibe: 'Vedic astronomical ephemeris charting planetary longitudes, nakshatras, and celestial houses.',
            accent: '#c084fc',
            btnBg: '#7c3aed',
            btnText: '#ffffff',
            mockup: `
                <div style="background:#2e1065; height:95px; border-radius:3px; padding:5px; display:flex; flex-direction:column; justify-content:space-between; border:1px solid #c084fc; font-family:sans-serif; color:#faf5ff;">
                    <div style="font-size:8.5px; color:#c084fc; font-weight:bold;">♈ CELESTIAL EPHEMERIS</div>
                    <div style="font-size:8px; color:#e9d5ff;">Sun: Scorpio 14° · Anuradha<br>Jupiter: Taurus 24° · Rohini</div>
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
            const res = await fetch(ROOT_PREFIX + 'data/profile.json', { cache: 'no-cache' });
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

    // 3. Inject Styles for Draggable Floating Orb & Solid Opaque Modal
    function injectStyles() {
        if (document.getElementById('sparsh-orb-switcher-styles')) return;

        const css = `
            /* ── FLOATING MAGNETIC DRAGGABLE ORB ── */
            #sparsh-realm-orb {
                position: fixed;
                width: 48px;
                height: 48px;
                border-radius: 50%;
                z-index: 9999999;
                cursor: grab;
                touch-action: none;
                user-select: none;
                display: flex;
                align-items: center;
                justify-content: center;
                background: radial-gradient(circle at 32% 28%, #1e293b 0%, #090d16 80%, #03060c 100%);
                border: 2px solid rgba(255, 255, 255, 0.28);
                box-shadow:
                    0 8px 24px rgba(0, 0, 0, 0.7),
                    0 0 16px rgba(56, 189, 248, 0.3),
                    inset 0 1px 2px rgba(255, 255, 255, 0.4);
                transition: transform 0.15s ease, box-shadow 0.15s ease;
            }

            #sparsh-realm-orb:active {
                cursor: grabbing;
                transform: scale(0.96);
            }

            #sparsh-realm-orb:hover {
                transform: scale(1.08);
                box-shadow:
                    0 10px 30px rgba(0, 0, 0, 0.8),
                    0 0 22px rgba(56, 189, 248, 0.6),
                    inset 0 1px 3px rgba(255, 255, 255, 0.6);
            }

            .orb-svg {
                width: 26px;
                height: 26px;
                color: #38bdf8;
                pointer-events: none;
                animation: chmOrbSpin 20s linear infinite;
            }

            @keyframes chmOrbSpin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }

            .orb-badge {
                position: absolute;
                top: -2px;
                right: -2px;
                background: #0284c7;
                color: #ffffff;
                font-size: 9.5px;
                font-weight: 800;
                font-family: monospace;
                padding: 1px 5px;
                border-radius: 9999px;
                border: 1.5px solid #090d16;
                box-shadow: 0 2px 6px rgba(0,0,0,0.5);
                pointer-events: none;
            }

            .orb-tooltip {
                position: absolute;
                top: calc(100% + 8px);
                left: 50%;
                transform: translateX(-50%);
                background: #0f172a;
                color: #f8fafc;
                font-size: 10px;
                font-family: sans-serif;
                white-space: nowrap;
                padding: 4px 8px;
                border-radius: 4px;
                border: 1px solid rgba(255, 255, 255, 0.2);
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.6);
                pointer-events: none;
                opacity: 0;
                transition: opacity 0.2s ease;
                z-index: 10;
            }

            #sparsh-realm-orb:hover .orb-tooltip {
                opacity: 1;
            }

            /* Skin custom styling for Orb */
            .orb-skin-terminal {
                background: radial-gradient(circle at 30% 30%, #052e16 0%, #000 80%) !important;
                border-color: #22c55e !important;
                box-shadow: 0 0 16px rgba(34, 197, 94, 0.45) !important;
            }
            .orb-skin-terminal .orb-svg { color: #22c55e !important; }
            .orb-skin-terminal .orb-badge { background: #16a34a !important; color: #fff !important; }

            .orb-skin-fintech {
                background: radial-gradient(circle at 30% 30%, #291b05 0%, #07090e 80%) !important;
                border-color: #d97706 !important;
                box-shadow: 0 0 16px rgba(245, 158, 11, 0.4) !important;
            }
            .orb-skin-fintech .orb-svg { color: #f59e0b !important; }
            .orb-skin-fintech .orb-badge { background: #d97706 !important; color: #000 !important; }

            .orb-skin-arcade {
                background: radial-gradient(circle at 30% 30%, #35084f 0%, #11052c 80%) !important;
                border-color: #ff007f !important;
                box-shadow: 0 0 18px rgba(255, 0, 127, 0.5) !important;
            }
            .orb-skin-arcade .orb-svg { color: #00ffff !important; }
            .orb-skin-arcade .orb-badge { background: #ff007f !important; color: #fff !important; }

            .orb-skin-newspaper {
                background: radial-gradient(circle at 30% 30%, #f5eee2 0%, #e6dac6 80%) !important;
                border-color: #44403c !important;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35) !important;
            }
            .orb-skin-newspaper .orb-svg { color: #292524 !important; }
            .orb-skin-newspaper .orb-badge { background: #292524 !important; color: #fcf8f2 !important; }

            /* ── FULLSCREEN BACKDROP (CLICK OUTSIDE TO CLOSE) ── */
            #chm-backdrop {
                display: none;
                position: fixed;
                inset: 0;
                background: rgba(0, 0, 0, 0.72);
                backdrop-filter: blur(5px);
                -webkit-backdrop-filter: blur(5px);
                z-index: 10000000;
                animation: chmFadeIn 0.15s ease-out;
            }

            #chm-backdrop.active {
                display: block;
            }

            /* ── 100% SOLID OPAQUE MODAL CONTAINER (ZERO BLEED-THROUGH) ── */
            #chm-modal {
                display: none;
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 760px;
                max-width: 95vw;
                height: 520px;
                max-height: 86vh;
                border-radius: 8px;
                box-shadow: 0 25px 70px rgba(0, 0, 0, 0.88), 0 0 0 1px rgba(255, 255, 255, 0.1);
                z-index: 10000001;
                flex-direction: column;
                overflow: hidden;
                animation: chmPopIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
            }

            #chm-modal.active {
                display: flex;
            }

            @keyframes chmFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }

            @keyframes chmPopIn {
                from { opacity: 0; transform: translate(-50%, -47%) scale(0.97); }
                to { opacity: 1; transform: translate(-50%, -50%) scale(1); }
            }

            /* ── MODAL HEADER ── */
            .chm-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 16px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.12);
                user-select: none;
            }

            .chm-header-left {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .chm-header-title {
                font-size: 12px;
                font-weight: 700;
                letter-spacing: 0.5px;
                text-transform: uppercase;
            }

            .chm-header-count {
                font-size: 9.5px;
                padding: 2px 7px;
                border-radius: 9999px;
                font-family: monospace;
                font-weight: 700;
            }

            .chm-header-right {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .chm-header-hint {
                font-size: 10px;
                opacity: 0.6;
                font-family: monospace;
            }

            .chm-close-btn {
                background: transparent;
                border: 1px solid rgba(255, 255, 255, 0.2);
                border-radius: 4px;
                color: inherit;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 12px;
                cursor: pointer;
                transition: background 0.1s ease;
            }

            .chm-close-btn:hover {
                background: rgba(255, 255, 255, 0.15);
            }

            /* ── MODAL SPLIT BODY ── */
            .chm-split-body {
                display: flex;
                flex: 1;
                overflow: hidden;
            }

            /* ── LEFT: SINGLE-ROW PER THEME NAME (CLEAN VERTICAL COLUMN) ── */
            .chm-grid-col {
                flex: 1.15;
                min-width: 300px;
                padding: 10px 12px;
                display: flex;
                flex-direction: column;
                gap: 5px;
                overflow-y: auto;
            }

            .chm-grid-col::-webkit-scrollbar {
                width: 5px;
            }
            .chm-grid-col::-webkit-scrollbar-thumb {
                background: rgba(255, 255, 255, 0.2);
                border-radius: 4px;
            }

            .chm-item,
            .chm-item:link,
            .chm-item:visited {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 7px 10px;
                border-radius: 5px;
                color: #e2e8f0 !important;
                font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif !important;
                text-decoration: none !important;
                cursor: pointer;
                transition: all 0.1s ease;
                white-space: nowrap;
                user-select: none;
            }

            .chm-item:hover,
            .chm-item.active,
            .chm-item.focused {
                color: #ffffff !important;
                background: rgba(255, 255, 255, 0.1) !important;
            }

            .chm-item-left {
                display: flex;
                align-items: center;
                gap: 10px;
                min-width: 0;
                flex: 1;
            }

            .chm-item-idx {
                font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
                font-size: 10px;
                color: #94a3b8 !important;
                opacity: 0.75;
                flex-shrink: 0;
            }

            .chm-item-icon {
                font-size: 13.5px;
                min-width: 18px;
                text-align: center;
                flex-shrink: 0;
            }

            .chm-item-name {
                font-size: 12px;
                font-weight: 600;
                color: inherit !important;
                flex: 1;
                min-width: 0;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }

            .chm-item-current {
                font-size: 9.5px;
                padding: 1px 5px;
                border-radius: 4px;
                font-weight: 600;
                margin-left: 6px;
                flex-shrink: 0;
            }

            .chm-item-right {
                font-family: ui-monospace, SFMono-Regular, Menlo, monospace !important;
                font-size: 10px;
                color: #94a3b8 !important;
                opacity: 0.75;
                margin-left: 12px;
                white-space: nowrap;
                flex-shrink: 0;
            }

            /* ── RIGHT: THEME PREVIEW STAGE ── */
            .chm-preview-col {
                flex: 1;
                min-width: 290px;
                padding: 14px 16px;
                display: flex;
                flex-direction: column;
                justify-content: space-between;
                border-left: 1px solid rgba(255, 255, 255, 0.12);
                background: rgba(0, 0, 0, 0.2);
            }

            .chm-preview-header {
                margin-bottom: 8px;
            }

            .chm-preview-cat {
                font-size: 9.5px;
                font-weight: 700;
                letter-spacing: 0.5px;
                text-transform: uppercase;
                margin-bottom: 2px;
            }

            .chm-preview-title {
                font-size: 15px;
                font-weight: 800;
                margin: 0;
            }

            .chm-preview-mockup-wrap {
                margin: 8px 0;
                border-radius: 4px;
                overflow: hidden;
            }

            .chm-preview-vibe {
                font-size: 11px;
                line-height: 1.4;
                opacity: 0.85;
                margin-bottom: 12px;
            }

            .chm-warp-btn {
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 8px;
                width: 100%;
                padding: 10px 14px;
                border-radius: 4px;
                font-size: 12px;
                font-weight: 700;
                text-decoration: none;
                cursor: pointer;
                box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
                transition: transform 0.1s ease, filter 0.1s ease;
                box-sizing: border-box;
            }

            .chm-warp-btn:hover {
                transform: translateY(-1px);
                filter: brightness(1.1);
            }

            /* ── 100% SOLID OPAQUE THEME SKINS (ZERO BLEED-THROUGH) ── */
            /* Default Neutral Glass / Dark */
            .chm-skin-glass {
                background: #090d16 !important;
                color: #f8fafc;
                border: 1px solid rgba(255, 255, 255, 0.18);
            }
            .chm-skin-glass .chm-header-count { background: #0284c7; color: #fff; }
            .chm-skin-glass .chm-item { background: rgba(255, 255, 255, 0.04); color: #e2e8f0; border: 1px solid rgba(255, 255, 255, 0.06); }
            .chm-skin-glass .chm-item:hover, .chm-skin-glass .chm-item.highlighted { background: rgba(56, 189, 248, 0.16); border-color: #38bdf8; color: #38bdf8; }
            .chm-skin-glass .chm-item.active { background: rgba(56, 189, 248, 0.25); border-color: #38bdf8; color: #38bdf8; }
            .chm-skin-glass .chm-item-current { background: #0284c7; color: #fff; }
            .chm-skin-glass .chm-preview-cat { color: #38bdf8; }

            /* Terminal Skin */
            .chm-skin-terminal {
                background: #000000 !important;
                color: #4ade80;
                border: 2px solid #22c55e;
                font-family: "Courier New", Courier, monospace;
            }
            .chm-skin-terminal .chm-header { background: #052e16; border-bottom-color: #22c55e; }
            .chm-skin-terminal .chm-header-count { background: #16a34a; color: #fff; }
            .chm-skin-terminal .chm-item { color: #86efac; border: 1px solid transparent; }
            .chm-skin-terminal .chm-item:hover, .chm-skin-terminal .chm-item.highlighted { background: #22c55e; color: #000; font-weight: bold; }
            .chm-skin-terminal .chm-item.active { background: #14532d; color: #fff; border-color: #22c55e; }
            .chm-skin-terminal .chm-item-current { background: #22c55e; color: #000; }
            .chm-skin-terminal .chm-preview-cat { color: #22c55e; }
            .chm-skin-terminal .chm-preview-col { background: #051a0e; border-left-color: #22c55e; }

            /* Fintech Skin */
            .chm-skin-fintech {
                background: #07090e !important;
                color: #f8fafc;
                border: 1px solid #d97706;
                font-family: ui-monospace, "JetBrains Mono", monospace;
            }
            .chm-skin-fintech .chm-header { background: #111827; border-bottom-color: #374151; }
            .chm-skin-fintech .chm-header-count { background: #d97706; color: #000; font-weight: bold; }
            .chm-skin-fintech .chm-item { background: #0d121d; border: 1px solid #1f2937; color: #e2e8f0; }
            .chm-skin-fintech .chm-item:hover, .chm-skin-fintech .chm-item.highlighted { background: #1e293b; border-color: #f59e0b; color: #f59e0b; }
            .chm-skin-fintech .chm-item.active { background: #3b2806; border-color: #f59e0b; color: #fbbf24; }
            .chm-skin-fintech .chm-item-current { background: #d97706; color: #000; }
            .chm-skin-fintech .chm-preview-cat { color: #f59e0b; }
            .chm-skin-fintech .chm-preview-col { background: #0c111c; border-left-color: #374151; }

            /* Newspaper Skin */
            .chm-skin-newspaper {
                background: #fcf8f2 !important;
                color: #1c1917;
                border: 2px solid #292524;
                font-family: "Playfair Display", Georgia, serif;
            }
            .chm-skin-newspaper .chm-header { background: #f5ece1; border-bottom: 2px double #292524; color: #1c1917; }
            .chm-skin-newspaper .chm-header-count { background: #292524; color: #fcf8f2; }
            .chm-skin-newspaper .chm-close-btn { border-color: #292524; color: #292524; }
            .chm-skin-newspaper .chm-item { border-bottom: 1px solid #e7e5e4; color: #292524; }
            .chm-skin-newspaper .chm-item:hover, .chm-skin-newspaper .chm-item.highlighted { background: #f0e6d6; color: #854d0e; font-weight: bold; }
            .chm-skin-newspaper .chm-item.active { background: #e7dac7; font-weight: bold; }
            .chm-skin-newspaper .chm-item-current { background: #292524; color: #fcf8f2; }
            .chm-skin-newspaper .chm-preview-cat { color: #854d0e; }
            .chm-skin-newspaper .chm-preview-col { background: #f7efe4; border-left: 1px solid #d6d3d1; }

            /* Space HUD Skin */
            .chm-skin-space {
                background: #030b18 !important;
                color: #e0f2fe;
                border: 1px solid #00f0ff;
                box-shadow: 0 0 35px rgba(0, 240, 255, 0.35);
                font-family: "Rajdhani", "Orbitron", sans-serif;
            }
            .chm-skin-space .chm-header { background: rgba(0, 240, 255, 0.1); border-bottom-color: #00f0ff; }
            .chm-skin-space .chm-header-count { background: #0284c7; color: #fff; }
            .chm-skin-space .chm-item { background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(0, 240, 255, 0.2); color: #e0f2fe; }
            .chm-skin-space .chm-item:hover, .chm-skin-space .chm-item.highlighted { background: rgba(0, 240, 255, 0.2); border-color: #00f0ff; }
            .chm-skin-space .chm-item.active { background: rgba(0, 240, 255, 0.3); border-color: #00f0ff; font-weight: bold; }
            .chm-skin-space .chm-item-current { background: #00f0ff; color: #000; }
            .chm-skin-space .chm-preview-cat { color: #00f0ff; }
            .chm-skin-space .chm-preview-col { background: #041224; border-left-color: rgba(0, 240, 255, 0.3); }

            /* Arcade Skin */
            .chm-skin-arcade {
                background: #0e0520 !important;
                color: #ffffff;
                border: 2px solid #00ffff;
                box-shadow: 0 0 35px rgba(0, 255, 255, 0.4);
                font-family: "Press Start 2P", monospace, system-ui;
            }
            .chm-skin-arcade .chm-header { background: linear-gradient(90deg, #ff007f, #7928ca); border-bottom-color: #00ffff; }
            .chm-skin-arcade .chm-header-count { background: #ff007f; color: #fff; }
            .chm-skin-arcade .chm-item { background: #180936; border: 1px solid #ff007f55; color: #fff; font-size: 9px; }
            .chm-skin-arcade .chm-item:hover, .chm-skin-arcade .chm-item.highlighted { background: #ff007f; color: #fff; border-color: #00ffff; }
            .chm-skin-arcade .chm-item.active { background: #00ffff; color: #000; font-weight: bold; border-color: #fff; }
            .chm-skin-arcade .chm-item-current { background: #ff007f; color: #fff; }
            .chm-skin-arcade .chm-preview-cat { color: #00ffff; }
            .chm-skin-arcade .chm-preview-col { background: #15082e; border-left-color: #ff007f; }

            /* Hacker News Skin */
            .chm-skin-hn {
                background: #f6f6ef !important;
                color: #222222;
                border: 2px solid #ff6600;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
                font-family: Verdana, Geneva, sans-serif;
            }
            .chm-skin-hn .chm-header { background: #ff6600; color: #000; font-weight: bold; border-bottom: 1px solid #d45500; }
            .chm-skin-hn .chm-header-count { background: #000; color: #fff; }
            .chm-skin-hn .chm-close-btn { border-color: #000; color: #000; }
            .chm-skin-hn .chm-item { border-bottom: 1px solid #e5e5df; color: #222; }
            .chm-skin-hn .chm-item:hover, .chm-skin-hn .chm-item.highlighted { background: #ffedd5; color: #c2410c; }
            .chm-skin-hn .chm-item.active { background: #fed7aa; color: #9a3412; font-weight: bold; }
            .chm-skin-hn .chm-item-current { background: #ff6600; color: #fff; }
            .chm-skin-hn .chm-preview-cat { color: #c2410c; }
            .chm-skin-hn .chm-preview-col { background: #f0f0e6; border-left: 1px solid #dcdcd0; }

            /* Isometric Studio / CAD Skin */
            .chm-skin-isometric {
                background: #0c0f1e !important;
                color: #e2e8f0;
                border: 1px solid rgba(129, 140, 248, 0.55);
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85), 0 0 28px rgba(99, 102, 241, 0.22);
            }
            .chm-skin-isometric .chm-header { background: #11162b; border-bottom: 1px solid rgba(129, 140, 248, 0.28); }
            .chm-skin-isometric .chm-header-count { background: #4f46e5; color: #fff; }
            .chm-skin-isometric .chm-item { background: rgba(129, 140, 248, 0.06); color: #e2e8f0; border: 1px solid rgba(129, 140, 248, 0.14); }
            .chm-skin-isometric .chm-item:hover, .chm-skin-isometric .chm-item.highlighted { background: rgba(99, 102, 241, 0.24); border-color: #818cf8; color: #ffffff; }
            .chm-skin-isometric .chm-item.active { background: rgba(99, 102, 241, 0.30); border-color: #818cf8; color: #ffffff; font-weight: 700; }
            .chm-skin-isometric .chm-item-current { background: #6366f1; color: #fff; }
            .chm-skin-isometric .chm-preview-cat { color: #818cf8; }
            .chm-skin-isometric .chm-preview-col { background: #090c18; border-left-color: rgba(129, 140, 248, 0.25); }

            /* Blueprint / PCB Schematic Skin */
            .chm-skin-blueprint {
                background: #07192d !important;
                color: #e0f2fe;
                border: 1px solid rgba(56, 189, 248, 0.55);
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
            }
            .chm-skin-blueprint .chm-header { background: #0b2440; border-bottom: 1px solid rgba(56, 189, 248, 0.3); }
            .chm-skin-blueprint .chm-header-count { background: #0284c7; color: #fff; }
            .chm-skin-blueprint .chm-item { background: rgba(56, 189, 248, 0.06); color: #e0f2fe; border: 1px solid rgba(56, 189, 248, 0.16); }
            .chm-skin-blueprint .chm-item:hover, .chm-skin-blueprint .chm-item.highlighted { background: rgba(56, 189, 248, 0.22); border-color: #38bdf8; color: #ffffff; }
            .chm-skin-blueprint .chm-item.active { background: rgba(56, 189, 248, 0.30); border-color: #38bdf8; color: #ffffff; font-weight: 700; }
            .chm-skin-blueprint .chm-item-current { background: #0284c7; color: #fff; }
            .chm-skin-blueprint .chm-preview-cat { color: #38bdf8; }
            .chm-skin-blueprint .chm-preview-col { background: #051324; border-left-color: rgba(56, 189, 248, 0.28); }

            /* Shokkenki Vending Skin */
            .chm-skin-shokkenki {
                background: #1a1210 !important;
                color: #fef3c7;
                border: 2px solid #f59e0b;
                box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85);
            }
            .chm-skin-shokkenki .chm-header { background: #291c17; border-bottom: 1px solid rgba(245, 158, 11, 0.35); }
            .chm-skin-shokkenki .chm-header-count { background: #d97706; color: #fff; }
            .chm-skin-shokkenki .chm-item { background: rgba(245, 158, 11, 0.06); color: #fef3c7; border: 1px solid rgba(245, 158, 11, 0.16); }
            .chm-skin-shokkenki .chm-item:hover, .chm-skin-shokkenki .chm-item.highlighted { background: rgba(245, 158, 11, 0.22); border-color: #fbbf24; color: #fff; }
            .chm-skin-shokkenki .chm-item.active { background: rgba(245, 158, 11, 0.32); border-color: #fbbf24; color: #fff; font-weight: 700; }
            .chm-skin-shokkenki .chm-item-current { background: #d97706; color: #fff; }
            .chm-skin-shokkenki .chm-preview-cat { color: #fbbf24; }
            .chm-skin-shokkenki .chm-preview-col { background: #140e0c; border-left-color: rgba(245, 158, 11, 0.3); }

            /* ── MOBILE RESPONSIVE REALM MODAL ── */
            @media (max-width: 720px) {
                .chm-modal {
                    width: 96vw;
                    max-height: 86vh;
                    border-radius: 12px;
                }
                .chm-header {
                    padding: 10px 12px;
                }
                .chm-header-hint,
                .chm-header-count {
                    display: none;
                }
                .chm-split-body {
                    flex-direction: column;
                    overflow-y: auto;
                }
                .chm-grid-col {
                    flex: none;
                    max-height: 44vh;
                    padding: 8px 10px;
                    gap: 4px;
                    overflow-y: auto;
                }
                .chm-item {
                    padding: 9px 10px;
                }
                .chm-preview-col {
                    flex: none;
                    min-width: 0;
                    width: 100%;
                    border-left: none !important;
                    border-top: 1px solid rgba(148, 163, 184, 0.3);
                    padding: 12px;
                }
            }
        `;

        const style = document.createElement('style');
        style.id = 'sparsh-orb-switcher-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    // 4. Mount Magnetic Floating Orb and Modal System
    function mountMagneticRealmSwitcher(config) {
        if (!config || config.enabled === false) return;

        const items = config.items || DEFAULT_REALMS;
        const activeItems = items.filter(it => it.enabled !== false);
        if (!activeItems.length) return;

        injectStyles();

        // Remove any old docks if present
        const oldDock = document.getElementById('sparsh-chameleon-dock');
        if (oldDock) oldDock.remove();

        // A. CREATE FLOATING MAGNETIC ORB (#sparsh-realm-orb)
        let orb = document.getElementById('sparsh-realm-orb');
        if (!orb) {
            orb = document.createElement('div');
            orb.id = 'sparsh-realm-orb';
            orb.setAttribute('role', 'button');
            orb.setAttribute('aria-label', 'Warp Multiverse Realm');
            orb.setAttribute('tabindex', '0');
            document.body.appendChild(orb);
        }

        orb.className = `orb-skin-${skin}`;
        const count = activeItems.length;

        orb.innerHTML = `
            <svg class="orb-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 2" />
                <ellipse cx="12" cy="12" rx="9" ry="4" stroke="currentColor" stroke-width="1.5" />
                <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            </svg>
            <span class="orb-badge">${count}</span>
            <div class="orb-tooltip">Multiverse Switcher · Drag to snap</div>
        `;

        // B. RESTORE SAVED POSITION OR DEFAULT TO RIGHT WALL
        const STORAGE_KEY = 'sparsh_realm_orb_pos';
        let savedPos = null;
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) savedPos = JSON.parse(raw);
        } catch (_) {}

        const defaultTop = 160;
        const defaultLeft = Math.max(10, (window.innerWidth - 60));

        if (savedPos && typeof savedPos.left === 'number' && typeof savedPos.top === 'number') {
            const clampX = Math.min(window.innerWidth - 60, Math.max(10, savedPos.left));
            const clampY = Math.min(window.innerHeight - 60, Math.max(10, savedPos.top));
            orb.style.left = `${clampX}px`;
            orb.style.top = `${clampY}px`;
        } else {
            orb.style.left = `${defaultLeft}px`;
            orb.style.top = `${defaultTop}px`;
        }

        // C. CREATE BACKDROP AND MODAL
        let backdrop = document.getElementById('chm-backdrop');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'chm-backdrop';
            document.body.appendChild(backdrop);
        }

        let modal = document.getElementById('chm-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'chm-modal';
            modal.setAttribute('role', 'dialog');
            modal.setAttribute('aria-modal', 'true');
            modal.setAttribute('aria-labelledby', 'chm-modal-title');
            document.body.appendChild(modal);
        }

        modal.className = `chm-modal chm-skin-${skin}`;

        // D. GENERATE SINGLE-ROW ITEMS LIST
        const itemsHtml = activeItems.map((it, idx) => {
            const isCurrent = filename === it.file.split('/').pop().toLowerCase();
            const num = String(idx + 1).padStart(2, '0');
            const icon = it.icon || '⬡';
            const tag = it.tag || it.file;

            return `
                <a href="${resolveRealmHref(it.file)}" class="chm-item ${isCurrent ? 'active' : ''}" data-realm-id="${it.id}" role="menuitem">
                    <div class="chm-item-left">
                        <span class="chm-item-idx">[${num}]</span>
                        <span class="chm-item-icon">${icon}</span>
                        <span class="chm-item-name">${it.name}</span>
                        ${isCurrent ? '<span class="chm-item-current">(Current)</span>' : ''}
                    </div>
                    <span class="chm-item-right">${tag}</span>
                </a>
            `;
        }).join('');

        function buildPreviewData(item) {
            if (item && THEME_PREVIEWS[item.id]) return THEME_PREVIEWS[item.id];
            const href = item ? resolveRealmHref(item.file) : 'index.html';
            const safeName = (item && item.name) ? item.name.replace(/</g, '&lt;') : 'Custom Realm';
            const safeFile = (item && item.file) ? item.file.replace(/</g, '&lt;') : '';
            return {
                title: item ? item.name : 'Multiverse Realm',
                category: 'CUSTOM REALM // LIVE PREVIEW',
                vibe: `Live preview of ${safeFile || 'this realm'}. Click below to warp into this dimension.`,
                accent: '#38bdf8',
                btnBg: '#0284c7',
                btnText: '#fff',
                mockup: `<div style="position:relative; width:100%; height:130px; overflow:hidden; border-radius:4px; background:#090d16; border:1px solid rgba(56,189,248,0.25);">
                    <iframe src="${href}" title="${safeName}" loading="lazy" tabindex="-1" style="width:1280px; height:800px; border:0; transform:scale(0.24); transform-origin:top left; pointer-events:none; background:#000;"></iframe>
                </div>`
            };
        }

        // Initial preview target: current realm or first item
        const currentItem = activeItems.find(it => filename === it.file.split('/').pop().toLowerCase()) || activeItems[0];
        const initialPreview = buildPreviewData(currentItem);

        modal.innerHTML = `
            <div class="chm-header">
                <div class="chm-header-left">
                    <span style="font-size:14px;">🌐</span>
                    <span id="chm-modal-title" class="chm-header-title">Multiverse Realm Selector</span>
                    <span class="chm-header-count">${count} Active Realms</span>
                </div>
                <div class="chm-header-right">
                    <span class="chm-header-hint">ESC TO CLOSE</span>
                    <button class="chm-close-btn" id="chm-modal-close-btn" aria-label="Close dialog">✕</button>
                </div>
            </div>
            <div class="chm-split-body">
                <div class="chm-grid-col" id="chm-items-list" role="menu">
                    ${itemsHtml}
                </div>
                <div class="chm-preview-col" id="chm-preview-col">
                    <div>
                        <div class="chm-preview-header">
                            <div class="chm-preview-cat" id="chm-pv-cat">${initialPreview.category}</div>
                            <h3 class="chm-preview-title" id="chm-pv-title">${initialPreview.title}</h3>
                        </div>
                        <div class="chm-preview-mockup-wrap" id="chm-pv-mockup">
                            ${initialPreview.mockup}
                        </div>
                        <div class="chm-preview-vibe" id="chm-pv-vibe">${initialPreview.vibe}</div>
                    </div>
                    <a href="${resolveRealmHref(currentItem.file)}" class="chm-warp-btn" id="chm-warp-btn" style="background:${initialPreview.btnBg}; color:${initialPreview.btnText};">
                        <span>WARP TO THIS REALM →</span>
                    </a>
                </div>
            </div>
        `;

        // E. MODAL OPEN / CLOSE HANDLERS
        function openModal() {
            backdrop.classList.add('active');
            modal.classList.add('active');
            orb.style.opacity = '0.3';
            orb.style.pointerEvents = 'none';

            // Auto-focus current item in the list
            const activeElem = modal.querySelector('.chm-item.active') || modal.querySelector('.chm-item');
            if (activeElem) {
                activeElem.focus();
                updatePreviewStage(activeElem.getAttribute('data-realm-id'));
            }
        }
        window.openRealmSwitcher = openModal;

        function closeModal() {
            backdrop.classList.remove('active');
            modal.classList.remove('active');
            orb.style.opacity = '1';
            orb.style.pointerEvents = 'auto';
        }

        const closeBtn = document.getElementById('chm-modal-close-btn');
        if (closeBtn) closeBtn.addEventListener('click', closeModal);
        backdrop.addEventListener('click', closeModal);

        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal.classList.contains('active')) {
                closeModal();
            }
        });

        // F. LIVE PREVIEW UPDATE LOGIC
        function updatePreviewStage(realmId) {
            const targetItem = activeItems.find(it => it.id === realmId);
            if (!targetItem) return;
            const data = buildPreviewData(targetItem);
            const targetHref = resolveRealmHref(targetItem.file);

            const catEl = document.getElementById('chm-pv-cat');
            const titleEl = document.getElementById('chm-pv-title');
            const mockupEl = document.getElementById('chm-pv-mockup');
            const vibeEl = document.getElementById('chm-pv-vibe');
            const warpBtn = document.getElementById('chm-warp-btn');

            if (catEl) catEl.textContent = data.category;
            if (titleEl) titleEl.textContent = data.title;
            if (mockupEl) mockupEl.innerHTML = data.mockup;
            if (vibeEl) vibeEl.textContent = data.vibe;
            if (warpBtn) {
                warpBtn.href = targetHref;
                warpBtn.style.background = data.btnBg;
                warpBtn.style.color = data.btnText;
            }

            modal.querySelectorAll('.chm-item').forEach(el => {
                if (el.getAttribute('data-realm-id') === realmId) {
                    el.classList.add('highlighted');
                } else {
                    el.classList.remove('highlighted');
                }
            });
        }

        const itemLinks = modal.querySelectorAll('.chm-item');
        itemLinks.forEach(link => {
            link.addEventListener('mouseenter', () => {
                const realmId = link.getAttribute('data-realm-id');
                updatePreviewStage(realmId);
            });
            link.addEventListener('focus', () => {
                const realmId = link.getAttribute('data-realm-id');
                updatePreviewStage(realmId);
            });
        });

        // G. MAGNETIC DRAGGING & WALL-SNAP PHYSICS
        let isDragging = false;
        let hasMoved = false;
        let startPointerX = 0;
        let startPointerY = 0;
        let currentLeft = 0;
        let currentTop = 0;
        let activePointerId = null;

        function onPointerMove(e) {
            if (!isDragging || e.pointerId !== activePointerId) return;

            const dx = e.clientX - startPointerX;
            const dy = e.clientY - startPointerY;
            if (Math.hypot(dx, dy) > 6) {
                hasMoved = true;
            }

            const orbW = orb.offsetWidth || 48;
            const orbH = orb.offsetHeight || 48;
            const minX = 8;
            const maxX = window.innerWidth - orbW - 8;
            const minY = 8;
            const maxY = window.innerHeight - orbH - 8;

            const newX = Math.min(maxX, Math.max(minX, currentLeft + dx));
            const newY = Math.min(maxY, Math.max(minY, currentTop + dy));

            orb.style.transition = 'none';
            orb.style.left = `${newX}px`;
            orb.style.top = `${newY}px`;
            orb.style.right = 'auto';
            orb.style.bottom = 'auto';
        }

        function onPointerUp(e) {
            if (!isDragging || e.pointerId !== activePointerId) return;
            isDragging = false;

            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', onPointerUp);

            try {
                if (orb.hasPointerCapture && orb.hasPointerCapture(activePointerId)) {
                    orb.releasePointerCapture(activePointerId);
                }
            } catch (_) {}
            activePointerId = null;

            if (!hasMoved) {
                // User clicked/tapped the orb: Open Modal!
                openModal();
                return;
            }

            // Magnetic Wall-Snap Physics (snap to left or right wall)
            const orbW = orb.offsetWidth || 48;
            const rect = orb.getBoundingClientRect();
            const centerX = rect.left + orbW / 2;
            const snapLeft = centerX < window.innerWidth / 2;
            const targetX = snapLeft ? 12 : (window.innerWidth - orbW - 12);

            orb.style.transition = 'left 0.38s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.2s ease';
            orb.style.left = `${targetX}px`;

            // Save position to localStorage
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify({ left: targetX, top: rect.top }));
            } catch (_) {}
        }

        orb.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            e.preventDefault();

            isDragging = true;
            hasMoved = false;
            activePointerId = e.pointerId;

            try {
                if (orb.setPointerCapture) orb.setPointerCapture(activePointerId);
            } catch (_) {}

            startPointerX = e.clientX;
            startPointerY = e.clientY;

            const rect = orb.getBoundingClientRect();
            currentLeft = rect.left;
            currentTop = rect.top;

            window.addEventListener('pointermove', onPointerMove, { passive: false });
            window.addEventListener('pointerup', onPointerUp);
            window.addEventListener('pointercancel', onPointerUp);
        });

        // Also allow keyboard Enter or Space on Orb to open
        orb.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal();
            }
        });
    }

    // 5. Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', async () => {
            const config = await loadSwitcherConfig();
            mountMagneticRealmSwitcher(config);
        });
    } else {
        loadSwitcherConfig().then(mountMagneticRealmSwitcher);
    }
})();
