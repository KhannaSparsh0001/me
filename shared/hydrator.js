/**
 * SPARSH PORTFOLIO // SHARED PROFILE HYDRATOR
 * Automatically populates profile data across themes based on single source of truth data/profile.json.
 * Respects activeThemes allowlist configured in SPARSH Studio.
 */

(function () {
    function escapeHtml(str) {
        return String(str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }

    function renderRichMarkdown(text, inlineOnly = false) {
        if (!text) return '';
        const renderInline = (raw) => {
            const codeTokens = [];
            let safe = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
                const idx = codeTokens.length;
                codeTokens.push(`<code style="background:rgba(148,163,184,0.16); padding:1px 4px; border-radius:4px; font-family:monospace; font-size:0.92em;">${code}</code>`);
                return `\u0000CODE${idx}\u0000`;
            });
            safe = safe.replace(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#58a6ff; text-decoration:underline;">$1</a>');
            safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
            safe = safe.replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/gi, '<u>$1</u>');
            safe = safe.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
            safe = safe.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)]);
            return safe;
        };

        if (inlineOnly) return renderInline(text);

        const lines = String(text).replace(/\r\n/g, '\n').split('\n');
        const blocks = [];
        let i = 0;

        while (i < lines.length) {
            const line = lines[i];
            if (!line.trim()) {
                i++;
                continue;
            }
            if (/^\s*[-*]\s+/.test(line)) {
                const items = [];
                while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
                    items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
                    i++;
                }
                blocks.push(`<ul style="margin:4px 0 6px 18px; padding:0;">${items.join('')}</ul>`);
                continue;
            }
            if (/^\s*\d+\.\s+/.test(line)) {
                const items = [];
                while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                    items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
                    i++;
                }
                blocks.push(`<ol style="margin:4px 0 6px 18px; padding:0;">${items.join('')}</ol>`);
                continue;
            }
            const paraLines = [];
            while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
                paraLines.push(renderInline(lines[i]));
                i++;
            }
            blocks.push(`<p style="margin:0 0 6px 0;">${paraLines.join('<br>')}</p>`);
        }

        return blocks.join('');
    }

    function getProjectLinks(proj) {
        const out = [];
        const seen = new Set();
        const pushLink = (label, url) => {
            if (!url || !/^https?:\/\//i.test(url.trim())) return;
            const cleanUrl = url.trim();
            if (seen.has(cleanUrl)) return;
            seen.add(cleanUrl);
            out.push({ label: label || 'Link', url: cleanUrl });
        };
        if (proj.github) pushLink('GitHub', proj.github);
        if (proj.demo) pushLink('Live Demo', proj.demo);
        if (Array.isArray(proj.links)) {
            proj.links.forEach(l => {
                if (l && l.url) pushLink(l.label || 'Link', l.url);
            });
        }
        return out;
    }

    const THEME_IMAGE_SKINS = {
        terminal: {
            id: 'terminal',
            titlePrefix: 'IMAGE_VIEWER //',
            inlineBadge: '[IMG]',
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            backdrop: 'rgba(2, 8, 4, 0.90)',
            surface: '#07110a',
            headerBg: '#0b1f12',
            headerColor: '#4ade80',
            border: '1px solid #22c55e',
            accent: '#4ade80',
            text: '#dcfce7',
            muted: '#86efac',
            matBg: '#020603',
            radius: '2px',
            closeLabel: '[ESC] CLOSE',
            inlineBorder: '1px solid rgba(34, 197, 94, 0.55)',
            inlineBg: 'rgba(4, 14, 8, 0.85)'
        },
        codex: {
            id: 'codex',
            titlePrefix: 'CODEX ASSET //',
            inlineBadge: 'ASSET',
            fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
            backdrop: 'rgba(9, 9, 11, 0.90)',
            surface: '#111116',
            headerBg: '#1b1b24',
            headerColor: '#c4b5fd',
            border: '1px solid rgba(167, 139, 250, 0.45)',
            accent: '#a78bfa',
            text: '#f4f4f5',
            muted: '#a1a1aa',
            matBg: '#09090d',
            radius: '6px',
            closeLabel: '✕',
            inlineBorder: '1px solid rgba(167, 139, 250, 0.4)',
            inlineBg: 'rgba(17, 17, 22, 0.85)'
        },
        fintech: {
            id: 'fintech',
            titlePrefix: 'EXHIBIT //',
            inlineBadge: 'EXHIBIT',
            fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            backdrop: 'rgba(6, 10, 18, 0.88)',
            surface: '#0f172a',
            headerBg: '#1e293b',
            headerColor: '#34d399',
            border: '1px solid #334155',
            accent: '#10b981',
            text: '#f1f5f9',
            muted: '#94a3b8',
            matBg: '#020617',
            radius: '4px',
            closeLabel: 'CLOSE ✕',
            inlineBorder: '1px solid rgba(51, 65, 85, 0.9)',
            inlineBg: 'rgba(15, 23, 42, 0.82)'
        },
        space: {
            id: 'space',
            titlePrefix: 'VISUAL TELEMETRY //',
            inlineBadge: 'FEED',
            fontFamily: "'Space Grotesk', 'JetBrains Mono', system-ui, sans-serif",
            backdrop: 'rgba(3, 7, 18, 0.90)',
            surface: '#081022',
            headerBg: '#0c1a36',
            headerColor: '#38bdf8',
            border: '1px solid rgba(56, 189, 248, 0.5)',
            accent: '#38bdf8',
            text: '#e0f2fe',
            muted: '#7dd3fc',
            matBg: '#020612',
            radius: '4px',
            closeLabel: 'ABORT ✕',
            inlineBorder: '1px solid rgba(56, 189, 248, 0.42)',
            inlineBg: 'rgba(6, 14, 30, 0.80)'
        },
        neural: {
            id: 'neural',
            titlePrefix: 'SYNAPSE CAPTURE //',
            inlineBadge: 'NODE',
            fontFamily: "'Inter', 'Space Grotesk', system-ui, sans-serif",
            backdrop: 'rgba(5, 8, 20, 0.88)',
            surface: '#0d1326',
            headerBg: '#161f3d',
            headerColor: '#818cf8',
            border: '1px solid rgba(129, 140, 248, 0.45)',
            accent: '#818cf8',
            text: '#e0e7ff',
            muted: '#a5b4fc',
            matBg: '#040712',
            radius: '10px',
            closeLabel: '✕',
            inlineBorder: '1px solid rgba(129, 140, 248, 0.4)',
            inlineBg: 'rgba(13, 19, 38, 0.78)'
        },
        newspaper: {
            id: 'newspaper',
            titlePrefix: 'PLATE //',
            inlineBadge: 'FIG.',
            fontFamily: "'Georgia', 'Times New Roman', serif",
            backdrop: 'rgba(24, 20, 16, 0.86)',
            surface: '#f5efe2',
            headerBg: '#e8dec8',
            headerColor: '#1c1917',
            border: '2px double #44403c',
            accent: '#78350f',
            text: '#1c1917',
            muted: '#57534e',
            matBg: '#ebe3d3',
            radius: '0px',
            closeLabel: '[ CLOSE PLATE ]',
            inlineBorder: '1px solid #78716c',
            inlineBg: '#f5efe2'
        },
        resume: {
            id: 'resume',
            titlePrefix: 'DOCUMENT PLATE //',
            inlineBadge: 'FIG.',
            fontFamily: "'Georgia', 'Times New Roman', serif",
            backdrop: 'rgba(15, 23, 42, 0.82)',
            surface: '#ffffff',
            headerBg: '#f1f5f9',
            headerColor: '#0f172a',
            border: '1px solid #cbd5e1',
            accent: '#1d4ed8',
            text: '#0f172a',
            muted: '#475569',
            matBg: '#f8fafc',
            radius: '4px',
            closeLabel: 'Close ✕',
            inlineBorder: '1px solid #cbd5e1',
            inlineBg: '#ffffff'
        },
        arcade: {
            id: 'arcade',
            titlePrefix: 'SCREENSHOT //',
            inlineBadge: 'CART',
            fontFamily: "'Press Start 2P', 'Courier New', monospace",
            backdrop: 'rgba(8, 4, 18, 0.92)',
            surface: '#140b29',
            headerBg: '#2b1252',
            headerColor: '#facc15',
            border: '3px solid #facc15',
            accent: '#f472b6',
            text: '#fef08a',
            muted: '#e879f9',
            matBg: '#090414',
            radius: '0px',
            closeLabel: '[X]',
            inlineBorder: '2px solid #facc15',
            inlineBg: 'rgba(20, 11, 41, 0.88)'
        },
        hn: {
            id: 'hn',
            titlePrefix: '[image]',
            inlineBadge: '[img]',
            fontFamily: "Verdana, Geneva, sans-serif",
            backdrop: 'rgba(20, 20, 18, 0.84)',
            surface: '#f6f6ef',
            headerBg: '#ff6600',
            headerColor: '#000000',
            border: '1px solid #ff6600',
            accent: '#ff6600',
            text: '#111111',
            muted: '#555555',
            matBg: '#ffffff',
            radius: '0px',
            closeLabel: '[x]',
            inlineBorder: '1px solid #d4d4c8',
            inlineBg: '#f6f6ef'
        },
        studio: {
            id: 'studio',
            titlePrefix: 'Inspector //',
            inlineBadge: 'PREVIEW',
            fontFamily: "'Inter', system-ui, sans-serif",
            backdrop: 'rgba(15, 23, 42, 0.82)',
            surface: '#18181b',
            headerBg: '#27272a',
            headerColor: '#fafafa',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            accent: '#60a5fa',
            text: '#f4f4f5',
            muted: '#a1a1aa',
            matBg: '#09090b',
            radius: '10px',
            closeLabel: '✕',
            inlineBorder: '1px solid rgba(255, 255, 255, 0.2)',
            inlineBg: 'rgba(24, 24, 27, 0.78)'
        },
        jyotish: {
            id: 'jyotish',
            titlePrefix: 'FOLIO //',
            inlineBadge: 'FOLIO',
            fontFamily: "'Georgia', serif",
            backdrop: 'rgba(18, 10, 6, 0.90)',
            surface: '#1f1209',
            headerBg: '#361e0d',
            headerColor: '#fbbf24',
            border: '2px double #d97706',
            accent: '#f59e0b',
            text: '#fef3c7',
            muted: '#fcd34d',
            matBg: '#120a04',
            radius: '4px',
            closeLabel: '✕',
            inlineBorder: '1px solid rgba(217, 119, 6, 0.65)',
            inlineBg: 'rgba(31, 18, 9, 0.85)'
        },
        secret: {
            id: 'secret',
            titlePrefix: 'CLASSIFIED //',
            inlineBadge: 'EYES ONLY',
            fontFamily: "'JetBrains Mono', monospace",
            backdrop: 'rgba(4, 4, 8, 0.92)',
            surface: '#0b0b12',
            headerBg: '#1c0f16',
            headerColor: '#f87171',
            border: '1px solid #ef4444',
            accent: '#ef4444',
            text: '#fee2e2',
            muted: '#fca5a5',
            matBg: '#050508',
            radius: '2px',
            closeLabel: '[REDACT]',
            inlineBorder: '1px solid rgba(239, 68, 68, 0.5)',
            inlineBg: 'rgba(11, 11, 18, 0.88)'
        },
        false_test: {
            id: 'false_test',
            titlePrefix: 'PREVIEW //',
            inlineBadge: 'IMG',
            fontFamily: "system-ui, sans-serif",
            backdrop: 'rgba(4, 7, 14, 0.88)',
            surface: '#0f172a',
            headerBg: '#1e293b',
            headerColor: '#e2e8f0',
            border: '1px solid rgba(148, 163, 184, 0.35)',
            accent: '#60a5fa',
            text: '#f1f5f9',
            muted: '#94a3b8',
            matBg: '#020617',
            radius: '8px',
            closeLabel: '✕',
            inlineBorder: '1px solid rgba(148, 163, 184, 0.45)',
            inlineBg: 'rgba(4, 8, 16, 0.65)'
        }
    };

    function getThemeImageSkin(theme) {
        const key = String(theme || detectTheme() || '').toLowerCase();
        return THEME_IMAGE_SKINS[key] || THEME_IMAGE_SKINS.false_test;
    }

    const _imageGalleries = new Map();
    let _imageGallerySeq = 0;

    function openGalleryImage(galleryId, index) {
        const items = _imageGalleries.get(galleryId);
        if (!Array.isArray(items) || !items.length) return;
        const idx = Math.max(0, Math.min(items.length - 1, Number(index) || 0));
        const target = items[idx];
        if (target && target.src) {
            openImageLightbox(target.src, target.caption || '', items, idx);
        }
    }

    const _lightboxState = {
        items: [],
        index: 0,
        zoomActual: false,
        mode: 'themed'
    };
    let _lightboxKeyBound = false;

    function getActiveLightboxOverlay() {
        const w95 = document.getElementById('sparsh-win95-viewer');
        if (w95 && w95.style.display === 'flex') return w95;
        const lb = document.getElementById('sparsh-hydrator-lightbox');
        if (lb && lb.style.display === 'flex') return lb;
        return null;
    }

    function applyLightboxZoom(imgEl, matEl, zoomBtn, isActual) {
        if (!imgEl || !matEl) return;
        if (isActual) {
            imgEl.style.maxWidth = 'none';
            imgEl.style.maxHeight = 'none';
            imgEl.style.width = 'auto';
            imgEl.style.height = 'auto';
            matEl.style.alignItems = 'flex-start';
            matEl.style.justifyContent = 'flex-start';
            if (zoomBtn) zoomBtn.textContent = 'Fit';
        } else {
            imgEl.style.maxWidth = '84vw';
            imgEl.style.maxHeight = '72vh';
            imgEl.style.width = '';
            imgEl.style.height = '';
            matEl.style.alignItems = 'center';
            matEl.style.justifyContent = 'center';
            if (zoomBtn) zoomBtn.textContent = '1:1';
        }
    }

    function renderActiveLightboxItem() {
        const items = _lightboxState.items;
        if (!items.length) return;
        const cur = items[_lightboxState.index] || items[0];
        const multi = items.length > 1;
        const counterText = `${_lightboxState.index + 1} / ${items.length}`;

        if (_lightboxState.mode === 'win95') {
            document.getElementById('sparsh-w95-title').textContent = cur.caption ? `Picture Viewer — ${cur.caption}` : 'Picture Viewer';
            const imgEl = document.getElementById('sparsh-w95-img');
            const matEl = document.getElementById('sparsh-w95-mat');
            const zoomBtn = document.getElementById('sparsh-w95-zoom');
            imgEl.src = cur.src;
            imgEl.alt = cur.alt || cur.caption || '';
            applyLightboxZoom(imgEl, matEl, zoomBtn, _lightboxState.zoomActual);
            document.getElementById('sparsh-w95-cap').textContent = cur.caption ? `${cur.caption} (Esc or ✕ to close)` : 'Full Image View (Esc or ✕ to close)';
            const navEl = document.getElementById('sparsh-w95-nav');
            const countEl = document.getElementById('sparsh-w95-count');
            if (navEl) navEl.style.display = multi ? 'inline-flex' : 'none';
            if (countEl) countEl.textContent = counterText;
            return;
        }

        const skin = getThemeImageSkin();
        document.getElementById('sparsh-lb-title').textContent = `${skin.titlePrefix} ${cur.caption || 'Asset'}`.trim();
        const imgEl = document.getElementById('sparsh-hydrator-lb-img');
        const matEl = document.getElementById('sparsh-lb-mat');
        const zoomBtn = document.getElementById('sparsh-lb-zoom');
        imgEl.src = cur.src;
        imgEl.alt = cur.alt || cur.caption || '';
        applyLightboxZoom(imgEl, matEl, zoomBtn, _lightboxState.zoomActual);

        const capEl = document.getElementById('sparsh-hydrator-lb-cap');
        if (capEl) {
            capEl.textContent = cur.caption || 'Full Image View';
        }
        const navEl = document.getElementById('sparsh-lb-nav');
        const countEl = document.getElementById('sparsh-lb-count');
        if (navEl) navEl.style.display = multi ? 'inline-flex' : 'none';
        if (countEl) countEl.textContent = counterText;
    }

    function stepLightbox(delta) {
        if (_lightboxState.items.length <= 1) return;
        const len = _lightboxState.items.length;
        _lightboxState.index = (_lightboxState.index + delta + len) % len;
        _lightboxState.zoomActual = false;
        renderActiveLightboxItem();
    }

    function toggleLightboxZoom() {
        _lightboxState.zoomActual = !_lightboxState.zoomActual;
        renderActiveLightboxItem();
    }

    function ensureLightboxKeyListener() {
        if (_lightboxKeyBound || typeof document === 'undefined') return;
        _lightboxKeyBound = true;
        document.addEventListener('keydown', (e) => {
            const active = getActiveLightboxOverlay();
            if (!active) return;
            if (e.key === 'Escape') {
                active.style.display = 'none';
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                stepLightbox(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                stepLightbox(1);
            }
        });
    }

    function openImageLightbox(src, caption, galleryItems, startIndex) {
        if (!src || typeof document === 'undefined') return;
        ensureLightboxKeyListener();

        const items = (Array.isArray(galleryItems) && galleryItems.length)
            ? galleryItems
            : [{ src, caption: caption || '', alt: caption || '' }];
        const idx = Math.max(0, Math.min(items.length - 1, Number(startIndex) || 0));

        _lightboxState.items = items;
        _lightboxState.index = idx;
        _lightboxState.zoomActual = false;

        if (detectTheme() === 'win95') {
            _lightboxState.mode = 'win95';
            let win = document.getElementById('sparsh-win95-viewer');
            if (!win) {
                win = document.createElement('div');
                win.id = 'sparsh-win95-viewer';
                win.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.48);display:none;align-items:center;justify-content:center;padding:16px;';
                const w95BtnStyle = 'background:#c0c0c0;color:#000000;border:2px solid;border-color:#ffffff #000000 #000000 #ffffff;font-family:\'MS Sans Serif\',Tahoma,Arial,sans-serif;font-size:11px;font-weight:bold;padding:1px 6px;cursor:pointer;';
                win.innerHTML =
                    '<div onclick="event.stopPropagation()" style="background:#c0c0c0;border:2px solid;border-color:#ffffff #000000 #000000 #ffffff;box-shadow:4px 4px 0 rgba(0,0,0,0.45);padding:3px;max-width:92vw;max-height:90vh;display:flex;flex-direction:column;font-family:\'MS Sans Serif\',Tahoma,Arial,sans-serif;">' +
                    '<div style="background:#000080;color:#ffffff;padding:3px 6px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;font-weight:bold;">' +
                    '<span id="sparsh-w95-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Picture Viewer</span>' +
                    '<div style="display:flex;align-items:center;gap:4px;">' +
                    '<button type="button" id="sparsh-w95-zoom" title="Toggle Fit / 1:1" style="' + w95BtnStyle + '">1:1</button>' +
                    '<button type="button" id="sparsh-w95-close" aria-label="Close" style="' + w95BtnStyle + 'width:18px;height:18px;line-height:12px;padding:0;">✕</button>' +
                    '</div>' +
                    '</div>' +
                    '<div id="sparsh-w95-mat" style="margin-top:3px;border:2px inset #808080;background:#111111;padding:6px;display:flex;align-items:center;justify-content:center;overflow:auto;max-width:88vw;max-height:74vh;">' +
                    '<img id="sparsh-w95-img" src="" alt="" style="max-width:84vw;max-height:72vh;object-fit:contain;display:block;">' +
                    '</div>' +
                    '<div style="margin-top:3px;border:1px inset #808080;background:#c0c0c0;color:#111111;padding:3px 6px;font-size:11px;display:flex;align-items:center;justify-content:space-between;gap:10px;">' +
                    '<span id="sparsh-w95-cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
                    '<span id="sparsh-w95-nav" style="display:none;align-items:center;gap:4px;flex-shrink:0;">' +
                    '<button type="button" id="sparsh-w95-prev" style="' + w95BtnStyle + '">&lt; Prev</button>' +
                    '<span id="sparsh-w95-count" style="font-size:11px;min-width:34px;text-align:center;"></span>' +
                    '<button type="button" id="sparsh-w95-next" style="' + w95BtnStyle + '">Next &gt;</button>' +
                    '</span>' +
                    '</div>' +
                    '</div>';
                win.onclick = () => { win.style.display = 'none'; };
                win.querySelector('#sparsh-w95-close').onclick = () => { win.style.display = 'none'; };
                win.querySelector('#sparsh-w95-zoom').onclick = () => toggleLightboxZoom();
                win.querySelector('#sparsh-w95-prev').onclick = () => stepLightbox(-1);
                win.querySelector('#sparsh-w95-next').onclick = () => stepLightbox(1);
                document.body.appendChild(win);
            }
            renderActiveLightboxItem();
            win.style.display = 'flex';
            return;
        }

        _lightboxState.mode = 'themed';
        const skin = getThemeImageSkin();
        let lb = document.getElementById('sparsh-hydrator-lightbox');
        if (!lb) {
            lb = document.createElement('div');
            lb.id = 'sparsh-hydrator-lightbox';
            lb.style.cssText = 'position:fixed;inset:0;z-index:99999;backdrop-filter:blur(6px);display:none;align-items:center;justify-content:center;padding:18px;cursor:pointer;';
            lb.innerHTML =
                '<div id="sparsh-lb-frame" onclick="event.stopPropagation()" style="max-width:92vw;max-height:90vh;display:flex;flex-direction:column;overflow:hidden;cursor:default;box-shadow:0 24px 64px rgba(0,0,0,0.72);">' +
                '<div id="sparsh-lb-header" style="padding:8px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12px;font-weight:600;">' +
                '<span id="sparsh-lb-title" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
                '<div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">' +
                '<button type="button" id="sparsh-lb-zoom" title="Toggle Fit / 1:1" style="cursor:pointer;padding:3px 8px;font-size:11px;font-weight:600;">1:1</button>' +
                '<button type="button" id="sparsh-lb-close" aria-label="Close preview" style="cursor:pointer;padding:3px 9px;font-size:11px;font-weight:600;">✕</button>' +
                '</div>' +
                '</div>' +
                '<div id="sparsh-lb-mat" style="padding:10px;display:flex;align-items:center;justify-content:center;overflow:auto;max-width:88vw;max-height:74vh;">' +
                '<img id="sparsh-hydrator-lb-img" src="" alt="" style="max-width:84vw;max-height:72vh;object-fit:contain;display:block;">' +
                '</div>' +
                '<div id="sparsh-lb-footer" style="padding:7px 12px;font-size:12px;display:flex;align-items:center;justify-content:space-between;gap:12px;">' +
                '<span id="sparsh-hydrator-lb-cap" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
                '<span id="sparsh-lb-nav" style="display:none;align-items:center;gap:6px;flex-shrink:0;">' +
                '<button type="button" id="sparsh-lb-prev" style="cursor:pointer;padding:2px 8px;font-size:11px;font-weight:600;">← Prev</button>' +
                '<span id="sparsh-lb-count" style="font-size:11px;min-width:36px;text-align:center;"></span>' +
                '<button type="button" id="sparsh-lb-next" style="cursor:pointer;padding:2px 8px;font-size:11px;font-weight:600;">Next →</button>' +
                '</span>' +
                '</div>' +
                '</div>';
            lb.onclick = () => { lb.style.display = 'none'; };
            lb.querySelector('#sparsh-lb-close').onclick = () => { lb.style.display = 'none'; };
            lb.querySelector('#sparsh-lb-zoom').onclick = () => toggleLightboxZoom();
            lb.querySelector('#sparsh-lb-prev').onclick = () => stepLightbox(-1);
            lb.querySelector('#sparsh-lb-next').onclick = () => stepLightbox(1);
            document.body.appendChild(lb);
        }

        lb.style.background = skin.backdrop;
        const frame = document.getElementById('sparsh-lb-frame');
        frame.style.background = skin.surface;
        frame.style.border = skin.border;
        frame.style.borderRadius = skin.radius;
        frame.style.fontFamily = skin.fontFamily;
        frame.style.color = skin.text;

        const header = document.getElementById('sparsh-lb-header');
        header.style.background = skin.headerBg;
        header.style.color = skin.headerColor;
        header.style.borderBottom = skin.border;

        const mat = document.getElementById('sparsh-lb-mat');
        mat.style.background = skin.matBg;

        const footer = document.getElementById('sparsh-lb-footer');
        footer.style.background = skin.surface;
        footer.style.color = skin.muted;
        footer.style.borderTop = skin.border;

        const closeBtn = document.getElementById('sparsh-lb-close');
        closeBtn.textContent = skin.closeLabel;

        const btnIds = ['sparsh-lb-zoom', 'sparsh-lb-close', 'sparsh-lb-prev', 'sparsh-lb-next'];
        btnIds.forEach(id => {
            const b = document.getElementById(id);
            if (!b) return;
            b.style.background = 'transparent';
            b.style.color = skin.headerColor;
            b.style.border = skin.border;
            b.style.borderRadius = skin.radius;
            b.style.fontFamily = skin.fontFamily;
        });

        renderActiveLightboxItem();
        lb.style.display = 'flex';
    }

    function renderItemImagesHtml(item, theme) {
        if (!item || !Array.isArray(item.images) || !item.images.length) return '';
        const isInThemeDir = typeof window !== 'undefined' && window.location.pathname.replace(/\\/g, '/').toLowerCase().includes('/theme/');
        const resolveSrc = (src) => {
            const s = String(src || '').trim();
            if (!s || /^(https?:|data:|\/|\.\.\/)/i.test(s)) return s;
            return isInThemeDir ? ('../' + s) : s;
        };
        const visible = item.images.filter(img => {
            if (!img || !img.src) return false;
            return !Array.isArray(img.targetThemes) || !img.targetThemes.length || img.targetThemes.includes('all') || img.targetThemes.includes(theme);
        });
        if (!visible.length) return '';
        const galleryId = 'sparsh_gal_' + (++_imageGallerySeq);
        const galleryItems = visible.map(img => ({
            src: resolveSrc(img.src),
            caption: img.caption || img.alt || '',
            alt: img.alt || img.caption || '',
            objectPosition: img.objectPosition || 'center'
        }));
        _imageGalleries.set(galleryId, galleryItems);

        if (theme === 'win95') {
            return `<div class="sparsh-item-gallery" style="display:flex;flex-direction:column;gap:8px;margin-top:8px;width:100%;">${galleryItems.map((img, idx) => {
                const cap = img.caption;
                return `<figure style="margin:0;width:100%;box-sizing:border-box;background:#c0c0c0;border:2px solid;border-color:#ffffff #808080 #808080 #ffffff;padding:4px;">
                    <div style="border:2px inset #808080;background:#000000;overflow:hidden;cursor:zoom-in;" title="${escapeHtml(cap || 'Click to open full image in Picture Viewer')}" onclick="event.stopPropagation(); window.SPARSH_HYDRATOR && window.SPARSH_HYDRATOR.openGalleryImage('${galleryId}', ${idx})">
                        <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" style="width:100%;height:155px;display:block;object-fit:cover;object-position:${escapeHtml(img.objectPosition || 'center')};">
                    </div>
                    <figcaption style="margin-top:3px;display:flex;justify-content:space-between;align-items:center;font-family:'MS Sans Serif',Tahoma,Arial,sans-serif;font-size:11px;color:#111111;padding:1px 3px;">
                        <span>${escapeHtml(cap || 'Attachment')}</span>
                        <span style="color:#000080;text-decoration:underline;cursor:pointer;" onclick="event.stopPropagation(); window.SPARSH_HYDRATOR && window.SPARSH_HYDRATOR.openGalleryImage('${galleryId}', ${idx})">[Open Full Image]</span>
                    </figcaption>
                </figure>`;
            }).join('')}</div>`;
        }

        const skin = getThemeImageSkin(theme);
        const isEditorial = theme === 'newspaper' || theme === 'resume';
        return `<div class="sparsh-item-gallery" style="display:flex;flex-direction:column;gap:8px;margin-top:8px;width:100%;">${galleryItems.map((img, idx) => {
            const cap = img.caption;
            const badgeText = `${skin.inlineBadge} ${idx + 1}`;
            return `<figure onclick="event.stopPropagation(); window.SPARSH_HYDRATOR && window.SPARSH_HYDRATOR.openGalleryImage('${galleryId}', ${idx})" title="${escapeHtml(cap || 'Click to open full image')}" style="margin:0;width:100%;box-sizing:border-box;display:flex;flex-direction:column;cursor:zoom-in;border:${skin.inlineBorder};background:${skin.inlineBg};border-radius:${skin.radius};font-family:${skin.fontFamily};overflow:hidden;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:3px 8px;font-size:10px;font-weight:600;background:${skin.headerBg};color:${skin.headerColor};border-bottom:${skin.inlineBorder};letter-spacing:0.03em;">
                    <span>${escapeHtml(badgeText)}</span>
                    <span style="opacity:0.9;">[Open Full Image ↗]</span>
                </div>
                <div style="background:${skin.matBg};overflow:hidden;">
                    <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt)}" style="width:100%;height:155px;object-fit:cover;object-position:${escapeHtml(img.objectPosition || 'center')};display:block;">
                </div>
                ${cap ? `<figcaption style="padding:4px 8px;font-size:11px;line-height:1.3;color:${skin.text};border-top:${skin.inlineBorder};${isEditorial ? 'font-style:italic;' : ''}">${escapeHtml(cap)}</figcaption>` : ''}
            </figure>`;
        }).join('')}</div>`;
    }

    function injectHydratorStyles() {
        if (typeof document === 'undefined' || document.getElementById('sparsh-hydrator-styles')) return;
        const st = document.createElement('style');
        st.id = 'sparsh-hydrator-styles';
        st.textContent = `
            .sparsh-scroll-box {
                max-height: var(--sparsh-scroll-max, 58vh);
                overflow-y: auto;
                overflow-x: hidden;
                padding-right: 6px;
                scrollbar-width: thin;
                scrollbar-color: rgba(148, 163, 184, 0.45) transparent;
            }
            .sparsh-scroll-box::-webkit-scrollbar { width: 6px; }
            .sparsh-scroll-box::-webkit-scrollbar-track { background: transparent; }
            .sparsh-scroll-box::-webkit-scrollbar-thumb {
                background: rgba(148, 163, 184, 0.4);
                border-radius: 999px;
            }
            .sparsh-scroll-box::-webkit-scrollbar-thumb:hover {
                background: rgba(148, 163, 184, 0.7);
            }
        `;
        (document.head || document.documentElement).appendChild(st);
    }

    function applyInternalScroll(theme, data) {
        if (typeof document === 'undefined' || theme === 'resume' || theme === 'win95') return;
        injectHydratorStyles();
        const themeConf = (data && data.themeConfigs && data.themeConfigs[theme]) ? data.themeConfigs[theme] : null;
        const nonScroll = new Set(Array.isArray(themeConf?.nonScrollableSections) ? themeConf.nonScrollableSections : []);
        const extraScroll = new Set(Array.isArray(themeConf?.scrollableSections) ? themeConf.scrollableSections : []);
        const customSecs = (data && data.profile && Array.isArray(data.profile.customSections)) ? data.profile.customSections : [];
        customSecs.forEach(cs => {
            if (cs && cs.id && cs.scrollable) extraScroll.add(cs.id);
        });

        const defaultScroll = ['projects', 'experience', 'skills'];
        const targetIds = new Set([...defaultScroll, ...extraScroll]);
        nonScroll.forEach(id => targetIds.delete(id));

        targetIds.forEach(secId => {
            const inner = document.querySelector(`[data-profile-container="${secId}"]`)
                || document.querySelector(`[data-profile-container="custom:${secId}"]`);
            if (inner) {
                inner.classList.add('sparsh-scroll-box');
                return;
            }
            const secEl = document.querySelector(`[data-section="${secId}"]`);
            if (secEl && !secEl.querySelector('[data-scrollable="true"]')) {
                secEl.classList.add('sparsh-scroll-box');
            }
        });

        document.querySelectorAll('[data-scrollable="true"]').forEach(el => {
            el.classList.add('sparsh-scroll-box');
        });
    }

    window.SPARSH_HYDRATOR = {
        escapeHtml,
        renderRichMarkdown,
        getProjectLinks,
        getThemeImageSkin,
        openGalleryImage,
        openImageLightbox,
        renderItemImagesHtml
    };

    function detectTheme() {
        const explicit = document.documentElement.getAttribute('data-theme') || window.SPARSH_THEME;
        if (explicit) return explicit;

        const path = window.location.pathname.toLowerCase();
        if (path.includes('terminal')) return 'terminal';
        if (path.includes('fintech')) return 'fintech';
        if (path.includes('space') || path.includes('interstellar')) return 'space';
        if (path.includes('newspaper')) return 'newspaper';
        if (path.includes('neural')) return 'neural';
        if (path.includes('arcade')) return 'arcade';
        if (path.includes('hacker-news')) return 'hn';
        if (path.includes('isometric')) return 'studio';
        if (path.includes('obsidian')) return 'codex';
        if (path.includes('resume')) return 'resume';
        if (path.includes('secret')) return 'secret';
        if (path.includes('false')) return 'false_test';
        if (path.includes('jyotish')) return 'jyotish';
        return 'win95'; // default for index.html
    }

    async function loadProfile() {
        try {
            // First try relative path (adjusting for /theme/ subfolder)
            const rootPrefix = window.location.pathname.includes('/theme/') ? '../' : '';
            const res = await fetch(rootPrefix + 'data/profile.json', { cache: 'no-cache' });
            if (res.ok) {
                return await res.json();
            }
        } catch (e) {
            // Check if window pre-assigned profile
            if (window.__SPARSH_PROFILE__) {
                return window.__SPARSH_PROFILE__;
            }
            console.warn('[Hydrator] Unable to fetch data/profile.json directly (file:// restriction or network).', e);
        }
        return null;
    }

    function hydrate(data) {
        if (!data || !data.profile) return;

        const theme = detectTheme();
        const activeThemes = data.activeThemes || [];

        // Check theme allowlist
        if (!activeThemes.includes(theme)) {
            console.log(`[Hydrator] Theme '${theme}' is excluded from dynamic sync in Studio. Preserving static snapshot.`);
            document.documentElement.setAttribute('data-sync-status', 'excluded');

            const badge = document.getElementById('sync-indicator-badge');
            if (badge) {
                badge.style.display = 'inline-block';
                badge.className = 'sync-badge sync-excluded';
                badge.innerText = '● STATIC (SYNC EXCLUDED)';
                badge.title = `Theme '${theme}' is currently unchecked in SPARSH Studio. Native static snapshot preserved.`;
            }
            return;
        }

        document.documentElement.setAttribute('data-sync-status', 'synced');
        const badge = document.getElementById('sync-indicator-badge');
        if (badge) {
            badge.style.display = 'inline-block';
            badge.className = 'sync-badge sync-active';
            badge.innerText = '● LIVE SYNCED (STUDIO)';
            badge.title = `Theme '${theme}' dynamically synchronized with data/profile.json`;
        }

        const rawP = data.profile;
        const override = (rawP.themeOverrides && rawP.themeOverrides[theme]) ? rawP.themeOverrides[theme] : {};
        const p = { ...rawP, ...override };
        const matchesTheme = (item) => {
            if (!item || !Array.isArray(item.targetThemes) || !item.targetThemes.length || item.targetThemes.includes('all')) return true;
            return item.targetThemes.includes(theme);
        };

        // 1. Text Fields
        document.querySelectorAll('[data-profile="name"]').forEach(el => el.textContent = p.name || '');
        document.querySelectorAll('[data-profile="title"]').forEach(el => el.textContent = p.title || '');
        document.querySelectorAll('[data-profile="tagline"]').forEach(el => el.textContent = p.tagline || '');
        document.querySelectorAll('[data-profile="summary"]').forEach(el => el.innerHTML = renderRichMarkdown(p.summary || '', true));
        document.querySelectorAll('[data-profile="location"]').forEach(el => el.textContent = p.location || '');

        // 2. Contact Links
        if (p.contact) {
            document.querySelectorAll('[data-profile="email"]').forEach(el => {
                el.textContent = p.contact.email || '';
                if (el.tagName === 'A') el.href = `mailto:${p.contact.email || ''}`;
            });
            document.querySelectorAll('[data-profile="github"]').forEach(el => {
                if (el.tagName === 'A') el.href = p.contact.github || '#';
                else el.textContent = p.contact.github || '';
            });
            document.querySelectorAll('[data-profile="linkedin"]').forEach(el => {
                if (el.tagName === 'A') el.href = p.contact.linkedin || '#';
                else el.textContent = p.contact.linkedin || '';
            });
            document.querySelectorAll('[data-profile="lor"]').forEach(el => {
                if (el.tagName === 'A') el.href = p.contact.lor || '#';
            });
            const normalizeSocial = (val, prefix) => {
                const v = String(val || '').trim();
                if (!v) return '';
                if (/^https?:\/\//i.test(v)) return v;
                return prefix + v.replace(/^@/, '');
            };
            const xUrl = normalizeSocial(p.contact.x || p.contact.twitter, 'https://x.com/');
            if (xUrl) {
                document.querySelectorAll('[data-profile="x"]').forEach(el => {
                    if (el.tagName === 'A') {
                        el.href = xUrl;
                        if (el.dataset.showUrl === '1') el.textContent = xUrl.replace(/^https?:\/\//, '');
                    } else el.textContent = p.contact.x || p.contact.twitter || '';
                });
            }
            const discordUrl = normalizeSocial(p.contact.discord, 'https://discord.com/users/');
            if (discordUrl) {
                document.querySelectorAll('[data-profile="discord"]').forEach(el => {
                    if (el.tagName === 'A') {
                        el.href = discordUrl;
                        if (el.dataset.showUrl === '1') el.textContent = discordUrl.replace(/^https?:\/\//, '');
                    } else el.textContent = p.contact.discord || '';
                });
            }
            if (p.contact.medium) {
                document.querySelectorAll('[data-profile="medium"]').forEach(el => {
                    if (el.tagName === 'A') {
                        el.href = p.contact.medium;
                        if (el.dataset.showUrl === '1') el.textContent = p.contact.medium.replace(/^https?:\/\//, '');
                    }
                });
            }
            if (p.contact.dsa) {
                document.querySelectorAll('[data-profile="dsa"]').forEach(el => {
                    if (el.tagName === 'A') {
                        el.href = p.contact.dsa;
                        if (el.dataset.showUrl === '1') el.textContent = p.contact.dsa.replace(/^https?:\/\//, '');
                    }
                });
            }

            // Extra Links & Supporting Documents container (respects per-link targetThemes)
            const extraContainer = document.querySelector('[data-profile-container="extra-links"]');
            if (extraContainer && p.contact.extraLinks && Array.isArray(p.contact.extraLinks)) {
                const visibleLinks = p.contact.extraLinks.filter(l => l && l.url && matchesTheme(l));
                extraContainer.innerHTML = visibleLinks.map(link => `
                    <a href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent, #58a6ff);">${escapeHtml(link.label || 'Link')}</a>
                `).join(' &bull; ');
            }
        }

        // 3. Custom theme hook or default container injection (isolated error boundary)
        if (typeof window.onProfileHydrated === 'function') {
            try {
                window.onProfileHydrated(p, theme, data);
            } catch (err) {
                console.warn(`[Hydrator] onProfileHydrated error in '${theme}':`, err);
            }
        }

        const isInThemeDir = window.location.pathname.replace(/\\/g, '/').toLowerCase().includes('/theme/');
        const resolveMediaSrc = (src) => {
            const s = String(src || '').trim();
            if (!s || /^(https?:|data:|\/|\.\.\/)/i.test(s)) return s;
            return isInThemeDir ? ('../' + s) : s;
        };
        const imgMatchesTheme = (img) => {
            if (!img || !img.src) return false;
            if (!Array.isArray(img.targetThemes) || !img.targetThemes.length || img.targetThemes.includes('all')) return true;
            return img.targetThemes.includes(theme);
        };

        function renderProjectImages(proj) {
            if (!proj || !Array.isArray(proj.images) || !proj.images.length) return '';
            const figs = proj.images.filter(imgMatchesTheme).map(img => `
                <figure class="hydrated-media-item" style="margin:0; flex:1 1 180px; max-width:320px;">
                    <img src="${escapeHtml(resolveMediaSrc(img.src))}" alt="${escapeHtml(img.alt || proj.title || '')}" loading="lazy" decoding="async" style="width:100%; height:auto; display:block; border-radius:4px; border:1px solid rgba(255,255,255,0.14); object-fit:cover;">
                    ${img.caption ? `<figcaption style="font-size:10px; opacity:0.7; margin-top:3px;">${escapeHtml(img.caption)}</figcaption>` : ''}
                </figure>
            `).join('');
            if (!figs) return '';
            return `<div class="hydrated-media-strip" style="display:flex; flex-wrap:wrap; gap:8px; margin:8px 0;">${figs}</div>`;
        }

        // 4. Default Project Container
        const projectContainer = document.querySelector('[data-profile-container="projects"]');
        if (projectContainer && p.projects) {
            // Filter by targetThemes if defined on project
            const matchingProjects = p.projects.filter(proj => {
                if (!proj.targetThemes || !proj.targetThemes.length || proj.targetThemes.includes('all')) return true;
                return proj.targetThemes.includes(theme);
            });

            projectContainer.innerHTML = matchingProjects.map(proj => {
                const links = getProjectLinks(proj);
                const mediaHtml = renderProjectImages(proj);
                if (window.SPARSH_THEME_RENDERER && typeof window.SPARSH_THEME_RENDERER.renderProject === 'function') {
                    return window.SPARSH_THEME_RENDERER.renderProject(proj, {
                        links,
                        escapeHtml,
                        renderRichMarkdown,
                        mediaHtml,
                        renderProjectImages
                    });
                }

                const linksList = links.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" style="color:var(--accent, #58a6ff);">${escapeHtml(l.label)} &rarr;</a>`);

                return `
                <div class="hydrated-project-card" style="margin-bottom:14px; padding:10px; border:1px solid rgba(255,255,255,0.15); border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
                        <h4 style="margin:0; font-size:15px; color:var(--accent, #58a6ff);">${escapeHtml(proj.title)}</h4>
                        <span style="font-size:11px; opacity:0.7;">${escapeHtml(proj.year || '')}</span>
                    </div>
                    <div style="font-size:12px; color:#f0883e; margin-bottom:6px;">${escapeHtml(proj.tech || '')}</div>
                    <div class="hydrated-rich-text" style="font-size:13px; margin:0 0 6px 0; line-height:1.4;">${renderRichMarkdown(proj.description)}</div>
                    ${mediaHtml}
                    ${proj.metrics ? `<div style="font-size:11px; color:#39d353; margin-bottom:6px;">⚡ ${escapeHtml(proj.metrics)}</div>` : ''}
                    <div style="font-size:11px; display:flex; flex-wrap:wrap; gap:10px;">
                        ${linksList.join('')}
                    </div>
                </div>
            `;
            }).join('');
        }

        // 5. Default Skills Container (respects stashedSkills)
        const skillsContainer = document.querySelector('[data-profile-container="skills"]');
        if (skillsContainer) {
            const stashedSet = new Set((Array.isArray(p.stashedSkills) ? p.stashedSkills : []).map(s => String(s).trim().toLowerCase()));
            if (Array.isArray(p.skillsList) && p.skillsList.length) {
                const activeSkills = p.skillsList.filter(s => s && !stashedSet.has(String(s).trim().toLowerCase()));
                skillsContainer.innerHTML = `
                    <div style="display:flex; flex-wrap:wrap; gap:8px;">
                        ${activeSkills.map(item => `
                            <span style="background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.4); color:#10b981; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:500;">${escapeHtml(item)} ✓</span>
                        `).join('')}
                    </div>
                `;
            } else if (p.skills) {
                skillsContainer.innerHTML = p.skills.map(cat => {
                    const visibleItems = (cat.items || []).filter(item => !stashedSet.has(String(item).trim().toLowerCase()));
                    if (!visibleItems.length) return '';
                    return `
                    <div style="margin-bottom:10px;">
                        <div style="font-size:12px; font-weight:700; color:#58a6ff; margin-bottom:4px;">${escapeHtml(cat.category)}</div>
                        <div style="display:flex; flex-wrap:wrap; gap:6px;">
                            ${visibleItems.map(item => `
                                <span style="background:rgba(88,166,255,0.15); border:1px solid rgba(88,166,255,0.3); padding:2px 8px; border-radius:4px; font-size:11px;">${escapeHtml(item)}</span>
                            `).join('')}
                        </div>
                    </div>
                `;
                }).join('');
            }
        }

        // 6. Default Experience Container (normalizes org || company & filters image targetThemes)
        const expContainer = document.querySelector('[data-profile-container="experience"]');
        if (expContainer && p.experience) {
            const matchingExp = p.experience.filter(exp => {
                if (!exp.targetThemes || !exp.targetThemes.length || exp.targetThemes.includes('all')) return true;
                return exp.targetThemes.includes(theme);
            });
            expContainer.innerHTML = matchingExp.map(exp => {
                const orgLabel = exp.org || exp.company || '';
                const expImgs = Array.isArray(exp.images) ? exp.images.filter(imgMatchesTheme) : [];
                const expMediaHtml = expImgs.length
                    ? `<div class="hydrated-media-strip" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">${expImgs.map(img => `
                        <figure class="hydrated-media-item" style="margin:0; flex:1 1 180px; max-width:320px;">
                            <img src="${escapeHtml(resolveMediaSrc(img.src))}" alt="${escapeHtml(img.alt || exp.role || '')}" loading="lazy" decoding="async" style="width:100%; height:auto; display:block; border-radius:4px; border:1px solid rgba(255,255,255,0.14); object-fit:cover;">
                            ${img.caption ? `<figcaption style="font-size:10px; opacity:0.7; margin-top:3px;">${escapeHtml(img.caption)}</figcaption>` : ''}
                        </figure>
                    `).join('')}</div>`
                    : '';
                return `
                <div class="hydrated-exp-card" style="margin-bottom:14px; padding:10px; border:1px solid rgba(255,255,255,0.15); border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
                        <h4 style="margin:0; font-size:15px; color:#58a6ff;">${escapeHtml(exp.role || '')}${orgLabel ? ` · ${escapeHtml(orgLabel)}` : ''}</h4>
                        <span style="font-size:11px; opacity:0.7;">${escapeHtml(exp.period || '')}</span>
                    </div>
                    <ul style="margin:6px 0 0 18px; padding:0; font-size:13px; line-height:1.4;">
                        ${(exp.bullets || []).map(b => `<li>${renderRichMarkdown(b, true)}</li>`).join('')}
                    </ul>
                    ${expMediaHtml}
                    ${(exp.links && exp.links.length) ? `
                    <div style="margin-top:6px; display:flex; gap:8px; flex-wrap:wrap;">
                        ${exp.links.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" style="color:#58a6ff; font-size:11px; text-decoration:underline;">🔗 ${escapeHtml(l.label || 'Document')}</a>`).join('')}
                    </div>` : ''}
                </div>
            `;
            }).join('');
        }

        // 6b. Custom Sections Hydration (Phase 3)
        if (Array.isArray(p.customSections) && p.customSections.length) {
            p.customSections.forEach(sec => {
                if (!sec || !sec.id) return;
                const matchesTheme = !Array.isArray(sec.targetThemes) || !sec.targetThemes.length || sec.targetThemes.includes('all') || sec.targetThemes.includes(theme);
                const container = document.querySelector(`[data-profile-container="custom:${sec.id}"]`);
                const wrapper = document.querySelector(`[data-section="${sec.id}"]`);
                if (!matchesTheme) {
                    if (wrapper) wrapper.style.display = 'none';
                    return;
                }
                if (wrapper) wrapper.style.display = '';
                if (!container) return;
                const imgs = Array.isArray(sec.images) ? sec.images.filter(imgMatchesTheme) : [];
                const mediaHtml = imgs.length
                    ? `<div class="hydrated-media-strip" style="display:flex; flex-wrap:wrap; gap:8px; margin-top:8px;">${imgs.map(im => `
                        <figure style="margin:0; flex:1 1 180px; max-width:320px;">
                            <img src="${escapeHtml(resolveMediaSrc(im.src))}" alt="${escapeHtml(im.alt || sec.title || '')}" loading="lazy" decoding="async" style="width:100%; height:auto; display:block; border-radius:4px; border:1px solid rgba(255,255,255,0.14); object-fit:cover;">
                            ${im.caption ? `<figcaption style="font-size:10px; opacity:0.7; margin-top:3px;">${escapeHtml(im.caption)}</figcaption>` : ''}
                        </figure>
                    `).join('')}</div>`
                    : '';
                container.innerHTML = `<div class="custom-section-body" style="font-size:13px; line-height:1.5;">${renderRichMarkdown(sec.body || '')}</div>${mediaHtml}`;
            });
        }

        // 6c. Default Education Container
        const eduContainer = document.querySelector('[data-profile-container="education"]');
        if (eduContainer && Array.isArray(p.education)) {
            const matchingEdu = p.education.filter(matchesTheme);
            eduContainer.innerHTML = matchingEdu.map(ed => `
                <div class="hydrated-edu-card" style="margin-bottom:12px; padding:10px; border:1px solid rgba(255,255,255,0.14); border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;">
                        <h4 style="margin:0; font-size:14.5px; color:#58a6ff;">${escapeHtml(ed.degree || '')}</h4>
                        <span style="font-size:11px; opacity:0.7;">${escapeHtml(ed.period || '')}</span>
                    </div>
                    <div style="font-size:12.5px; opacity:0.9; margin-top:2px;">${escapeHtml(ed.institution || '')}${ed.score ? ` · <strong>${escapeHtml(ed.score)}</strong>` : ''}</div>
                </div>
            `).join('');
        }

        // 6d. Default Achievements Container
        const achContainer = document.querySelector('[data-profile-container="achievements"]');
        if (achContainer && Array.isArray(p.achievements)) {
            const matchingAch = p.achievements.filter(matchesTheme);
            achContainer.innerHTML = matchingAch.map(ac => `
                <div class="hydrated-ach-card" style="margin-bottom:10px; padding:8px 10px; border:1px solid rgba(255,255,255,0.12); border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; gap:8px;">
                        <strong style="font-size:13.5px; color:#f2cc60;">${escapeHtml(ac.title || '')}</strong>
                        ${ac.year ? `<span style="font-size:11px; opacity:0.7;">${escapeHtml(ac.year)}</span>` : ''}
                    </div>
                    ${ac.detail ? `<div style="font-size:12px; opacity:0.85; margin-top:3px;">${renderRichMarkdown(ac.detail, true)}</div>` : ''}
                </div>
            `).join('');
        }

        // 7. Section Visibility (decoupled from DOM reordering so hiding works on any layout)
        const themeConf = (data.themeConfigs && data.themeConfigs[theme]) ? data.themeConfigs[theme] : null;
        const hiddenSections = (themeConf && Array.isArray(themeConf.hiddenSections)) ? themeConf.hiddenSections : [];
        document.querySelectorAll('[data-section]').forEach(el => {
            const secId = el.getAttribute('data-section');
            if (!secId) return;
            if (hiddenSections.includes(secId)) {
                el.style.display = 'none';
            } else if (el.style.display === 'none' && !el.hasAttribute('data-theme-hidden-by-target')) {
                el.style.display = '';
            }
        });

        // 8. Dynamic Section Reordering (per-parent slot-anchor replacement)
        if (themeConf && Array.isArray(themeConf.sectionOrder) && themeConf.sectionOrder.length) {
            const orderIndex = new Map(themeConf.sectionOrder.map((id, i) => [id, i]));
            const byParent = new Map();
            document.querySelectorAll('[data-section]').forEach(el => {
                const secId = el.getAttribute('data-section');
                if (!secId || !el.parentNode || !orderIndex.has(secId)) return;
                if (!byParent.has(el.parentNode)) byParent.set(el.parentNode, []);
                byParent.get(el.parentNode).push(el);
            });

            byParent.forEach((siblings, parent) => {
                if (siblings.length < 2) return;
                const anchors = siblings.map(el => {
                    const marker = document.createComment('sparsh-sec-slot');
                    parent.insertBefore(marker, el);
                    return marker;
                });
                const sorted = [...siblings].sort((a, b) => {
                    return orderIndex.get(a.getAttribute('data-section')) - orderIndex.get(b.getAttribute('data-section'));
                });
                sorted.forEach((el, idx) => {
                    parent.replaceChild(el, anchors[idx]);
                });
            });
        }

        // 9. Universal Internal Container Scroll (projects, experience, skills, and opt-in custom sections)
        applyInternalScroll(theme, data);

        window.dispatchEvent(new CustomEvent('profile:hydrated', { detail: { profile: p, theme: theme, data: data } }));
        console.log(`[Hydrator] Theme '${theme}' hydrated successfully.`);
    }

    // Auto-run when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => loadProfile().then(hydrate));
    } else {
        loadProfile().then(hydrate);
    }

    window.SparshHydrator = {
        reload: () => loadProfile().then(hydrate),
        detectTheme: detectTheme
    };
})();
