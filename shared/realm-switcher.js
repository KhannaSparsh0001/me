/**
 * SPARSH MULTIVERSE // UNIVERSAL REALM SWITCHER COMPONENT
 * Self-contained, zero-dependency realm navigator that mounts an adaptive
 * switcher dock across all multiverse themes.
 *
 * PRESERVATION GUARANTEE:
 * Automatically skips mounting on index.html (Win95 Desktop & Start Menu)
 * and resume.html (Executive action bar & native select), preserving their custom controls.
 */

(function () {
    // 1. Native Preservation Check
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

    async function loadSwitcherConfig() {
        try {
            const res = await fetch('data/profile.json', { cache: 'no-cache' });
            if (res.ok) {
                const data = await res.json();
                if (data.realmSwitcher) return data.realmSwitcher;
            }
        } catch (e) {
            // Fallback for file:// protocol
            if (window.__SPARSH_PROFILE__ && window.__SPARSH_PROFILE__.realmSwitcher) {
                return window.__SPARSH_PROFILE__.realmSwitcher;
            }
        }
        return { enabled: true, items: DEFAULT_REALMS };
    }

    function injectStyles() {
        if (document.getElementById('sparsh-realm-switcher-styles')) return;

        const css = `
            .sparsh-realm-dock {
                position: fixed;
                top: 14px;
                right: 18px;
                z-index: 99999;
                display: inline-flex;
                align-items: center;
                gap: 8px;
                background: rgba(15, 23, 42, 0.85);
                backdrop-filter: blur(12px);
                -webkit-backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 255, 255, 0.18);
                border-radius: 9999px;
                padding: 4px 12px 4px 10px;
                box-shadow: 0 4px 16px rgba(0, 0, 0, 0.35), 0 1px 3px rgba(0, 0, 0, 0.2);
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                font-size: 12px;
                color: #f8fafc;
                user-select: none;
                transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
            }
            .sparsh-realm-dock:hover {
                background: rgba(15, 23, 42, 0.95);
                border-color: rgba(255, 255, 255, 0.35);
                box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
                transform: translateY(-1px);
            }
            .sparsh-realm-icon {
                font-size: 14px;
                display: flex;
                align-items: center;
                justify-content: center;
                opacity: 0.9;
            }
            .sparsh-realm-select {
                background: transparent;
                border: none;
                outline: none;
                color: #f8fafc;
                font-family: inherit;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                padding-right: 4px;
                -webkit-appearance: none;
                -moz-appearance: none;
                appearance: none;
            }
            .sparsh-realm-select option {
                background: #0f172a;
                color: #f8fafc;
                font-weight: normal;
                padding: 6px 10px;
            }
            .sparsh-realm-select option:disabled {
                color: #64748b;
                font-style: italic;
            }
            .sparsh-realm-arrow {
                font-size: 10px;
                opacity: 0.7;
                pointer-events: none;
                margin-left: -2px;
            }
        `;

        const style = document.createElement('style');
        style.id = 'sparsh-realm-switcher-styles';
        style.textContent = css;
        document.head.appendChild(style);
    }

    function renderDock(config) {
        if (!config || config.enabled === false) return;

        const items = config.items || DEFAULT_REALMS;
        const activeItems = items.filter(it => it.enabled !== false);
        if (!activeItems.length) return;

        injectStyles();

        // Check if an inline anchor exists or create a floating dock
        let container = document.getElementById('sparsh-realm-switcher');
        if (!container) {
            container = document.createElement('div');
            container.id = 'sparsh-realm-dock';
            container.className = 'sparsh-realm-dock';
            document.body.appendChild(container);
        }

        const optionsHtml = items.map(it => {
            const isCurrent = filename === it.file.toLowerCase();
            if (it.enabled !== false) {
                return `<option value="${it.file}" ${isCurrent ? 'selected' : ''}>${it.name}${isCurrent ? ' (Current)' : ''}</option>`;
            } else {
                return `<!-- <option value="${it.file}" disabled>(Disabled in Studio) ${it.name}</option> -->`;
            }
        }).join('\n                ');

        container.innerHTML = `
            <span class="sparsh-realm-icon">🌐</span>
            <select class="sparsh-realm-select" aria-label="Switch Portfolio Realm" onchange="if(this.value && this.value !== '${filename}') window.location.href=this.value;">
                <option value="" disabled hidden>Switch Realm</option>
                ${optionsHtml}
            </select>
            <span class="sparsh-realm-arrow">▾</span>
        `;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => loadSwitcherConfig().then(renderDock));
    } else {
        loadSwitcherConfig().then(renderDock);
    }
})();
