/**
 * SPARSH MULTIVERSE // CHAMELEON REALM SWITCHER HUD (OPTION 3)
 * Adaptive, theme-aware dimension navigator that auto-skins itself to match
 * the visual dialect of whichever multiverse theme is active.
 *
 * PRESERVATION GUARANTEE:
 * Explicitly skips mounting on index.html (Win95 Desktop & Start Menu)
 * and resume.html (Executive action bar & native controls).
 */

(function () {
    // 1. Strict Native Preservation Check
    const pathname = window.location.pathname.toLowerCase();
    const filename = pathname.split('/').pop() || 'index.html';

    if (filename === 'index.html' || filename === '' || filename === 'resume.html' || window.SPARSH_DISABLE_REALM_SWITCHER) {
        return;
    }

    const DEFAULT_REALMS = [
        { id: 'win95', name: '⊞ Win95 OS', file: 'index.html', enabled: true },
        { id: 'fintech', name: '▲ HFT Fintech', file: 'modern-fintech.html', enabled: true },
        { id: 'space', name: '✦ Space HUD', file: 'space-theme.html', enabled: true },
        { id: 'terminal', name: '$ Linux Shell', file: 'terminal.html', enabled: true },
        { id: 'newspaper', name: '📰 The Daily Khanna', file: 'newspaper.html', enabled: true },
        { id: 'resume', name: '≡ Normal Resume', file: 'resume.html', enabled: true },
        { id: 'arcade', name: '🕹 Synthwave Arcade', file: 'arcade.html', enabled: true },
        { id: 'hn', name: 'Y Ask HN', file: 'hacker-news.html', enabled: true },
        { id: 'studio', name: '⬡ Isometric Studio', file: 'isometric-studio.html', enabled: true },
        { id: 'codex', name: '⚔ 16-Bit Obsidian RPG', file: 'obsidian-codex.html', enabled: true },
        { id: 'false_test', name: '🧪 False Test Realm', file: 'false-theme.html', enabled: true },
        { id: 'jyotish', name: '♈ Jyotish / Astrology', file: 'jyotish-ephemeris.html', enabled: false }
    ];

    // 2. Identify Theme Skin
    function detectThemeSkin(fn) {
        if (fn.includes('fintech')) return 'fintech';
        if (fn.includes('space') || fn.includes('interstellar') || fn.includes('hud') || fn.includes('flight-deck')) return 'space';
        if (fn.includes('terminal')) return 'terminal';
        if (fn.includes('newspaper')) return 'newspaper';
        if (fn.includes('arcade')) return 'arcade';
        if (fn.includes('hacker-news')) return 'hn';
        if (fn.includes('obsidian-codex') || fn.includes('codex')) return 'codex';
        if (fn.includes('isometric-studio')) return 'isometric';
        if (fn.includes('blueprint') || fn.includes('pcb')) return 'blueprint';
        if (fn.includes('shokkenki')) return 'shokkenki';
        return 'glass';
    }

    const skin = detectThemeSkin(filename);

    // Theme metadata for Chameleon Trigger
    const THEME_SPECS = {
        fintech: {
            label: '▲ EXCHANGE: MULTIVERSE',
            font: 'ui-monospace, "JetBrains Mono", monospace',
            badgeBg: '#f59e0b',
            accent: '#f59e0b',
            bg: '#0a0d14',
            border: '#d97706',
            textColor: '#f8fafc'
        },
        space: {
            label: '✦ SECTOR WARP',
            font: '"Rajdhani", "Orbitron", -apple-system, sans-serif',
            badgeBg: '#00f0ff',
            accent: '#00f0ff',
            bg: 'rgba(5, 16, 32, 0.92)',
            border: '#00f0ff',
            textColor: '#e0f2fe'
        },
        terminal: {
            label: 'sparsh@multiverse:~$ switch --theme',
            font: '"Courier New", Courier, monospace',
            badgeBg: '#22c55e',
            accent: '#22c55e',
            bg: '#000000',
            border: '#15803d',
            textColor: '#4ade80'
        },
        newspaper: {
            label: '📰 EDITIONS: THE DAILY KHANNA',
            font: '"Playfair Display", Georgia, "Times New Roman", serif',
            badgeBg: '#292524',
            accent: '#78350f',
            bg: '#fcf8f2',
            border: '#44403c',
            textColor: '#1c1917'
        },
        arcade: {
            label: '🕹 [INSERT COIN · SELECT WORLD]',
            font: '"Press Start 2P", monospace, system-ui',
            badgeBg: '#ff007f',
            accent: '#00ffff',
            bg: '#11052c',
            border: '#ff007f',
            textColor: '#ffffff'
        },
        hn: {
            label: 'Y realms',
            font: 'Verdana, Geneva, sans-serif',
            badgeBg: '#ff6600',
            accent: '#ff6600',
            bg: '#f6f6ef',
            border: '#ff6600',
            textColor: '#222222'
        },
        codex: {
            label: '⚔ WARP REALM · FAST TRAVEL',
            font: '"Cinzel", Georgia, serif',
            badgeBg: '#d4af37',
            accent: '#d4af37',
            bg: '#141218',
            border: '#854d0e',
            textColor: '#fef08a'
        },
        isometric: {
            label: '⬡ VIEWPORT: MULTIVERSE',
            font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            badgeBg: '#6366f1',
            accent: '#818cf8',
            bg: '#18181b',
            border: '#3f3f46',
            textColor: '#f4f4f5'
        },
        blueprint: {
            label: '⚡ BUS-ROUTE: IC-MULTIVERSE',
            font: 'ui-monospace, monospace',
            badgeBg: '#38bdf8',
            accent: '#38bdf8',
            bg: '#031738',
            border: '#0284c7',
            textColor: '#bae6fd'
        },
        shokkenki: {
            label: '🎫 食券 · REALM SELECT',
            font: 'sans-serif',
            badgeBg: '#dc2626',
            accent: '#ef4444',
            bg: '#fbf7ee',
            border: '#b91c1c',
            textColor: '#1f2937'
        },
        glass: {
            label: '🌐 Multiverse Portal',
            font: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
            badgeBg: '#38bdf8',
            accent: '#38bdf8',
            bg: 'rgba(15, 23, 42, 0.90)',
            border: 'rgba(255, 255, 255, 0.22)',
            textColor: '#f8fafc'
        }
    };

    const spec = THEME_SPECS[skin] || THEME_SPECS.glass;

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
        if (document.getElementById('sparsh-chameleon-styles')) return;

        const css = `
            /* ── CHAMELEON REALM SWITCHER HUD (CONTAINER) ── */
            #sparsh-chameleon-dock {
                position: fixed;
                top: 14px;
                right: 18px;
                z-index: 999999;
                font-family: ${spec.font};
                user-select: none;
                -webkit-font-smoothing: antialiased;
            }

            /* ── CHAMELEON TRIGGER BUTTON ── */
            .chameleon-btn {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                background: ${spec.bg};
                color: ${spec.textColor};
                border: 1px solid ${spec.border};
                border-radius: ${skin === 'newspaper' ? '2px' : skin === 'terminal' ? '0px' : skin === 'arcade' ? '4px' : '9999px'};
                padding: ${skin === 'arcade' ? '6px 12px' : skin === 'newspaper' ? '5px 12px' : '5px 14px'};
                font-size: ${skin === 'arcade' ? '10px' : '12px'};
                font-weight: 600;
                letter-spacing: ${skin === 'terminal' || skin === 'fintech' ? '0.5px' : '0.2px'};
                cursor: pointer;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                outline: none;
            }

            .chameleon-btn:hover {
                transform: translateY(-1px);
                box-shadow: 0 6px 24px rgba(0, 0, 0, 0.45), 0 0 12px ${spec.accent}44;
                border-color: ${spec.accent};
            }

            .chameleon-btn:active {
                transform: translateY(0);
            }

            .chameleon-badge {
                display: inline-block;
                background: ${spec.accent};
                color: ${skin === 'newspaper' || skin === 'hn' || skin === 'shokkenki' ? '#ffffff' : '#000000'};
                font-size: 10px;
                font-weight: 800;
                padding: 1px 6px;
                border-radius: 9999px;
            }

            .chameleon-arrow {
                font-size: 10px;
                opacity: 0.8;
                transition: transform 0.2s ease;
            }

            .chameleon-btn[aria-expanded="true"] .chameleon-arrow {
                transform: rotate(180deg);
            }

            /* ── CUSTOM DROPDOWN FLYOUT (NO NATIVE SELECT) ── */
            .chameleon-menu {
                position: absolute;
                top: calc(100% + 8px);
                right: 0;
                width: 270px;
                max-height: 420px;
                overflow-y: auto;
                background: ${skin === 'newspaper' ? '#fcf8f2' : skin === 'hn' ? '#ffffff' : '#0b1120'};
                color: ${skin === 'newspaper' || skin === 'hn' ? '#1c1917' : '#f8fafc'};
                border: 1px solid ${spec.border};
                border-radius: ${skin === 'newspaper' ? '3px' : skin === 'terminal' ? '0px' : '12px'};
                box-shadow: 0 12px 36px rgba(0, 0, 0, 0.5), 0 0 16px ${spec.accent}33;
                padding: 6px;
                display: none;
                flex-direction: column;
                gap: 3px;
                backdrop-filter: blur(16px);
                -webkit-backdrop-filter: blur(16px);
                z-index: 1000000;
            }

            .chameleon-menu.open {
                display: flex;
                animation: chameleonFadeIn 0.16s ease-out;
            }

            @keyframes chameleonFadeIn {
                from { opacity: 0; transform: translateY(-6px); }
                to { opacity: 1; transform: translateY(0); }
            }

            .chameleon-menu::-webkit-scrollbar {
                width: 5px;
            }
            .chameleon-menu::-webkit-scrollbar-track {
                background: transparent;
            }
            .chameleon-menu::-webkit-scrollbar-thumb {
                background: ${spec.accent}66;
                border-radius: 4px;
            }

            .chameleon-menu-header {
                font-size: 10.5px;
                font-weight: 700;
                text-transform: uppercase;
                letter-spacing: 0.6px;
                padding: 6px 10px 4px 10px;
                opacity: 0.6;
                border-bottom: 1px solid ${skin === 'newspaper' ? '#e7e5e4' : 'rgba(255, 255, 255, 0.1)'};
                margin-bottom: 4px;
                display: flex;
                justify-content: space-between;
                align-items: center;
            }

            .chameleon-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 8px 10px;
                border-radius: ${skin === 'newspaper' ? '2px' : skin === 'terminal' ? '0px' : '8px'};
                font-size: 12px;
                font-weight: 500;
                color: inherit;
                text-decoration: none;
                cursor: pointer;
                transition: all 0.12s ease;
                border: 1px solid transparent;
            }

            .chameleon-item:hover, .chameleon-item:focus {
                background: ${skin === 'newspaper' ? '#f5ece1' : skin === 'hn' ? '#fff2e6' : 'rgba(255, 255, 255, 0.08)'};
                border-color: ${spec.accent}88;
                color: ${spec.accent};
                transform: translateX(-2px);
                outline: none;
            }

            .chameleon-item.active {
                background: ${skin === 'newspaper' ? '#ede4d8' : skin === 'hn' ? '#ffe6cc' : 'rgba(255, 255, 255, 0.14)'};
                border-color: ${spec.accent};
                font-weight: 700;
                color: ${spec.accent};
            }

            .chameleon-item-name {
                display: flex;
                align-items: center;
                gap: 8px;
            }

            .chameleon-item-file {
                font-size: 10.5px;
                opacity: 0.55;
                font-family: ui-monospace, monospace;
            }

            .chameleon-item.active .chameleon-item-file {
                opacity: 0.85;
            }
        `;

        const style = document.createElement('style');
        style.id = 'sparsh-chameleon-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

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

        const activeCount = activeItems.length;

        // Custom Trigger Button (Theme Skinned)
        const btnHtml = `
            <button class="chameleon-btn" id="chameleon-toggle" aria-haspopup="true" aria-expanded="false" title="Switch Multiverse Realm (${activeCount} Active)">
                <span>${spec.label}</span>
                <span class="chameleon-badge">${activeCount}</span>
                <span class="chameleon-arrow">▾</span>
            </button>
        `;

        // Custom Dropdown Flyout
        const menuItemsHtml = activeItems.map(it => {
            const isCurrent = filename === it.file.toLowerCase();
            return `
                <a href="${it.file}" class="chameleon-item ${isCurrent ? 'active' : ''}" role="menuitem">
                    <span class="chameleon-item-name">
                        <span>${it.name}</span>
                        ${isCurrent ? '<span style="font-size:10px; opacity:0.8;">(Current)</span>' : ''}
                    </span>
                    <span class="chameleon-item-file">${it.file}</span>
                </a>
            `;
        }).join('');

        const menuHtml = `
            <div class="chameleon-menu" id="chameleon-dropdown" role="menu">
                <div class="chameleon-menu-header">
                    <span>Multiverse Dimensions</span>
                    <span style="opacity:0.7;">ESC to close</span>
                </div>
                ${menuItemsHtml}
            </div>
        `;

        dock.innerHTML = btnHtml + menuHtml;

        // Interactive Event Wiring
        const toggleBtn = dock.querySelector('#chameleon-toggle');
        const dropdown = dock.querySelector('#chameleon-dropdown');

        function openMenu() {
            dropdown.classList.add('open');
            toggleBtn.setAttribute('aria-expanded', 'true');
        }

        function closeMenu() {
            dropdown.classList.remove('open');
            toggleBtn.setAttribute('aria-expanded', 'false');
        }

        toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (dropdown.classList.contains('open')) closeMenu();
            else openMenu();
        });

        // Click outside closes menu
        document.addEventListener('click', (e) => {
            if (!dock.contains(e.target)) {
                closeMenu();
            }
        });

        // ESC key closes menu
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
