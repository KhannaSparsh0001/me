        const AVAILABLE_THEMES = [
            { id: 'win95', name: '⊞ Win95 OS', file: 'index.html' },
            { id: 'terminal', name: '$ Linux Shell', file: 'theme/terminal.html' },
            { id: 'fintech', name: '▲ HFT Fintech', file: 'theme/modern-fintech.html' },
            { id: 'space', name: '✦ Space HUD', file: 'theme/space-theme.html' },
            { id: 'newspaper', name: '📰 Daily Commit', file: 'newspaper.html' },
            { id: 'neural', name: '🧠 Neural Brain', file: 'theme/neural.html' },
            { id: 'arcade', name: '🕹 1986 Arcade', file: 'theme/arcade.html' },
            { id: 'hn', name: 'Y Ask HN', file: 'theme/hacker-news.html' },
            { id: 'studio', name: '⬡ Isometric Studio', file: 'theme/isometric-studio.html' },
            { id: 'codex', name: '⚔ 16-Bit Obsidian RPG', file: 'theme/obsidian-codex.html' },
            { id: 'resume', name: '≡ Normal Resume', file: 'resume.html' },
            { id: 'secret', name: '*** BSOD Recovery', file: 'secret.html' },
            { id: 'jyotish', name: '♈ Jyotish / Astrology', file: 'theme/jyotish-ephemeris.html' },
            { id: 'false_test', name: '🧪 False Test Realm', file: 'theme/false-theme.html' }
        ];

        let state = {
            activeThemes: [],
            profile: {
                projects: [],
                skillsList: [],
                stashedSkills: [],
                experience: []
            }
        };

        let initialSnapshot = null;

        let isServerOnline = false;

        async function init() {
            renderThemeCheckboxes();

            try {
                const res = await fetch('/api/profile');
                if (res.ok) {
                    state = await res.json();
                    isServerOnline = true;
                    const status = document.getElementById('api-status');
                    status.className = 'm3-status-chip online';
                    status.innerHTML = '<span class="material-symbols-outlined" style="font-size:14px;">cloud_done</span> Local API Online';
                }
            } catch (e) {
                try {
                    const res = await fetch('data/profile.json');
                    if (res.ok) state = await res.json();
                } catch (err) {}
                const status = document.getElementById('api-status');
                status.innerHTML = '<span class="material-symbols-outlined" style="font-size:14px;">folder</span> Static File Mode';
            }

            ensureSkillsBucketsSeeded();
            populateForm();
            populateRoleGenerator();
            loadExistingResumePages();
            await syncDiscoveredThemes(false);
            await fetchThemeSections();
            initThemeReorderSelect();
            renderThemeSectionReorder();
            renderSwitcherDeck();
            initialSnapshot = JSON.parse(JSON.stringify(state));
            restoreStudioDraftIfPresent();
            initDraftAutosaveListeners();
            if (isServerOnline) loadSnapshotsList();
        }

        const STUDIO_DRAFT_KEY = 'SPARSH_STUDIO_DRAFT_V1';
        let draftSaveTimer = null;

        function updateDraftBadge(savedAt) {
            const bar = document.getElementById('studio-draft-bar');
            const status = document.getElementById('studio-draft-status');
            if (!bar || !status) return;
            if (!savedAt) {
                bar.style.display = 'none';
                return;
            }
            const t = new Date(savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            status.textContent = `Draft saved • ${t}`;
            bar.style.display = 'flex';
        }

        function saveStudioDraftNow() {
            if (!initialSnapshot) return;
            try {
                collectFormData();
                if (JSON.stringify(state) === JSON.stringify(initialSnapshot)) {
                    clearStudioDraft();
                    return;
                }
                const payload = { savedAt: Date.now(), state };
                localStorage.setItem(STUDIO_DRAFT_KEY, JSON.stringify(payload));
                updateDraftBadge(payload.savedAt);
            } catch (e) {
                console.warn('Draft autosave failed:', e);
            }
        }

        function scheduleStudioDraftSave() {
            clearTimeout(draftSaveTimer);
            draftSaveTimer = setTimeout(saveStudioDraftNow, 350);
        }

        function clearStudioDraft() {
            clearTimeout(draftSaveTimer);
            try { localStorage.removeItem(STUDIO_DRAFT_KEY); } catch (_) {}
            updateDraftBadge(null);
        }

        function restoreStudioDraftIfPresent() {
            try {
                const raw = localStorage.getItem(STUDIO_DRAFT_KEY);
                if (!raw) return;
                const parsed = JSON.parse(raw);
                if (!parsed || !parsed.state || !parsed.state.profile) return;
                if (JSON.stringify(parsed.state) === JSON.stringify(initialSnapshot)) {
                    clearStudioDraft();
                    return;
                }
                state = parsed.state;
                ensureSkillsBucketsSeeded();
                populateForm();
                renderThemeSectionReorder();
                renderSwitcherDeck();
                updateDraftBadge(parsed.savedAt || Date.now());
                showSnackbar('📝 Restored unsaved local draft. Click "Implement Changes" to apply or "Discard" to revert.');
            } catch (e) {
                console.warn('Draft restore failed:', e);
            }
        }

        function discardStudioDraft() {
            if (!initialSnapshot) return;
            clearStudioDraft();
            state = JSON.parse(JSON.stringify(initialSnapshot));
            ensureSkillsBucketsSeeded();
            populateForm();
            renderThemeSectionReorder();
            renderSwitcherDeck();
            showSnackbar('Discarded local draft — restored last saved profile.json.');
        }

        function initDraftAutosaveListeners() {
            const main = document.querySelector('.m3-main-content');
            if (main && !main.dataset.draftBound) {
                main.dataset.draftBound = '1';
                main.addEventListener('input', scheduleStudioDraftSave);
                main.addEventListener('change', scheduleStudioDraftSave);
                main.addEventListener('click', (e) => {
                    if (e.target.closest('button, .skill-pill-active, .skill-pill-stashed')) {
                        scheduleStudioDraftSave();
                    }
                });
            }
            window.addEventListener('beforeunload', (e) => {
                saveStudioDraftNow();
                if (hasUnsavedStudioChanges()) {
                    if (isServerOnline && navigator.sendBeacon) {
                        const payload = JSON.stringify({
                            name: '',
                            description: getPlainDiffSummary(),
                            state
                        });
                        navigator.sendBeacon('/api/save-snapshot', new Blob([payload], { type: 'application/json' }));
                    }
                    e.preventDefault();
                    e.returnValue = '';
                }
            });
        }

        function hasUnsavedStudioChanges() {
            if (!initialSnapshot) return false;
            try {
                collectFormData();
                return JSON.stringify(state) !== JSON.stringify(initialSnapshot);
            } catch (_) {
                return false;
            }
        }

        function getPlainDiffSummary() {
            try {
                collectFormData();
                const tmp = document.createElement('div');
                tmp.innerHTML = generateDiffSummary();
                const lines = [];
                tmp.querySelectorAll(':scope > div').forEach(sec => {
                    const parts = (sec.innerText || sec.textContent || '')
                        .replace(/\s*\n\s*/g, '\n')
                        .split('\n')
                        .map(l => l.trim())
                        .filter(Boolean);
                    parts.forEach((line, idx) => {
                        if (idx === 0 && /:$/.test(line)) lines.push(line.replace(/:\s*$/, ''));
                        else if (/^[+~-]\s/.test(line)) lines.push(`- ${line.replace(/^[+~-]\s*/, '')}`);
                        else lines.push(line);
                    });
                    if (lines.length && lines[lines.length - 1] !== '') lines.push('');
                });
                const text = lines.join('\n').trim();
                return text || (hasUnsavedStudioChanges() ? 'Profile edits made in Studio.' : 'No unsaved changes.');
            } catch (_) {
                return 'Profile edits made in Studio.';
            }
        }

        function openQuitStudioModal() {
            const modal = document.getElementById('quit-studio-modal');
            const nameEl = document.getElementById('quit-snapshot-name');
            const descEl = document.getElementById('quit-snapshot-desc');
            if (!modal || !nameEl || !descEl) return;

            if (!hasUnsavedStudioChanges()) {
                showSnackbar('No unsaved changes — safe to close Studio.');
                return;
            }
            nameEl.value = '';
            descEl.value = getPlainDiffSummary();
            modal.style.display = 'flex';
            nameEl.focus();
        }

        function closeQuitStudioModal() {
            const modal = document.getElementById('quit-studio-modal');
            if (modal) modal.style.display = 'none';
        }

        function quitDiscardAllChanges() {
            closeQuitStudioModal();
            discardStudioDraft();
        }

        async function quitSaveSnapshotOnly() {
            const name = (document.getElementById('quit-snapshot-name')?.value || '').trim();
            const description = (document.getElementById('quit-snapshot-desc')?.value || '').trim() || getPlainDiffSummary();
            collectFormData();

            if (!isServerOnline) {
                saveStudioDraftNow();
                closeQuitStudioModal();
                showSnackbar('Local API offline — saved to browser draft.');
                return;
            }

            try {
                const res = await fetch('/api/save-snapshot', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, description, state })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
                closeQuitStudioModal();
                loadSnapshotsList();
                showSnackbar(`✔ Snapshot "${data.snapshot?.name || 'saved'}" stored in data/snapshots/.`);
            } catch (err) {
                showSnackbar(`✖ Snapshot save failed: ${err.message}`);
            }
        }

        async function quitSaveAndImplement() {
            await quitSaveSnapshotOnly();
            openImplementModal();
        }

        async function loadSnapshotsList() {
            const box = document.getElementById('snapshots-list');
            if (!box) return;
            if (!isServerOnline) {
                box.innerHTML = '<span style="font-size:12px; color:#64748b;">Local API offline — run <code>node studio-server.js</code> to manage snapshots.</span>';
                return;
            }
            try {
                const res = await fetch('/api/snapshots');
                if (!res.ok) throw new Error(`HTTP ${res.status}`);
                const items = await res.json();
                if (!Array.isArray(items) || !items.length) {
                    box.innerHTML = '<span style="font-size:12px; color:#94a3b8; font-style:italic;">No snapshots yet. A backup is automatically saved here whenever you reset or restore.</span>';
                    return;
                }
                box.innerHTML = items.map(it => {
                    const dt = new Date(it.createdAt).toLocaleString();
                    const kb = Math.max(1, Math.round((it.size || 0) / 1024));
                    const title = it.name && it.name !== it.filename.replace(/\.json$/, '') ? `${it.name} (${it.filename})` : it.filename;
                    return `
                        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:10px; flex-wrap:wrap; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 12px;">
                            <div style="flex:1; min-width:220px;">
                                <div style="font-size:12.5px; font-weight:600; color:#0f172a;">${escapeHtml(title)}</div>
                                <div style="font-size:11px; color:#64748b;">${escapeHtml(dt)} · ${kb} KB</div>
                                ${it.description ? `<pre style="margin:6px 0 0; font-family:inherit; font-size:11.5px; color:#334155; white-space:pre-wrap; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:6px 8px;">${escapeHtml(it.description)}</pre>` : ''}
                            </div>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 10px; font-size:11.5px;" onclick="restoreSnapshot('${escapeHtml(it.filename)}')">Restore</button>
                        </div>
                    `;
                }).join('');
            } catch (err) {
                box.innerHTML = `<span style="font-size:12px; color:#b91c1c;">Failed to load snapshots: ${escapeHtml(err.message)}</span>`;
            }
        }

        function applyReplacedProfileState(nextState, msg) {
            state = nextState;
            initialSnapshot = JSON.parse(JSON.stringify(state));
            clearStudioDraft();
            ensureSkillsBucketsSeeded();
            populateForm();
            renderThemeSectionReorder();
            renderSwitcherDeck();
            loadSnapshotsList();
            showSnackbar(msg);
        }

        async function confirmResetProfile() {
            if (!isServerOnline) {
                showSnackbar('Local API offline — run node studio-server.js first.');
                return;
            }
            if (!confirm('Save a timestamped snapshot and erase all Projects, Experience, Skills, Summary, Education, Achievements, and Custom Sections?')) {
                return;
            }
            try {
                const res = await fetch('/api/reset-profile', { method: 'POST' });
                const data = await res.json();
                if (!res.ok || !data.state) throw new Error(data.error || `HTTP ${res.status}`);
                applyReplacedProfileState(data.state, '✔ Profile reset to clean baseline (snapshot saved).');
            } catch (err) {
                showSnackbar(`✖ Reset failed: ${err.message}`);
            }
        }

        async function restoreSnapshot(filename) {
            if (!isServerOnline) return;
            if (!confirm(`Restore "${filename}"? Current profile.json will be backed up first.`)) return;
            try {
                const res = await fetch('/api/restore-snapshot', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ filename })
                });
                const data = await res.json();
                if (!res.ok || !data.state) throw new Error(data.error || `HTTP ${res.status}`);
                applyReplacedProfileState(data.state, `✔ Restored snapshot ${filename}.`);
            } catch (err) {
                showSnackbar(`✖ Restore failed: ${err.message}`);
            }
        }

        async function syncDiscoveredThemes(showToast = false) {
            try {
                const res = await fetch('/api/discover-themes');
                if (!res.ok) return 0;
                const data = await res.json();
                const themes = Array.isArray(data.themes) ? data.themes : [];
                if (!themes.length) return 0;

                ensureRealmSwitcherState();
                const existingAvailableFiles = new Set(AVAILABLE_THEMES.map(t => t.file));
                const existingSwitcherFiles = new Set(state.realmSwitcher.items.map(it => it.file));

                let addedCount = 0;
                for (const t of themes) {
                    if (!t || !t.file) continue;
                    if (!existingAvailableFiles.has(t.file)) {
                        AVAILABLE_THEMES.push({ id: t.id, name: t.name, file: t.file });
                        existingAvailableFiles.add(t.file);
                    }
                    if (!existingSwitcherFiles.has(t.file)) {
                        state.realmSwitcher.items.push({
                            id: t.id,
                            name: t.name,
                            file: t.file,
                            enabled: false
                        });
                        existingSwitcherFiles.add(t.file);
                        addedCount++;
                    }
                }

                if (addedCount > 0) {
                    renderThemeCheckboxes();
                    initThemeReorderSelect();
                    renderSwitcherDeck();
                    if (showToast) {
                        showSnackbar(`✨ Discovered ${addedCount} new theme${addedCount > 1 ? 's' : ''} (added unselected in Realm Switcher)!`);
                    }
                }
                return addedCount;
            } catch (err) {
                console.warn('Theme discovery failed', err);
                return 0;
            }
        }

        function ensureSkillsBucketsSeeded() {
            const p = state.profile;
            if (!p.skillsList) p.skillsList = [];
            if (!p.stashedSkills) p.stashedSkills = [];

            // If skillsList is empty, seed from p.skills
            if (!p.skillsList.length) {
                p.skillsList = [
                    "LangGraph", "Python", "Rust", "ESP32", "Stateful RAG",
                    "FastAPI", "React.js", "Next.js", "Django REST", "Docker"
                ];
            }
            if (!p.stashedSkills.length) {
                p.stashedSkills = [
                    "Git", "GitHub", "PostgreSQL", "C++", "MicroPython",
                    "pgvector", "Supabase", "Placement Operations", "Team Leadership",
                    "Linux", "JWT", "Tailwind CSS", "Vite", "Postman", "Web Design"
                ];
            }
        }

        function mergeScannedItems(existingList, scannedList, keyFn) {
            const existing = Array.isArray(existingList) ? existingList : [];
            const incoming = Array.isArray(scannedList) ? scannedList : [];
            const seenKeys = new Set(existing.map(item => keyFn(item)).filter(Boolean));
            const added = [];
            for (const item of incoming) {
                const k = keyFn(item);
                if (!k || seenKeys.has(k)) continue;
                existing.push(item);
                seenKeys.add(k);
                added.push(item);
            }
            return { merged: existing, addedCount: added.length };
        }

        async function runThemeScan() {
            showSnackbar("Scanning live theme HTML files...");
            try {
                const addedThemes = await syncDiscoveredThemes(false);
                await fetchThemeSections();
                const res = await fetch('/api/scan-themes');
                if (res.ok) {
                    const scanned = await res.json();
                    let addedProjects = 0;
                    let addedExp = 0;
                    if (scanned.projects && scanned.projects.length) {
                        const resProj = mergeScannedItems(
                            state.profile.projects,
                            scanned.projects,
                            p => String(p?.id || p?.title || '').trim().toLowerCase()
                        );
                        state.profile.projects = resProj.merged;
                        addedProjects = resProj.addedCount;
                    }
                    if (scanned.experience && scanned.experience.length) {
                        const resExp = mergeScannedItems(
                            state.profile.experience,
                            scanned.experience,
                            e => String(e?.id || `${e?.role || ''}|${e?.org || e?.company || ''}`).trim().toLowerCase()
                        );
                        state.profile.experience = resExp.merged;
                        addedExp = resExp.addedCount;
                    }
                    populateForm();
                    populateRoleGenerator();
                    if (document.getElementById('tab-content-theme-editor')?.style.display !== 'none') {
                        initSingleThemeEditor();
                    }
                    const parts = [];
                    if (addedProjects) parts.push(`${addedProjects} new project${addedProjects > 1 ? 's' : ''}`);
                    if (addedExp) parts.push(`${addedExp} new experience item${addedExp > 1 ? 's' : ''}`);
                    if (addedThemes) parts.push(`${addedThemes} new theme${addedThemes > 1 ? 's' : ''} (unselected)`);
                    if (parts.length) {
                        showSnackbar(`✔ Re-scan merged ${parts.join(', ')} (existing Studio edits preserved).`);
                    } else {
                        showSnackbar(`✔ Re-scan complete — no new items found (existing Studio edits preserved).`);
                    }
                }
            } catch (err) {
                console.warn('API scan failed', err);
                showSnackbar('Note: Live scan API requires running node studio-server.js');
            }
        }

        function switchTab(tabId, el) {
            document.querySelectorAll('.tab-page').forEach(page => page.style.display = 'none');
            document.querySelectorAll('.m3-nav-item').forEach(btn => btn.classList.remove('active'));
            
            const target = document.getElementById(`tab-content-${tabId}`);
            if (target) target.style.display = 'block';
            if (el) el.classList.add('active');

            if (tabId === 'experience') {
                renderExperience();
            } else if (tabId === 'generator') {
                populateRoleGenerator();
                loadExistingResumePages();
            } else if (tabId === 'themes') {
                renderThemeSectionReorder();
            } else if (tabId === 'theme-editor') {
                initSingleThemeEditor();
            } else if (tabId === 'switcher') {
                renderSwitcherDeck();
            }
        }

        function renderThemeCheckboxes() {
            const container = document.getElementById('themes-container');
            container.innerHTML = AVAILABLE_THEMES.map(t => `
                <label class="m3-theme-card" id="m3-theme-card-${t.id}">
                    <input type="checkbox" class="m3-checkbox" id="m3-theme-chk-${t.id}" value="${t.id}" onchange="handleThemeCheck('${t.id}')">
                    <div>
                        <div style="font-weight:600; font-size:13px;">${t.name}</div>
                        <div style="font-size:11px; opacity:0.7;">${t.file}</div>
                    </div>
                </label>
            `).join('');
        }

        function handleThemeCheck(id) {
            const chk = document.getElementById(`m3-theme-chk-${id}`);
            const card = document.getElementById(`m3-theme-card-${id}`);
            if (chk.checked) card.classList.add('checked');
            else card.classList.remove('checked');
        }

        function toggleAllThemes(check) {
            AVAILABLE_THEMES.forEach(t => {
                const chk = document.getElementById(`m3-theme-chk-${t.id}`);
                if (chk) {
                    chk.checked = check;
                    handleThemeCheck(t.id);
                }
            });
        }

        function populateForm() {
            const p = state.profile || {};

            document.getElementById('prof-name').value = p.name || '';
            document.getElementById('prof-title').value = p.title || '';
            document.getElementById('prof-tagline').value = p.tagline || '';
            document.getElementById('prof-location').value = p.location || '';
            const summarySlot = document.getElementById('prof-summary-editor-slot');
            if (summarySlot && typeof renderMarkdownEditorHtml === 'function') {
                summarySlot.innerHTML = renderMarkdownEditorHtml({
                    id: 'prof-summary',
                    value: p.summary || '',
                    placeholder: 'Write a concise professional summary (supports **bold**, *italic*, <u>underline</u>, `code`, links)...',
                    rows: 4,
                    disabled: false,
                    onchangeAttr: 'state.profile.summary = this.value; scheduleStudioDraftSave();'
                });
            } else {
                const summaryEl = document.getElementById('prof-summary');
                if (summaryEl) summaryEl.value = p.summary || '';
            }
            const avatarEl = document.getElementById('prof-avatar');
            if (avatarEl) {
                avatarEl.value = p.avatar || 'pfp.png';
                updateIdentityAvatarPreview(avatarEl.value);
            }

            if (p.contact) {
                document.getElementById('prof-email').value = p.contact.email || '';
                document.getElementById('prof-github').value = p.contact.github || '';
                document.getElementById('prof-linkedin').value = p.contact.linkedin || '';
                document.getElementById('prof-lor').value = p.contact.lor || '';
            }

            const active = state.activeThemes || [];
            AVAILABLE_THEMES.forEach(t => {
                const chk = document.getElementById(`m3-theme-chk-${t.id}`);
                if (chk) {
                    chk.checked = active.includes(t.id);
                    handleThemeCheck(t.id);
                }
            });

            renderProjects();
            renderTwoBucketSkills();
            renderExperience();
            renderExtraContactLinks();
        }

        function syncSkillsListFromCategories() {
            const p = state.profile;
            if (!Array.isArray(p.skills)) p.skills = [];
            if (!Array.isArray(p.skillsList)) p.skillsList = [];
            if (!Array.isArray(p.stashedSkills)) p.stashedSkills = [];

            const stashedSet = new Set(p.stashedSkills.map(s => String(s).trim().toLowerCase()));
            if (p.skills.length === 0 && p.skillsList.length > 0) {
                const activeSeed = p.skillsList.filter(s => s && !stashedSet.has(String(s).trim().toLowerCase()));
                if (activeSeed.length) {
                    p.skills.push({ category: 'Core Stack', items: activeSeed });
                }
            }

            if (p.skills.length > 0) {
                const seen = new Set();
                const flat = [];
                p.skills.forEach(group => {
                    if (!group || !Array.isArray(group.items)) return;
                    group.items = group.items.filter(item => {
                        const clean = String(item || '').trim();
                        const key = clean.toLowerCase();
                        if (!clean || stashedSet.has(key) || seen.has(key)) return false;
                        seen.add(key);
                        flat.push(clean);
                        return true;
                    });
                });
                p.skillsList = flat;
            }
        }

        function renderSkillCategories() {
            const box = document.getElementById('skill-categories-box');
            const selectEl = document.getElementById('new-skill-category');
            const groups = state.profile.skills || [];

            if (selectEl) {
                const prev = selectEl.value;
                selectEl.innerHTML = groups.length
                    ? groups.map((g, idx) => `<option value="${idx}">${escapeHtml((g.category || '').trim() || `Category #${idx + 1} (Untitled)`)}</option>`).join('')
                    : '<option value="0">Core Stack</option>';
                if (prev !== '' && Number(prev) < groups.length) selectEl.value = prev;
            }

            if (!box) return;
            if (!groups.length) {
                box.innerHTML = '<div style="font-size:12px; color:#94a3b8; font-style:italic; padding:8px 0;">No skill category headers yet. Click "+ Add Category Header" to group skills cleanly.</div>';
                return;
            }

            box.innerHTML = groups.map((group, cIdx) => {
                const isMissingName = !(group.category || '').trim();
                return `
                <div data-collection-kind="skills" data-collection-idx="${cIdx}"
                     style="background:#f8fafc; border:1px solid ${isMissingName ? '#fca5a5' : '#cbd5e1'}; border-radius:10px; padding:10px 12px;"
                     ondragover="event.preventDefault(); this.style.borderColor='#0b57d0'; this.style.background='#eff6ff';"
                     ondragleave="this.style.borderColor='${isMissingName ? '#fca5a5' : '#cbd5e1'}'; this.style.background='#f8fafc';"
                     ondrop="handleSkillCategoryDrop(event, ${cIdx})">
                    <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; margin-bottom:${compactReorderState.skills ? '0' : '8px'};">
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; flex:1; min-width:220px;">
                            <span class="realm-drag-handle"
                                  tabindex="0"
                                  role="button"
                                  aria-label="Reorder ${escapeHtml(group.category || 'Skill Category')}. Press Up or Down arrow to move."
                                  onpointerdown="handleRealmPointerDown(event, this)"
                                  onkeydown="handleSkillCategoryKeydown(event, ${cIdx})"
                                  title="Drag to reorder or use Up/Down arrows">⠿</span>
                            <span style="font-weight:700; color:#64748b; font-size:12px;">#${cIdx + 1}</span>
                            <input type="text" id="skill-cat-input-${cIdx}" class="m3-input"
                                   style="max-width:260px; padding:4px 8px; font-size:12.5px; font-weight:700; ${isMissingName ? 'border-color:#ef4444; background:#fef2f2;' : ''}"
                                   value="${escapeHtml(group.category || '')}" placeholder="Category Header (e.g. AI & ML)"
                                   onchange="renameSkillCategory(${cIdx}, this.value)">
                            ${compactReorderState.skills ? `<span class="m3-source-badge">${(group.items || []).length} skill${(group.items || []).length === 1 ? '' : 's'}</span>` : ''}
                            ${isMissingName ? '<span style="font-size:11px; color:#b91c1c; font-weight:600;">⚠ Header name required</span>' : ''}
                        </div>
                        <div style="display:flex; align-items:center; gap:6px;">
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveSkillCategory(${cIdx}, -1)" ${cIdx === 0 ? 'disabled' : ''} title="Move category up">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_upward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveSkillCategory(${cIdx}, 1)" ${cIdx === groups.length - 1 ? 'disabled' : ''} title="Move category down">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_downward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-danger" style="padding:4px 10px; font-size:11.5px;" onclick="deleteSkillCategory(${cIdx})" title="Delete category (moves items to Stash)">Delete</button>
                        </div>
                    </div>
                    ${compactReorderState.skills ? '' : `
                    <div style="display:flex; flex-wrap:wrap; gap:6px;">
                        ${(group.items && group.items.length) ? group.items.map(skill => `
                            <div class="skill-pill-active" draggable="true"
                                 ondragstart="handleSkillDragStart(event, 'category', ${cIdx}, '${escapeHtml(skill).replace(/'/g, '&#39;')}')"
                                 onclick="stashSkillByName('${escapeHtml(skill).replace(/'/g, '&#39;')}')"
                                 title="Click to stash, or drag to another category / Trash">
                                <span>${escapeHtml(skill)}</span>
                                <span class="check-icon">✓</span>
                            </div>
                        `).join('') : '<span style="font-size:11.5px; color:#94a3b8; font-style:italic;">Empty — drag a skill pill here or add one using this header.</span>'}
                    </div>
                    `}
                </div>
                `;
            }).join('');
        }

        function addSkillCategory() {
            if (!Array.isArray(state.profile.skills)) state.profile.skills = [];
            state.profile.skills.push({ category: '', items: [] });
            renderTwoBucketSkills();
            scheduleStudioDraftSave();
            const newIdx = state.profile.skills.length - 1;
            const inp = document.getElementById(`skill-cat-input-${newIdx}`);
            if (inp) inp.focus();
        }

        function renameSkillCategory(cIdx, name) {
            if (!state.profile.skills?.[cIdx]) return;
            const trimmed = String(name || '').trim();
            state.profile.skills[cIdx].category = trimmed;
            renderSkillCategories();
            scheduleStudioDraftSave();
            if (!trimmed) {
                showSnackbar('⚠ Skill category header cannot be empty.');
            }
        }

        function moveSkillCategory(cIdx, delta) {
            const list = state.profile.skills;
            if (!Array.isArray(list)) return;
            const target = cIdx + delta;
            if (target < 0 || target >= list.length) return;
            const [moved] = list.splice(cIdx, 1);
            list.splice(target, 0, moved);
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
        }

        function deleteSkillCategory(cIdx) {
            const list = state.profile.skills;
            if (!Array.isArray(list) || !list[cIdx]) return;
            const [removed] = list.splice(cIdx, 1);
            if (!Array.isArray(state.profile.stashedSkills)) state.profile.stashedSkills = [];
            (removed.items || []).forEach(s => {
                if (s && !state.profile.stashedSkills.includes(s)) state.profile.stashedSkills.unshift(s);
            });
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Removed category '${removed.category}' (skills moved to Stash).`);
        }

        function handleSkillCategoryDrop(event, targetCatIdx) {
            event.preventDefault();
            let payload = null;
            try { payload = JSON.parse(event.dataTransfer?.getData('text/plain') || ''); } catch (_) {}
            if (!payload) return;
            const p = state.profile;
            const targetGroup = p.skills?.[targetCatIdx];
            if (!targetGroup) return;

            let skillName = '';
            if (payload.bucket === 'category' && p.skills?.[payload.idx]) {
                skillName = payload.skill || '';
                removeSkillFromCategories(skillName);
            } else if (payload.bucket === 'active' && p.skillsList?.[payload.idx]) {
                skillName = p.skillsList[payload.idx];
                removeSkillFromCategories(skillName);
            } else if (payload.bucket === 'stashed' && p.stashedSkills?.[payload.idx]) {
                skillName = p.stashedSkills.splice(payload.idx, 1)[0];
            }
            if (!skillName) return;
            if (!Array.isArray(targetGroup.items)) targetGroup.items = [];
            if (!targetGroup.items.includes(skillName)) targetGroup.items.push(skillName);
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
        }

        function stashSkillByName(skillName) {
            const idx = (state.profile.skillsList || []).indexOf(skillName);
            if (idx >= 0) stashSkill(idx);
        }

        /* ── TWO-BUCKET SKILLS SYSTEM ── */
        function renderTwoBucketSkills() {
            syncSkillsListFromCategories();
            const p = state.profile;
            const activeList = p.skillsList || [];
            const stashedList = p.stashedSkills || [];

            document.getElementById('tab-skills-count').innerText = activeList.length;
            document.getElementById('stashed-skills-count').innerText = `${stashedList.length} Available`;

            // 1. Render Active Pills (exact replica of screenshot: #37c898 with dark text and ✓)
            const activeBox = document.getElementById('active-skills-box');
            if (activeList.length === 0) {
                activeBox.innerHTML = '<span style="color:#8b949e; font-size:13px;">No active skills. Click "Add skill" or pick from the Available Bank below!</span>';
            } else {
                activeBox.innerHTML = activeList.map((skill, idx) => `
                    <div class="skill-pill-active" draggable="true" ondragstart="handleSkillDragStart(event, 'active', ${idx})" onclick="stashSkill(${idx})" title="Click to stash, or drag to Trash to permanently delete">
                        <span>${escapeHtml(skill)}</span>
                        <span class="check-icon">✓</span>
                    </div>
                `).join('');
            }

            // 2. Render Stashed Pills (outlined with +, clicking restores to active)
            const stashedBox = document.getElementById('stashed-skills-box');
            if (stashedList.length === 0) {
                stashedBox.innerHTML = '<span style="color:#64748b; font-size:12px;">Stash is empty. Any skill you remove from active will be safely saved here.</span>';
            } else {
                stashedBox.innerHTML = stashedList.map((skill, idx) => `
                    <div class="skill-pill-stashed" draggable="true" ondragstart="handleSkillDragStart(event, 'stashed', ${idx})" onclick="unstashSkill(${idx})" title="Click to re-add to Active, or drag to Trash to permanently delete">
                        <span class="add-icon">+</span>
                        <span>${escapeHtml(skill)}</span>
                    </div>
                `).join('');
            }
            renderSkillCategories();
        }

        let lastDeletedSkillsUndo = null;

        function removeSkillFromCategories(skillName) {
            const key = String(skillName || '').trim().toLowerCase();
            if (!Array.isArray(state.profile.skills)) return;
            state.profile.skills.forEach(group => {
                if (group && Array.isArray(group.items)) {
                    group.items = group.items.filter(s => String(s).trim().toLowerCase() !== key);
                }
            });
        }

        function handleSkillDragStart(event, bucket, idx, skillName) {
            if (!event || !event.dataTransfer) return;
            event.dataTransfer.effectAllowed = 'move';
            event.dataTransfer.setData('text/plain', JSON.stringify({ bucket, idx, skill: skillName || '' }));
        }

        function handleSkillTrashDrop(event) {
            event.preventDefault();
            const zone = document.getElementById('skills-trash-zone');
            if (zone) {
                zone.style.background = '#fef2f2';
                zone.style.borderStyle = 'dashed';
            }
            let payload = null;
            try {
                payload = JSON.parse(event.dataTransfer?.getData('text/plain') || '');
            } catch (_) {}
            if (!payload || (payload.bucket !== 'active' && payload.bucket !== 'stashed' && payload.bucket !== 'category')) return;

            const p = state.profile;
            let removed = '';
            if (payload.bucket === 'category') {
                removed = payload.skill || '';
                if (!removed) return;
                removeSkillFromCategories(removed);
                p.skillsList = (p.skillsList || []).filter(s => s !== removed);
                lastDeletedSkillsUndo = [{ bucket: 'active', skill: removed }];
            } else {
                const list = payload.bucket === 'active' ? p.skillsList : p.stashedSkills;
                if (!Array.isArray(list) || payload.idx < 0 || payload.idx >= list.length) return;
                removed = list.splice(payload.idx, 1)[0];
                removeSkillFromCategories(removed);
                lastDeletedSkillsUndo = [{ bucket: payload.bucket, skill: removed }];
            }
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Deleted '${removed}' permanently.`, 'Undo', undoLastSkillDelete);
        }

        function openSkillsDeleteModal() {
            const modal = document.getElementById('skills-delete-modal');
            const stashedEl = document.getElementById('skills-delete-stashed-list');
            const activeEl = document.getElementById('skills-delete-active-list');
            if (!modal || !stashedEl || !activeEl) return;

            const stashed = state.profile.stashedSkills || [];
            const active = state.profile.skillsList || [];

            const renderChecklist = (items, bucket) => items.length ? items.map((s, idx) => `
                <label style="display:inline-flex; align-items:center; gap:5px; padding:4px 10px; border-radius:999px; border:1px solid #cbd5e1; background:#f8fafc; font-size:12px; cursor:pointer;">
                    <input type="checkbox" class="skill-del-chk" data-bucket="${bucket}" data-idx="${idx}" style="accent-color:#dc2626;">
                    <span>${escapeHtml(s)}</span>
                </label>
            `).join('') : '<span style="font-size:12px; color:#94a3b8; font-style:italic;">None</span>';

            stashedEl.innerHTML = renderChecklist(stashed, 'stashed');
            activeEl.innerHTML = renderChecklist(active, 'active');
            modal.style.display = 'flex';
        }

        function closeSkillsDeleteModal() {
            const modal = document.getElementById('skills-delete-modal');
            if (modal) modal.style.display = 'none';
        }

        function toggleAllDeleteModalStashed(checked) {
            document.querySelectorAll('#skills-delete-stashed-list .skill-del-chk').forEach(chk => {
                chk.checked = checked;
            });
        }

        function confirmPermanentSkillDelete() {
            const checked = Array.from(document.querySelectorAll('#skills-delete-modal .skill-del-chk:checked'));
            if (!checked.length) {
                closeSkillsDeleteModal();
                return;
            }
            const p = state.profile;
            const stashedRemove = new Set();
            const activeRemove = new Set();
            const undoBatch = [];

            checked.forEach(chk => {
                const bucket = chk.dataset.bucket;
                const idx = Number(chk.dataset.idx);
                if (bucket === 'stashed' && p.stashedSkills?.[idx]) {
                    stashedRemove.add(idx);
                    undoBatch.push({ bucket: 'stashed', skill: p.stashedSkills[idx] });
                    removeSkillFromCategories(p.stashedSkills[idx]);
                } else if (bucket === 'active' && p.skillsList?.[idx]) {
                    activeRemove.add(idx);
                    undoBatch.push({ bucket: 'active', skill: p.skillsList[idx] });
                    removeSkillFromCategories(p.skillsList[idx]);
                }
            });

            if (Array.isArray(p.stashedSkills)) {
                p.stashedSkills = p.stashedSkills.filter((_, i) => !stashedRemove.has(i));
            }
            if (Array.isArray(p.skillsList)) {
                p.skillsList = p.skillsList.filter((_, i) => !activeRemove.has(i));
            }

            lastDeletedSkillsUndo = undoBatch;
            closeSkillsDeleteModal();
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Permanently deleted ${undoBatch.length} skill${undoBatch.length > 1 ? 's' : ''}.`, 'Undo', undoLastSkillDelete);
        }

        function undoLastSkillDelete() {
            if (!Array.isArray(lastDeletedSkillsUndo) || !lastDeletedSkillsUndo.length) return;
            const p = state.profile;
            if (!Array.isArray(p.skillsList)) p.skillsList = [];
            if (!Array.isArray(p.stashedSkills)) p.stashedSkills = [];

            lastDeletedSkillsUndo.forEach(entry => {
                if (entry.bucket === 'active' && !p.skillsList.includes(entry.skill)) {
                    p.skillsList.push(entry.skill);
                } else if (entry.bucket === 'stashed' && !p.stashedSkills.includes(entry.skill)) {
                    p.stashedSkills.push(entry.skill);
                }
            });
            const count = lastDeletedSkillsUndo.length;
            lastDeletedSkillsUndo = null;
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Restored ${count} deleted skill${count > 1 ? 's' : ''}.`);
        }

        function stashSkill(idx) {
            const p = state.profile;
            const item = p.skillsList.splice(idx, 1)[0];
            if (item) {
                removeSkillFromCategories(item);
                if (!p.stashedSkills.includes(item)) p.stashedSkills.unshift(item);
            }
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Moved '${item}' to Available Stash.`);
        }

        function unstashSkill(idx) {
            const p = state.profile;
            const item = p.stashedSkills.splice(idx, 1)[0];
            if (item) {
                if (!p.skillsList.includes(item)) p.skillsList.push(item);
                if (!Array.isArray(p.skills)) p.skills = [];
                if (!p.skills.length) p.skills.push({ category: 'Core Stack', items: [] });
                if (!p.skills[0].items.includes(item)) p.skills[0].items.push(item);
            }
            renderTwoBucketSkills();
            populateRoleGenerator();
            scheduleStudioDraftSave();
            showSnackbar(`Activated '${item}' on your live resume!`);
        }

        function toggleInlineSkillInput(show) {
            const adder = document.getElementById('inline-skill-adder');
            const shouldShow = typeof show === 'boolean' ? show : (adder.style.display === 'none');
            adder.style.display = shouldShow ? 'flex' : 'none';
            if (shouldShow) {
                const input = document.getElementById('new-skill-input');
                input.focus();
            }
        }

        function addCustomSkill() {
            const input = document.getElementById('new-skill-input');
            const raw = (input?.value || '').trim();
            if (!raw) return;

            const p = state.profile;
            if (!Array.isArray(p.skillsList)) p.skillsList = [];
            if (!Array.isArray(p.stashedSkills)) p.stashedSkills = [];

            const existing = new Set([
                ...p.skillsList.map(s => String(s).trim().toLowerCase()),
                ...p.stashedSkills.map(s => String(s).trim().toLowerCase())
            ]);

            const tokens = raw.split(/[,\n]+/).map(s => s.trim()).filter(Boolean);
            let added = 0;
            let skipped = 0;

            tokens.forEach(token => {
                const key = token.toLowerCase();
                if (existing.has(key)) {
                    skipped++;
                    return;
                }
                existing.add(key);
                p.skillsList.push(token);
                if (!Array.isArray(p.skills)) p.skills = [];
                if (!p.skills.length) p.skills.push({ category: 'Core Stack', items: [] });
                const catIdx = Number(document.getElementById('new-skill-category')?.value || 0);
                const targetGroup = p.skills[catIdx] || p.skills[0];
                if (targetGroup && Array.isArray(targetGroup.items)) {
                    targetGroup.items.push(token);
                }
                added++;
            });

            if (added > 0) {
                renderTwoBucketSkills();
                populateRoleGenerator();
                scheduleStudioDraftSave();
            }

            if (added > 0 && skipped > 0) {
                showSnackbar(`Added ${added} skill${added > 1 ? 's' : ''} (${skipped} duplicate${skipped > 1 ? 's' : ''} skipped).`);
            } else if (added > 0) {
                showSnackbar(`Added ${added} skill${added > 1 ? 's' : ''} to Active Skills.`);
            } else if (skipped > 0) {
                showSnackbar(`All ${skipped} skill${skipped > 1 ? 's' : ''} already exist in Active or Stashed.`);
            }

            input.value = '';
            toggleInlineSkillInput(false);
        }

        function restoreAllSkills() {
            const p = state.profile;
            if (!p.stashedSkills || !p.stashedSkills.length) return;
            p.skillsList = [...p.skillsList, ...p.stashedSkills];
            p.stashedSkills = [];
            renderTwoBucketSkills();
            populateRoleGenerator();
            showSnackbar("Restored all stashed skills to active!");
        }

        function stashAllSkills() {
            const p = state.profile;
            if (!p.skillsList || !p.skillsList.length) return;
            p.stashedSkills = [...p.stashedSkills, ...p.skillsList];
            p.skillsList = [];
            renderTwoBucketSkills();
            populateRoleGenerator();
            showSnackbar("Moved all skills to Available Stash.");
        }

        /* ── PROJECT CARDS WITH IMMUTABILITY LOCK & PER-PROJECT THEME TAGGING ── */
        function renderProjects() {
            const container = document.getElementById('projects-container');
            const projects = state.profile.projects || [];
            document.getElementById('tab-proj-count').innerText = projects.length;

            container.innerHTML = projects.map((proj, idx) => {
                const isLocked = Boolean(proj.locked);
                let targetThemes = proj.targetThemes || ['all'];
                const isAllSelected = targetThemes.includes('all') || targetThemes.length >= AVAILABLE_THEMES.length;

                // Theme toggle chips HTML for ALL themes
                const themeChipsHtml = AVAILABLE_THEMES.map(theme => {
                    const isActive = targetThemes.includes('all') || targetThemes.includes(theme.id);
                    return `
                        <span class="project-theme-toggle ${isActive ? 'active' : ''} ${isLocked ? 'locked-chip' : ''}" 
                              onclick="handleProjectThemeClick(${idx}, '${theme.id}')"
                              title="${isLocked ? 'Unlock project above to change themes' : `Click to toggle ${theme.name}`}">
                            ${isActive ? '✓ ' : '+ '}${theme.name}
                        </span>
                    `;
                }).join('');

                return `
                <div class="m3-project-card ${isLocked ? 'is-locked' : ''}" id="project-card-${idx}" data-collection-kind="projects" data-collection-idx="${idx}" style="${compactReorderState.projects ? 'padding:12px 16px; margin-bottom:10px;' : ''}">
                    <div class="project-card-header" style="${compactReorderState.projects ? 'margin-bottom:0; border-bottom:0; padding-bottom:0;' : ''}">
                        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            <span class="realm-drag-handle"
                                  tabindex="0"
                                  role="button"
                                  aria-label="Reorder ${escapeHtml(proj.title || 'Project')}. Press Up or Down arrow to move."
                                  onpointerdown="handleRealmPointerDown(event, this)"
                                  onkeydown="handleCollectionHandleKeydown(event, 'projects', ${idx})"
                                  title="Drag to reorder or use Up/Down arrows">⠿</span>
                            <span style="font-weight:700; color:#64748b; font-size:12px;">#${idx + 1}</span>
                            <span style="font-weight:700; font-size:16px; color:var(--md-sys-color-on-surface);">
                                ${escapeHtml(proj.title || 'New Project')}
                            </span>
                            <span class="lock-indicator ${isLocked ? 'locked' : 'unlocked'}">
                                <span class="material-symbols-outlined" style="font-size:14px;">${isLocked ? 'lock' : 'lock_open'}</span>
                                <span>${isLocked ? 'LOCKED (READ ONLY)' : 'UNLOCKED (EDITABLE)'}</span>
                            </span>
                            <div>
                                ${(proj.foundIn || ['portfolio']).map(f => `<span class="m3-source-badge">${f}</span>`).join('')}
                            </div>
                        </div>

                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveCollectionItem('projects', ${idx}, -1)" ${idx === 0 || isLocked ? 'disabled' : ''} title="Move project up">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_upward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveCollectionItem('projects', ${idx}, 1)" ${idx === projects.length - 1 || isLocked ? 'disabled' : ''} title="Move project down">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_downward</span>
                            </button>
                            <button class="m3-btn ${isLocked ? 'm3-btn-outlined' : 'm3-btn-tonal'}" onclick="toggleProjectLock(${idx})">
                                <span class="material-symbols-outlined">${isLocked ? 'lock_open' : 'lock'}</span>
                                <span>${isLocked ? 'Unlock to Edit' : 'Lock Project'}</span>
                            </button>
                            ${!isLocked ? `
                                <button class="m3-btn m3-btn-danger" onclick="removeProject(${idx})">
                                    <span class="material-symbols-outlined">delete</span> Delete
                                </button>
                            ` : ''}
                        </div>
                    </div>
                    ${compactReorderState.projects ? '' : `

                    <!-- Per-Project Theme Deployment Selector -->
                    <div style="margin-bottom:16px; background:var(--md-sys-color-surface-container-low); padding:12px 16px; border-radius:10px; border:1px solid #e2e8f0;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                            <span style="font-size:12px; font-weight:700; color:#0b57d0; text-transform:uppercase; letter-spacing:0.3px;">
                                Deploy Project To Selected Themes:
                            </span>
                            <div style="display:flex; gap:6px;">
                                <button class="m3-btn m3-btn-outlined" style="padding:3px 10px; font-size:11px;" onclick="setProjectAllThemes(${idx}, true)" ${isLocked ? 'disabled' : ''}>
                                    Select All Themes
                                </button>
                                <button class="m3-btn m3-btn-outlined" style="padding:3px 10px; font-size:11px;" onclick="setProjectAllThemes(${idx}, false)" ${isLocked ? 'disabled' : ''}>
                                    Clear Themes
                                </button>
                            </div>
                        </div>
                        <div class="project-theme-cluster">
                            <span class="project-theme-toggle ${isAllSelected ? 'active' : ''} ${isLocked ? 'locked-chip' : ''}" 
                                  onclick="handleProjectThemeClick(${idx}, 'all')"
                                  style="font-weight:700; border-width:1.5px;">
                                ${isAllSelected ? '★ ALL THEMES' : '☆ SELECT ALL'}
                            </span>
                            ${themeChipsHtml}
                        </div>
                    </div>

                    <div class="m3-form-grid">
                        <div class="m3-field-box">
                            <label class="m3-field-label">Project Title</label>
                            <input type="text" class="m3-input" value="${escapeHtml(proj.title || '')}" placeholder="e.g. Multi-Agent RAG Pipeline" ${isLocked ? 'disabled' : ''} onchange="updateProjectField(${idx}, 'title', this.value)">
                        </div>
                        <div class="m3-field-box">
                            <label class="m3-field-label">Tech Stack</label>
                            <input type="text" class="m3-input" value="${escapeHtml(proj.tech || '')}" placeholder="e.g. Python, LangGraph, FastAPI" ${isLocked ? 'disabled' : ''} onchange="updateProjectField(${idx}, 'tech', this.value)">
                        </div>
                        <div class="m3-field-box full">
                            <label class="m3-field-label">Description</label>
                            ${renderMarkdownEditorHtml({
                                id: `proj-desc-${idx}`,
                                value: proj.description || '',
                                placeholder: 'Describe architecture, impact, and key takeaways (supports **bold**, *italic*, <u>underline</u>, lists, code, links)...',
                                rows: 4,
                                disabled: isLocked,
                                onchangeAttr: `updateProjectField(${idx}, 'description', this.value)`
                            })}
                        </div>
                        <div class="m3-field-box">
                            <label class="m3-field-label">Metrics / Latency / Benchmark</label>
                            <input type="text" class="m3-input" value="${escapeHtml(proj.metrics || '')}" placeholder="e.g. <120ms latency · 3x throughput" ${isLocked ? 'disabled' : ''} onchange="updateProjectField(${idx}, 'metrics', this.value)">
                        </div>
                        <div class="m3-field-box">
                            <label class="m3-field-label">GitHub Repository Link</label>
                            <input type="url" class="m3-input" value="${escapeHtml(proj.github || '')}" placeholder="https://github.com/..." ${isLocked ? 'disabled' : ''} onchange="updateProjectField(${idx}, 'github', this.value)">
                        </div>

                        <!-- Dynamic Project Links Repeater (GitHub, Live Demo, Hardware Docs, Papers) -->
                        <div class="m3-field-box full" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-top:4px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                                <span style="font-size:12px; font-weight:700; color:#0b57d0; text-transform:uppercase; letter-spacing:0.3px; display:flex; align-items:center; gap:6px;">
                                    <span class="material-symbols-outlined" style="font-size:16px;">link</span>
                                    <span>Additional Project Links (Demo, Docs, Hardware, Papers)</span>
                                </span>
                                ${!isLocked ? `
                                    <button type="button" class="m3-btn m3-btn-outlined" style="padding:2px 10px; font-size:11px;" onclick="addProjectLink(${idx})">
                                        <span class="material-symbols-outlined" style="font-size:14px;">add</span> Add Link
                                    </button>
                                ` : ''}
                            </div>
                            <div style="display:flex; flex-direction:column; gap:6px;">
                                ${(proj.links && proj.links.length) ? proj.links.map((link, lIdx) => `
                                    <div style="display:flex; gap:8px; align-items:center;">
                                        <input type="text" class="m3-input" style="flex:1; max-width:180px; padding:6px 10px; font-size:12px;" value="${escapeHtml(link.label)}" placeholder="Label (e.g. Live Demo)" ${isLocked ? 'disabled' : ''} onchange="updateProjectLink(${idx}, ${lIdx}, 'label', this.value)">
                                        <input type="url" class="m3-input" style="flex:2; padding:6px 10px; font-size:12px;" value="${escapeHtml(link.url)}" placeholder="https://..." ${isLocked ? 'disabled' : ''} onchange="updateProjectLink(${idx}, ${lIdx}, 'url', this.value)">
                                        ${!isLocked ? `
                                            <button type="button" class="m3-btn m3-btn-danger" style="padding:6px; min-width:auto;" onclick="removeProjectLink(${idx}, ${lIdx})" title="Delete link">
                                                <span class="material-symbols-outlined" style="font-size:16px;">delete</span>
                                            </button>
                                        ` : ''}
                                    </div>
                                `).join('') : `<div style="font-size:12px; color:#94a3b8; font-style:italic;">No custom extra links added yet. Click '+ Add Link' to attach live demos, hardware schematics, or papers.</div>`}
                            </div>
                        </div>

                        <!-- Section Images / Media Dropzone (opt-in per theme via hydrator.js) -->
                        ${renderMediaRepeaterHtml({
                            kind: 'projects',
                            idx,
                            slug: proj.id || proj.title || 'project',
                            images: proj.images,
                            disabled: isLocked
                        })}
                    </div>
                    `}
                </div>
            `;
            }).join('');
        }

        function handleProjectThemeClick(projectIdx, themeId) {
            const proj = state.profile.projects[projectIdx];
            if (proj.locked) {
                showSnackbar(`🔒 "${proj.title}" is locked. Click 'Unlock to Edit' to change themes.`);
                return;
            }

            if (!proj.targetThemes || !proj.targetThemes.length) {
                proj.targetThemes = [];
            }

            if (themeId === 'all') {
                const isAllSelected = proj.targetThemes.includes('all') || proj.targetThemes.length >= AVAILABLE_THEMES.length;
                if (isAllSelected) {
                    proj.targetThemes = [];
                    showSnackbar(`Removed all themes from "${proj.title}".`);
                } else {
                    proj.targetThemes = ['all'];
                    showSnackbar(`Deployed "${proj.title}" to all themes.`);
                }
                renderProjects();
                return;
            }

            // If it was currently 'all', expand to all individual themes first
            if (proj.targetThemes.includes('all')) {
                proj.targetThemes = AVAILABLE_THEMES.map(t => t.id);
            }

            if (proj.targetThemes.includes(themeId)) {
                proj.targetThemes = proj.targetThemes.filter(t => t !== themeId);
                showSnackbar(`Removed theme '${themeId}' from "${proj.title}".`);
            } else {
                proj.targetThemes.push(themeId);
                showSnackbar(`Added theme '${themeId}' to "${proj.title}".`);
            }

            // If all are selected, simplify to ['all']
            if (proj.targetThemes.length >= AVAILABLE_THEMES.length) {
                proj.targetThemes = ['all'];
            }

            renderProjects();
        }

        function setProjectAllThemes(projectIdx, selectAll) {
            const proj = state.profile.projects[projectIdx];
            if (proj.locked) {
                showSnackbar(`🔒 "${proj.title}" is locked. Click 'Unlock to Edit' to change themes.`);
                return;
            }
            proj.targetThemes = selectAll ? ['all'] : [];
            renderProjects();
            showSnackbar(selectAll ? `Selected all themes for "${proj.title}"` : `Cleared all themes for "${proj.title}"`);
        }

        function toggleProjectLock(idx) {
            const proj = state.profile.projects[idx];
            proj.locked = !proj.locked;
            renderProjects();
            showSnackbar(proj.locked ? `🔒 Locked project: ${proj.title}` : `🔓 Unlocked project: ${proj.title}`);
        }

        function addProject() {
            if (!state.profile.projects) state.profile.projects = [];
            state.profile.projects.unshift({
                id: 'proj_' + Date.now(),
                title: '',
                tech: '',
                description: '',
                metrics: '',
                year: '',
                github: '',
                images: [],
                locked: false,
                targetThemes: ['all'],
                foundIn: ['studio-input']
            });
            renderProjects();
            showSnackbar('Added blank project card — fill in details and assign themes.');
        }

        function removeProject(idx) {
            const removed = state.profile.projects.splice(idx, 1)[0];
            renderProjects();
            showSnackbar(`Deleted project: ${removed ? removed.title : ''}`);
        }

        const compactReorderState = { projects: false, experience: false, skills: false };

        function toggleCompactReorder(kind) {
            compactReorderState[kind] = !compactReorderState[kind];
            const btn = document.getElementById(`btn-${kind}-compact`);
            if (btn) {
                btn.className = compactReorderState[kind] ? 'm3-btn m3-btn-filled' : 'm3-btn m3-btn-outlined';
            }
            rerenderMediaCollection(kind);
        }

        function moveCollectionItem(kind, idx, delta) {
            const list = getMediaCollection(kind);
            if (!Array.isArray(list)) return;
            const target = idx + delta;
            if (target < 0 || target >= list.length) return;
            const [item] = list.splice(idx, 1);
            list.splice(target, 0, item);
            rerenderMediaCollection(kind);
            scheduleStudioDraftSave();
            showSnackbar(`Moved ${kind === 'experience' ? 'role' : 'project'} to position #${target + 1}.`);
        }

        function getMediaCollection(kind) {
            return kind === 'experience' ? state.profile.experience : state.profile.projects;
        }

        function rerenderMediaCollection(kind) {
            if (kind === 'experience') renderExperience();
            else if (kind === 'skills') renderSkillCategories();
            else renderProjects();
        }

        function renderMediaRepeaterHtml({ kind, idx, slug, images, disabled }) {
            const list = Array.isArray(images) ? images : [];
            const safeSlug = String(slug || kind).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || kind;
            const themeChoices = AVAILABLE_THEMES.slice(0, 10);
            const urlInputId = `media-url-${kind}-${idx}`;
            const fileInputId = `media-file-${kind}-${idx}`;
            const dzId = `media-dz-${kind}-${idx}`;

            return `
                <div class="m3-field-box full" style="background:#f8fafc; border:1px solid #e2e8f0; border-radius:10px; padding:12px; margin-top:8px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
                        <span style="font-size:12px; font-weight:700; color:#0b57d0; text-transform:uppercase; letter-spacing:0.3px; display:flex; align-items:center; gap:6px;">
                            <span class="material-symbols-outlined" style="font-size:16px;">imagesmode</span>
                            <span>Section Images &amp; Screenshots (${list.length})</span>
                        </span>
                        ${!disabled ? `
                            <div style="display:flex; gap:6px; align-items:center;">
                                <input type="text" id="${urlInputId}" class="m3-input" style="width:200px; padding:4px 8px; font-size:11.5px;" placeholder="Or paste image URL / path...">
                                <button type="button" class="m3-btn m3-btn-outlined" style="padding:3px 10px; font-size:11px;" onclick="addItemImageUrl('${kind}', ${idx})">+ Add URL</button>
                            </div>
                        ` : ''}
                    </div>
                    ${!disabled ? `
                        <div id="${dzId}"
                             onclick="document.getElementById('${fileInputId}').click()"
                             ondragover="event.preventDefault(); this.style.borderColor='#0b57d0'; this.style.background='#eff6ff';"
                             ondragleave="this.style.borderColor='#94a3b8'; this.style.background='#ffffff';"
                             ondrop="handleItemMediaDrop(event, '${kind}', ${idx})"
                             style="border:2px dashed #94a3b8; border-radius:8px; padding:12px; text-align:center; background:#ffffff; cursor:pointer; font-size:12px; color:#334155; margin-bottom:10px;">
                            <strong>Drop images here</strong> or <span style="color:#0b57d0; text-decoration:underline;">browse</span> (uploads to <code>assets/uploads/${kind}/${escapeHtml(safeSlug)}/</code>)
                            <input type="file" id="${fileInputId}" accept="image/*" multiple style="display:none;" onchange="handleItemMediaFiles('${kind}', ${idx}, this.files); this.value='';">
                        </div>
                    ` : ''}
                    ${list.length ? `
                        <div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:10px;">
                            ${list.map((img, iIdx) => {
                                const targets = Array.isArray(img.targetThemes) && img.targetThemes.length ? img.targetThemes : ['all'];
                                const isAll = targets.includes('all');
                                return `
                                    <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:8px; display:flex; flex-direction:column; gap:6px;">
                                        <div style="position:relative; border-radius:6px; overflow:hidden; background:#0f172a; height:100px;">
                                            <img src="${escapeHtml(img.src || '')}" alt="${escapeHtml(img.alt || '')}" style="width:100%; height:100%; object-fit:cover; display:block;" onerror="this.style.opacity='0.25'">
                                            ${!disabled ? `
                                                <div style="position:absolute; top:5px; right:5px; display:flex; gap:4px;">
                                                    <button type="button" onclick="moveItemImage('${kind}', ${idx}, ${iIdx}, -1)" ${iIdx === 0 ? 'disabled' : ''} style="background:rgba(15,23,42,0.8); color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">←</button>
                                                    <button type="button" onclick="moveItemImage('${kind}', ${idx}, ${iIdx}, 1)" ${iIdx === list.length - 1 ? 'disabled' : ''} style="background:rgba(15,23,42,0.8); color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">→</button>
                                                    <button type="button" onclick="removeItemImage('${kind}', ${idx}, ${iIdx})" style="background:#dc2626; color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">×</button>
                                                </div>
                                            ` : ''}
                                        </div>
                                        <input type="text" class="m3-input" style="width:100%; box-sizing:border-box; padding:4px 7px; font-size:11px;" value="${escapeHtml(img.src || '')}" placeholder="Image path or URL" ${disabled ? 'disabled' : ''} onchange="updateItemImageField('${kind}', ${idx}, ${iIdx}, 'src', this.value)">
                                        <input type="text" class="m3-input" style="width:100%; box-sizing:border-box; padding:4px 7px; font-size:11px;" value="${escapeHtml(img.caption || '')}" placeholder="Caption (optional)" ${disabled ? 'disabled' : ''} oninput="updateItemImageField('${kind}', ${idx}, ${iIdx}, 'caption', this.value)">
                                        <div style="border-top:1px solid #e2e8f0; padding-top:5px;">
                                            <div style="font-size:10px; font-weight:700; color:#475569; margin-bottom:3px;">Show in themes:</div>
                                            <div style="display:flex; flex-wrap:wrap; gap:3px;">
                                                <label style="display:inline-flex; align-items:center; gap:2px; font-size:10px; background:${isAll ? '#dbeafe' : '#f1f5f9'}; padding:2px 5px; border-radius:999px; cursor:pointer;">
                                                    <input type="checkbox" ${isAll ? 'checked' : ''} ${disabled ? 'disabled' : ''} onchange="toggleItemImageTheme('${kind}', ${idx}, ${iIdx}, 'all', this.checked)" style="accent-color:#0b57d0;"> All
                                                </label>
                                                ${themeChoices.map(t => {
                                                    const active = !isAll && targets.includes(t.id);
                                                    return `<label style="display:inline-flex; align-items:center; gap:2px; font-size:10px; background:${active ? '#dcfce7' : '#f8fafc'}; border:1px solid #e2e8f0; padding:2px 5px; border-radius:999px; cursor:pointer;">
                                                        <input type="checkbox" ${active ? 'checked' : ''} ${disabled ? 'disabled' : ''} onchange="toggleItemImageTheme('${kind}', ${idx}, ${iIdx}, '${t.id}', this.checked)" style="accent-color:#15803d;"> ${escapeHtml(t.id)}
                                                    </label>`;
                                                }).join('')}
                                            </div>
                                        </div>
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    ` : `<div style="font-size:12px; color:#94a3b8; font-style:italic;">No images attached yet. Drop files above or paste a URL (ignored harmlessly by themes that don't opt in).</div>`}
                </div>
            `;
        }

        function handleItemMediaDrop(event, kind, idx) {
            event.preventDefault();
            const dz = document.getElementById(`media-dz-${kind}-${idx}`);
            if (dz) {
                dz.style.borderColor = '#94a3b8';
                dz.style.background = '#ffffff';
            }
            if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
                handleItemMediaFiles(kind, idx, event.dataTransfer.files);
            }
        }

        async function handleItemMediaFiles(kind, idx, fileList) {
            const item = getMediaCollection(kind)?.[idx];
            if (!item) return;
            const files = Array.from(fileList || []).filter(f => f.type && f.type.startsWith('image/'));
            if (!files.length) {
                showSnackbar('Please drop valid image files (PNG, JPG, WebP, GIF).');
                return;
            }
            const rawSlug = String(item.id || item.title || item.org || item.role || kind)
                .trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || kind;
            if (!Array.isArray(item.images)) item.images = [];

            showSnackbar(`Uploading ${files.length} image${files.length > 1 ? 's' : ''}...`);
            let uploaded = 0;
            for (const f of files) {
                try {
                    const src = await uploadStudioImageFile(f, kind, rawSlug);
                    item.images.push({
                        src,
                        alt: f.name.replace(/\.[^.]+$/, ''),
                        caption: '',
                        targetThemes: ['all']
                    });
                    uploaded++;
                } catch (err) {
                    showSnackbar(`Upload error (${f.name}): ${err.message}`);
                }
            }
            rerenderMediaCollection(kind);
            if (uploaded > 0) {
                showSnackbar(`✔ Uploaded ${uploaded} image${uploaded > 1 ? 's' : ''} to assets/uploads/${kind}/${rawSlug}/`);
            }
        }

        function addItemImageUrl(kind, idx) {
            const item = getMediaCollection(kind)?.[idx];
            const urlEl = document.getElementById(`media-url-${kind}-${idx}`);
            const src = (urlEl?.value || '').trim();
            if (!item || !src) return;
            if (!Array.isArray(item.images)) item.images = [];
            item.images.push({
                src,
                alt: item.title || item.role || 'Section image',
                caption: '',
                targetThemes: ['all']
            });
            urlEl.value = '';
            rerenderMediaCollection(kind);
        }

        function updateItemImageField(kind, idx, imgIdx, field, value) {
            const img = getMediaCollection(kind)?.[idx]?.images?.[imgIdx];
            if (!img) return;
            img[field] = value;
            if (field === 'src') rerenderMediaCollection(kind);
        }

        function toggleItemImageTheme(kind, idx, imgIdx, themeId, checked) {
            const img = getMediaCollection(kind)?.[idx]?.images?.[imgIdx];
            if (!img) return;
            let targets = Array.isArray(img.targetThemes) ? [...img.targetThemes] : ['all'];
            if (themeId === 'all') {
                targets = checked ? ['all'] : [];
            } else {
                targets = targets.filter(t => t !== 'all');
                if (checked && !targets.includes(themeId)) targets.push(themeId);
                if (!checked) targets = targets.filter(t => t !== themeId);
                if (!targets.length) targets = ['all'];
            }
            img.targetThemes = targets;
            rerenderMediaCollection(kind);
        }

        function moveItemImage(kind, idx, imgIdx, delta) {
            const list = getMediaCollection(kind)?.[idx]?.images;
            if (!Array.isArray(list)) return;
            const target = imgIdx + delta;
            if (target < 0 || target >= list.length) return;
            const moved = list.splice(imgIdx, 1)[0];
            list.splice(target, 0, moved);
            rerenderMediaCollection(kind);
        }

        function removeItemImage(kind, idx, imgIdx) {
            const list = getMediaCollection(kind)?.[idx]?.images;
            if (!Array.isArray(list)) return;
            list.splice(imgIdx, 1);
            rerenderMediaCollection(kind);
        }

        function updateIdentityAvatarPreview(src) {
            const prev = document.getElementById('prof-avatar-preview');
            if (prev) prev.src = (src || '').trim() || 'pfp.png';
        }

        function handleIdentityAvatarDrop(event) {
            event.preventDefault();
            const dz = document.getElementById('identity-avatar-dropzone');
            if (dz) {
                dz.style.borderColor = '#94a3b8';
                dz.style.background = '#ffffff';
            }
            if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
                handleIdentityAvatarFiles(event.dataTransfer.files);
            }
        }

        async function handleIdentityAvatarFiles(fileList) {
            const file = Array.from(fileList || []).find(f => f.type && f.type.startsWith('image/'));
            if (!file) {
                showSnackbar('Please drop a valid image file (PNG, JPG, WebP, GIF).');
                return;
            }
            try {
                showSnackbar('Uploading avatar...');
                const src = await uploadStudioImageFile(file, 'identity', 'avatar');
                const input = document.getElementById('prof-avatar');
                if (input) input.value = src;
                state.profile.avatar = src;
                updateIdentityAvatarPreview(src);
                showSnackbar(`✔ Uploaded avatar to ${src}`);
            } catch (err) {
                showSnackbar(`Avatar upload error: ${err.message}`);
            }
        }

        function updateProjectField(idx, field, value) {
            state.profile.projects[idx][field] = value;
        }

        /* ── WORK EXPERIENCE & LEADERSHIP (FULL CRUD & THEME SELECTOR - IMAGE 2) ── */
        function renderExperience() {
            const container = document.getElementById('experience-container');
            const exps = state.profile.experience || [];
            const badgeCount = document.getElementById('tab-exp-count');
            if (badgeCount) badgeCount.innerText = exps.length;

            if (exps.length === 0) {
                container.innerHTML = `
                    <div style="text-align:center; padding:36px; background:#f8fafc; border:1px dashed #cbd5e1; border-radius:12px;">
                        <p style="color:#64748b; font-size:14px; margin-bottom:12px;">No work experience roles added yet.</p>
                        <button class="m3-btn m3-btn-tonal" onclick="addExperience()">
                            <span class="material-symbols-outlined">add</span> Add First Experience Role
                        </button>
                    </div>
                `;
                return;
            }

            container.innerHTML = exps.map((exp, idx) => {
                let targetThemes = exp.targetThemes || ['all'];
                const isAllSelected = targetThemes.includes('all') || targetThemes.length >= AVAILABLE_THEMES.length;

                // Theme toggle chips for this experience role
                const themeChipsHtml = AVAILABLE_THEMES.map(theme => {
                    const isActive = targetThemes.includes('all') || targetThemes.includes(theme.id);
                    return `
                        <span class="project-theme-toggle ${isActive ? 'active' : ''}" 
                              onclick="toggleExperienceTheme(${idx}, '${theme.id}')"
                              title="Click to toggle ${theme.name}">
                            ${isActive ? '✓ ' : '+ '}${theme.name}
                        </span>
                    `;
                }).join('');

                const bulletsText = (exp.bullets || []).join('\n');

                return `
                <div class="m3-experience-card" id="experience-card-${idx}" data-collection-kind="experience" data-collection-idx="${idx}" style="${compactReorderState.experience ? 'padding:12px 16px; margin-bottom:10px;' : ''}">
                    <div class="experience-card-header" style="${compactReorderState.experience ? 'margin-bottom:0; border-bottom:0; padding-bottom:0;' : ''}">
                        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
                            <span class="realm-drag-handle"
                                  tabindex="0"
                                  role="button"
                                  aria-label="Reorder ${escapeHtml(exp.role || 'Role')}. Press Up or Down arrow to move."
                                  onpointerdown="handleRealmPointerDown(event, this)"
                                  onkeydown="handleCollectionHandleKeydown(event, 'experience', ${idx})"
                                  title="Drag to reorder or use Up/Down arrows">⠿</span>
                            <span style="font-weight:700; color:#64748b; font-size:12px;">#${idx + 1}</span>
                            <span style="font-weight:700; font-size:16px; color:var(--md-sys-color-on-surface);">
                                ${escapeHtml(exp.role || 'New Role')} · <span style="color:#0b57d0;">${escapeHtml(exp.org || 'Company')}</span>
                            </span>
                            <span class="m3-source-badge">${escapeHtml(exp.period || 'Active')}</span>
                        </div>
                        <div style="display:flex; align-items:center; gap:8px;">
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveCollectionItem('experience', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move role up">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_upward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveCollectionItem('experience', ${idx}, 1)" ${idx === exps.length - 1 ? 'disabled' : ''} title="Move role down">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_downward</span>
                            </button>
                            <button class="m3-btn m3-btn-danger" onclick="removeExperience(${idx})">
                                <span class="material-symbols-outlined">delete</span> Delete Role
                            </button>
                        </div>
                    </div>
                    ${compactReorderState.experience ? '' : `

                    <!-- Per-Experience Theme Deployment Selector -->
                    <div style="margin-bottom:16px; background:var(--md-sys-color-surface-container-low); padding:12px 16px; border-radius:10px; border:1px solid #e2e8f0;">
                        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:8px;">
                            <span style="font-size:12px; font-weight:700; color:#0b57d0; text-transform:uppercase; letter-spacing:0.3px;">
                                Deploy Experience Role To Themes:
                            </span>
                            <div style="display:flex; gap:6px;">
                                <button class="m3-btn m3-btn-outlined" style="padding:3px 10px; font-size:11px;" onclick="setExperienceAllThemes(${idx}, true)">
                                    Select All Themes
                                </button>
                                <button class="m3-btn m3-btn-outlined" style="padding:3px 10px; font-size:11px;" onclick="setExperienceAllThemes(${idx}, false)">
                                    Clear Themes
                                </button>
                            </div>
                        </div>
                        <div class="project-theme-cluster">
                            <span class="project-theme-toggle ${isAllSelected ? 'active' : ''}" 
                                  onclick="toggleExperienceTheme(${idx}, 'all')"
                                  style="font-weight:700; border-width:1.5px;">
                                ${isAllSelected ? '★ ALL THEMES' : '☆ SELECT ALL'}
                            </span>
                            ${themeChipsHtml}
                        </div>
                    </div>

                    <div class="m3-form-grid">
                        <div class="m3-field-box">
                            <label class="m3-field-label">Role Title</label>
                            <input type="text" class="m3-input" value="${escapeHtml(exp.role || '')}" placeholder="e.g. Generative AI Intern" onchange="updateExperienceField(${idx}, 'role', this.value)">
                        </div>
                        <div class="m3-field-box">
                            <label class="m3-field-label">Organization / Company</label>
                            <input type="text" class="m3-input" value="${escapeHtml(exp.org || '')}" placeholder="e.g. PG Tech Solutions" onchange="updateExperienceField(${idx}, 'org', this.value)">
                        </div>
                        <div class="m3-field-box full">
                            <label class="m3-field-label">Period / Dates</label>
                            <input type="text" class="m3-input" value="${escapeHtml(exp.period || '')}" placeholder="e.g. Nov 2025 – Present" onchange="updateExperienceField(${idx}, 'period', this.value)">
                        </div>
                        <div class="m3-field-box full">
                            <label class="m3-field-label">Accomplishments &amp; Key Responsibilities (One bullet point per line)</label>
                            ${renderMarkdownEditorHtml({
                                id: `exp-bullets-${idx}`,
                                value: bulletsText,
                                placeholder: 'Type key bullet points, one on each line (supports **bold**, *italic*, <u>underline</u>, `code`, links)...',
                                rows: 5,
                                disabled: false,
                                onchangeAttr: `updateExperienceBullets(${idx}, this.value)`
                            })}
                        </div>

                        <!-- Supporting Links & Documents Repeater (LOR, Credentials, Reports) -->
                        <div class="m3-field-box full" style="border-top:1px dashed #cbd5e1; padding-top:12px; margin-top:8px;">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; flex-wrap:wrap; gap:8px;">
                                <span style="font-size:12px; font-weight:700; color:#0b57d0; text-transform:uppercase; letter-spacing:0.3px; display:flex; align-items:center; gap:4px;">
                                    <span class="material-symbols-outlined" style="font-size:16px;">link</span>
                                    <span>Attached Links &amp; Documents (LOR, Certificate, Paper, Project Link)</span>
                                </span>
                                <div style="display:flex; gap:6px;">
                                    <button type="button" class="m3-btn m3-btn-outlined" style="padding:2px 8px; font-size:11px;" onclick="addExperienceLorLink(${idx})" title="Quick-attach Placement LOR Drive folder">
                                        + Attach Placement LOR
                                    </button>
                                    <button type="button" class="m3-btn m3-btn-tonal" style="padding:2px 8px; font-size:11px;" onclick="addExperienceLink(${idx})">
                                        + Add Link / Doc
                                    </button>
                                </div>
                            </div>
                            <div id="experience-links-container-${idx}" style="display:flex; flex-direction:column; gap:6px;">
                                ${(exp.links || []).map((l, lIdx) => `
                                    <div style="display:flex; gap:8px; align-items:center; background:#ffffff; border:1px solid #e2e8f0; border-radius:6px; padding:6px 10px;">
                                        <input type="text" class="m3-input" style="width:200px; padding:4px 8px; font-size:12px;" value="${escapeHtml(l.label || '')}" placeholder="e.g. Placement LOR" onchange="updateExperienceLink(${idx}, ${lIdx}, 'label', this.value)">
                                        <input type="url" class="m3-input" style="flex:1; padding:4px 8px; font-size:12px;" value="${escapeHtml(l.url || '')}" placeholder="https://..." onchange="updateExperienceLink(${idx}, ${lIdx}, 'url', this.value)">
                                        <button type="button" class="m3-btn m3-btn-danger" style="padding:4px 6px; font-size:11px;" onclick="removeExperienceLink(${idx}, ${lIdx})" title="Remove link">
                                            <span class="material-symbols-outlined" style="font-size:14px;">delete</span>
                                        </button>
                                    </div>
                                `).join('')}
                                ${(!exp.links || exp.links.length === 0) ? `
                                    <span style="font-size:11.5px; color:#94a3b8; font-style:italic;">No documents attached to this role yet. Click "+ Attach Placement LOR" or "+ Add Link / Doc" above.</span>
                                ` : ''}
                            </div>
                        </div>

                        <!-- Role Images / Media Dropzone -->
                        ${renderMediaRepeaterHtml({
                            kind: 'experience',
                            idx,
                            slug: exp.id || exp.org || exp.role || 'experience',
                            images: exp.images,
                            disabled: false
                        })}
                    </div>
                    `}
                </div>
                `;
            }).join('');
        }

        /* ── EXPERIENCE CUSTOM LINKS & LOR REPEATER ── */
        function addExperienceLink(expIdx) {
            const exp = state.profile.experience[expIdx];
            if (!exp.links) exp.links = [];
            exp.links.push({ label: '', url: '' });
            renderExperience();
        }

        function addExperienceLorLink(expIdx) {
            const exp = state.profile.experience[expIdx];
            if (!exp.links) exp.links = [];
            const lorUrl = state.profile.contact?.lor || 'https://drive.google.com/drive/folders/1dt9hjfUmlBzcleVf16jTz26QtQQYuks-?usp=sharing';
            exp.links.push({ label: 'Official Placement LOR (Drive)', url: lorUrl });
            renderExperience();
            showSnackbar('Attached Official Placement LOR Link to this role!');
        }

        function updateExperienceLink(expIdx, linkIdx, field, val) {
            if (state.profile.experience[expIdx]?.links?.[linkIdx]) {
                state.profile.experience[expIdx].links[linkIdx][field] = val;
            }
        }

        function removeExperienceLink(expIdx, linkIdx) {
            if (state.profile.experience[expIdx]?.links) {
                state.profile.experience[expIdx].links.splice(linkIdx, 1);
                renderExperience();
            }
        }

        function addExperience() {
            if (!state.profile.experience) state.profile.experience = [];
            state.profile.experience.unshift({
                id: 'exp_' + Date.now(),
                role: '',
                org: '',
                period: '',
                bullets: [],
                images: [],
                links: [],
                targetThemes: ['all']
            });
            renderExperience();
            showSnackbar('Added blank experience role — fill in details and assign themes.');
        }

        function removeExperience(idx) {
            const removed = state.profile.experience.splice(idx, 1)[0];
            renderExperience();
            showSnackbar(`Deleted role: ${removed ? removed.role : ''}`);
        }

        function updateExperienceField(idx, field, value) {
            state.profile.experience[idx][field] = value;
        }

        function updateExperienceBullets(idx, multilineValue) {
            const bullets = multilineValue
                .split('\n')
                .map(l => l.trim().replace(/^[-*]\s+/, ''))
                .filter(l => l.length > 0);
            state.profile.experience[idx].bullets = bullets;
        }

        function toggleExperienceTheme(idx, themeId) {
            const exp = state.profile.experience[idx];
            if (!exp.targetThemes || !exp.targetThemes.length) {
                exp.targetThemes = [];
            }

            if (themeId === 'all') {
                const isAllSelected = exp.targetThemes.includes('all') || exp.targetThemes.length >= AVAILABLE_THEMES.length;
                if (isAllSelected) {
                    exp.targetThemes = [];
                    showSnackbar(`Removed all themes from "${exp.role}".`);
                } else {
                    exp.targetThemes = ['all'];
                    showSnackbar(`Deployed "${exp.role}" to all themes.`);
                }
                renderExperience();
                return;
            }

            if (exp.targetThemes.includes('all')) {
                exp.targetThemes = AVAILABLE_THEMES.map(t => t.id);
            }

            if (exp.targetThemes.includes(themeId)) {
                exp.targetThemes = exp.targetThemes.filter(t => t !== themeId);
                showSnackbar(`Removed theme '${themeId}' from "${exp.role}".`);
            } else {
                exp.targetThemes.push(themeId);
                showSnackbar(`Added theme '${themeId}' to "${exp.role}".`);
            }

            if (exp.targetThemes.length >= AVAILABLE_THEMES.length) {
                exp.targetThemes = ['all'];
            }

            renderExperience();
        }

        function setExperienceAllThemes(idx, selectAll) {
            const exp = state.profile.experience[idx];
            exp.targetThemes = selectAll ? ['all'] : [];
            renderExperience();
            showSnackbar(selectAll ? `Selected all themes for "${exp.role}"` : `Cleared all themes for "${exp.role}"`);
        }

        /* ── TARGET ROLE RESUME GENERATOR LOGIC ── */
        let selectedRoleProjects = [];
        let selectedRoleSkills = [];

        function populateRoleGenerator() {
            const projects = state.profile.projects || [];
            const allSkills = [...(state.profile.skillsList || []), ...(state.profile.stashedSkills || [])];

            // Default selected projects to top 3 if empty
            if (!selectedRoleProjects.length && projects.length) {
                selectedRoleProjects = projects.slice(0, 3).map(p => p.id || p.title);
            }
            if (!selectedRoleSkills.length && state.profile.skillsList) {
                selectedRoleSkills = (state.profile.skillsList || []).slice(0, 8);
            }

            // Update counts in UI
            const countProjEl = document.getElementById('role-proj-count');
            if (countProjEl) countProjEl.innerText = selectedRoleProjects.length;

            const countSkillsEl = document.getElementById('role-skills-count');
            if (countSkillsEl) countSkillsEl.innerText = selectedRoleSkills.length;

            // Render Projects checklist
            const projContainer = document.getElementById('role-project-selector');
            if (projContainer) {
                projContainer.innerHTML = projects.map(proj => {
                    const id = proj.id || proj.title;
                    const isChecked = selectedRoleProjects.includes(id);
                    return `
                        <label class="role-project-item">
                            <input type="checkbox" class="m3-checkbox" ${isChecked ? 'checked' : ''} onchange="toggleRoleProject('${id}')">
                            <div style="flex:1;">
                                <strong style="color:#0b57d0; font-size:14px;">${escapeHtml(proj.title)}</strong>
                                <div style="font-size:12px; color:#64748b; margin-top:2px;">${escapeHtml(proj.tech)}</div>
                                <div style="font-size:11px; color:#475569; margin-top:2px;">${escapeHtml(proj.description).slice(0, 110)}...</div>
                            </div>
                        </label>
                    `;
                }).join('');
            }

            // Render Skills selector chips
            const skillsContainer = document.getElementById('role-skills-selector');
            if (skillsContainer) {
                skillsContainer.innerHTML = allSkills.map(skill => {
                    const isSelected = selectedRoleSkills.includes(skill);
                    return `
                        <span class="skill-pill-active" style="${isSelected ? 'background:#0b57d0; color:#fff;' : 'background:#e2e8f0; color:#475569;'}" onclick="toggleRoleSkill('${escapeHtml(skill)}')">
                            <span>${escapeHtml(skill)}</span>
                            <span>${isSelected ? '✓' : '+'}</span>
                        </span>
                    `;
                }).join('');
            }
        }

        function toggleRoleProject(id) {
            if (selectedRoleProjects.includes(id)) {
                selectedRoleProjects = selectedRoleProjects.filter(p => p !== id);
            } else {
                selectedRoleProjects.push(id);
            }
            const countProjEl = document.getElementById('role-proj-count');
            if (countProjEl) countProjEl.innerText = selectedRoleProjects.length;
        }

        function toggleRoleSkill(skill) {
            if (selectedRoleSkills.includes(skill)) {
                selectedRoleSkills = selectedRoleSkills.filter(s => s !== skill);
            } else {
                selectedRoleSkills.push(skill);
            }
            populateRoleGenerator();
        }

        function selectRoleProjectsPreset(type) {
            const projects = state.profile.projects || [];
            if (type === 'all') {
                selectedRoleProjects = projects.map(p => p.id || p.title);
            } else if (type === 'top3') {
                selectedRoleProjects = projects.slice(0, 3).map(p => p.id || p.title);
            } else if (type === 'none') {
                selectedRoleProjects = [];
            }
            populateRoleGenerator();
        }

        function selectRoleSkillsPreset(type) {
            const allSkills = [...(state.profile.skillsList || []), ...(state.profile.stashedSkills || [])];
            if (type === 'all') {
                selectedRoleSkills = [...allSkills];
            } else if (type === 'core') {
                selectedRoleSkills = (state.profile.skillsList || []).slice(0, 10);
            } else if (type === 'none') {
                selectedRoleSkills = [];
            }
            populateRoleGenerator();
        }

        function promptAddRoleCustomProject() {
            const title = prompt("Enter New Project Title for this Role Resume:");
            if (!title) return;
            const tech = prompt("Enter Tech Stack (e.g. LangGraph, Python, FastAPI):", "Agentic AI, Python, FastAPI");
            const desc = prompt("Enter Project Description / Accomplishment:", "Architected production-grade workflows with stateful vector retrieval.");
            
            const newProj = {
                id: 'role_proj_' + Date.now(),
                title: title.trim(),
                tech: tech ? tech.trim() : '',
                description: desc ? desc.trim() : '',
                metrics: 'Evaluated on benchmark telemetry',
                year: '2026',
                github: 'https://github.com/KhannaSparsh0001',
                images: [],
                locked: false,
                targetThemes: ['all', 'resume'],
                foundIn: ['role-generator']
            };

            if (!state.profile.projects) state.profile.projects = [];
            state.profile.projects.unshift(newProj);
            selectedRoleProjects.unshift(newProj.id);
            renderProjects();
            populateRoleGenerator();
            showSnackbar(`Added '${title}' and selected it for this role!`);
        }

        async function loadExistingResumePages() {
            const container = document.getElementById('existing-resumes-container');
            if (!container) return;

            try {
                const res = await fetch('/api/resume-pages');
                if (res.ok) {
                    const pages = await res.json();
                    if (!pages.length) {
                        container.innerHTML = '<span style="color:#64748b; font-size:12px;">No custom role pages generated yet. Create one above!</span>';
                        return;
                    }
                    container.innerHTML = pages.map(p => `
                        <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px;">
                            <div style="display:flex; align-items:center; gap:10px;">
                                <span class="material-symbols-outlined" style="color:#0b57d0;">description</span>
                                <div>
                                    <strong style="font-size:13px; color:#1e293b;">${p.filename}</strong>
                                    <span style="font-size:11px; color:#64748b; margin-left:8px;">${Math.round(p.size / 1024)} KB</span>
                                </div>
                            </div>
                            <div style="display:flex; gap:8px;">
                                <a href="${p.url}" target="_blank" class="m3-btn m3-btn-outlined" style="padding:4px 12px; font-size:12px;">
                                    <span class="material-symbols-outlined" style="font-size:14px;">open_in_new</span> Open
                                </a>
                            </div>
                        </div>
                    `).join('');
                    return;
                }
            } catch (err) {}

            // Static fallback
            container.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:10px 14px;">
                    <div><strong style="font-size:13px;">resume.html</strong> (Master Default)</div>
                    <a href="resume.html" target="_blank" class="m3-btn m3-btn-outlined" style="padding:4px 12px; font-size:12px;">Open ↗</a>
                </div>
            `;
        }

        function toggleRoleSkill(skill) {
            if (selectedRoleSkills.includes(skill)) {
                selectedRoleSkills = selectedRoleSkills.filter(s => s !== skill);
            } else {
                selectedRoleSkills.push(skill);
            }
            populateRoleGenerator();
        }

        async function generateTargetedResumePage() {
            const filename = document.getElementById('gen-filename').value.trim() || 'resume-custom.html';
            const roleTitle = document.getElementById('gen-role-title').value.trim();
            const roleMeta = document.getElementById('gen-role-meta').value.trim();
            const summary = document.getElementById('gen-summary').value.trim();

            const allProjects = state.profile.projects || [];
            const featuredProjects = allProjects.filter(p => selectedRoleProjects.includes(p.id || p.title));

            const payload = {
                filename: filename,
                name: state.profile.name || "Sparsh Khanna",
                roleTitle: roleTitle,
                roleMeta: roleMeta,
                summary: summary,
                contact: state.profile.contact,
                skills: selectedRoleSkills,
                projects: featuredProjects
            };

            showSnackbar("Generating targeted resume page on disk...");

            if (isServerOnline) {
                try {
                    const res = await fetch('/api/create-resume-page', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload)
                    });
                    if (res.ok) {
                        const data = await res.json();
                        const resultCard = document.getElementById('gen-result-card');
                        resultCard.style.display = 'block';
                        document.getElementById('gen-result-msg').innerText = `Created ${data.filename} in project root with ${featuredProjects.length} selected projects and ${selectedRoleSkills.length} skills.`;
                        document.getElementById('gen-result-link').href = data.url;
                        loadExistingResumePages();
                        showSnackbar(`✔ Created ${data.filename}! Click Preview to view.`);
                        return;
                    }
                } catch (e) {
                    console.error('API create page error:', e);
                }
            }

            showSnackbar('Note: Server required for writing directly to disk (run node studio-server.js).');
        }

        /* ── CUSTOM WORKSPACE EXTRA LINKS & SUPPORTING DOCS (IMAGE 5) ── */
        function renderExtraContactLinks() {
            const container = document.getElementById('extra-contact-links-container');
            if (!container) return;
            if (!state.profile.contact) state.profile.contact = {};
            if (!state.profile.contact.extraLinks) {
                state.profile.contact.extraLinks = [];
                if (state.profile.contact.lor) {
                    state.profile.contact.extraLinks.push({
                        label: 'Official Placement Letter of Recommendation (LOR)',
                        url: state.profile.contact.lor
                    });
                }
            }

            const list = state.profile.contact.extraLinks;

            if (!list.length) {
                container.innerHTML = `
                    <div style="font-size:12px; color:#94a3b8; font-style:italic; padding:6px 0;">
                        No custom extra links added yet. Click '+ Add Link / Doc' to add LeetCode, Medium, Twitter/X, or Google Drive certifications.
                    </div>
                `;
                return;
            }

            container.innerHTML = list.map((item, idx) => `
                <div style="display:flex; gap:10px; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; padding:8px 12px;">
                    <div style="flex:1; max-width:280px;">
                        <input type="text" class="m3-input" style="font-size:12.5px; padding:6px 10px;" value="${escapeHtml(item.label)}" placeholder="Label (e.g. Official LOR, LeetCode)" onchange="updateExtraContactLink(${idx}, 'label', this.value)">
                    </div>
                    <div style="flex:2;">
                        <input type="url" class="m3-input" style="font-size:12.5px; padding:6px 10px;" value="${escapeHtml(item.url)}" placeholder="https://..." onchange="updateExtraContactLink(${idx}, 'url', this.value)">
                    </div>
                    <button type="button" class="m3-btn m3-btn-danger" style="padding:6px; min-width:auto;" onclick="removeExtraContactLink(${idx})" title="Remove link">
                        <span class="material-symbols-outlined" style="font-size:16px;">delete</span>
                    </button>
                </div>
            `).join('');
        }

        function addExtraContactLink() {
            if (!state.profile.contact) state.profile.contact = {};
            if (!state.profile.contact.extraLinks) state.profile.contact.extraLinks = [];
            state.profile.contact.extraLinks.push({ label: '', url: '' });
            renderExtraContactLinks();
        }

        function removeExtraContactLink(idx) {
            if (state.profile.contact && state.profile.contact.extraLinks) {
                state.profile.contact.extraLinks.splice(idx, 1);
                renderExtraContactLinks();
            }
        }

        function updateExtraContactLink(idx, field, val) {
            if (state.profile.contact && state.profile.contact.extraLinks && state.profile.contact.extraLinks[idx]) {
                state.profile.contact.extraLinks[idx][field] = val;
                // Keep LOR input synchronized
                if (state.profile.contact.extraLinks[idx].label.toLowerCase().includes('lor') && field === 'url') {
                    const lorInput = document.getElementById('prof-lor');
                    if (lorInput) lorInput.value = val;
                }
            }
        }

        function syncLorWithExtraLinks(val) {
            if (!state.profile.contact) state.profile.contact = {};
            state.profile.contact.lor = val;
            if (state.profile.contact.extraLinks) {
                const lorItem = state.profile.contact.extraLinks.find(l => l.label.toLowerCase().includes('lor'));
                if (lorItem) {
                    lorItem.url = val;
                    renderExtraContactLinks();
                }
            }
        }

        /* ── PROJECT CUSTOM LINKS REPEATER (DEMO, DOCS, HARDWARE, PAPERS) ── */
        function addProjectLink(projIdx) {
            const proj = state.profile.projects[projIdx];
            if (proj.locked) {
                showSnackbar(`🔒 "${proj.title}" is locked. Unlock to add links.`);
                return;
            }
            if (!proj.links) proj.links = [];
            proj.links.push({ label: '', url: '' });
            renderProjects();
        }

        function removeProjectLink(projIdx, linkIdx) {
            const proj = state.profile.projects[projIdx];
            if (proj.locked) return;
            if (proj.links) {
                proj.links.splice(linkIdx, 1);
                renderProjects();
            }
        }

        function updateProjectLink(projIdx, linkIdx, field, val) {
            const proj = state.profile.projects[projIdx];
            if (proj.locked) return;
            if (proj.links && proj.links[linkIdx]) {
                proj.links[linkIdx][field] = val;
                // If url changed and label refers to github or demo, keep project top-level synced
                if (field === 'url') {
                    const lbl = (proj.links[linkIdx].label || '').toLowerCase();
                    if (lbl.includes('github') || lbl.includes('repo')) proj.github = val;
                    if (lbl.includes('demo') || lbl.includes('live')) proj.demo = val;
                }
            }
        }

        /* ── IMPLEMENTATION REVIEW MODAL & DIFF PREVIEW ── */
        async function openImplementModal() {
            collectFormData();

            const untitledIdx = (state.profile.skills || []).findIndex(g => g && !(g.category || '').trim());
            if (untitledIdx !== -1) {
                showSnackbar('⚠ Please enter a header name for every Skill Category before implementing.');
                const inp = document.getElementById(`skill-cat-input-${untitledIdx}`);
                if (inp) inp.focus();
                return;
            }

            // 1. Render diff summary
            const diffHtml = generateDiffSummary();
            document.getElementById('implement-diff-view').innerHTML = diffHtml;

            // 2. Render target themes checkboxes
            renderImplementThemeCheckboxes();

            // 3. Render section coverage warnings (Phase 1)
            await renderImplementSectionCoverage();

            // 4. Show dialog
            document.getElementById('implement-modal').style.display = 'flex';
        }

        function closeImplementModal() {
            document.getElementById('implement-modal').style.display = 'none';
        }

        /* ── THEME SECTION COVERAGE & REORDERING DECK (PHASE 1) ── */
        let themeSectionsMap = {};

        async function fetchThemeSections() {
            try {
                const res = await fetch('/api/scan-theme-sections');
                if (res.ok) {
                    themeSectionsMap = await res.json();
                }
            } catch (e) {
                console.warn('Theme sections scan failed:', e);
            }
        }

        function initThemeReorderSelect() {
            const select = document.getElementById('theme-reorder-select');
            if (!select) return;
            select.innerHTML = AVAILABLE_THEMES.map(t => `
                <option value="${t.id}">${t.name} (${t.file})</option>
            `).join('');
            select.value = 'false_test';
        }

        function onSelectThemeForReorder(val) {
            renderThemeSectionReorder();
        }

        function renderThemeSectionReorder() {
            const select = document.getElementById('theme-reorder-select');
            if (!select) return;
            const themeId = select.value || 'false_test';
            const container = document.getElementById('theme-sections-container');
            if (!container) return;

            if (!state.themeConfigs) state.themeConfigs = {};
            if (!state.themeConfigs[themeId]) {
                state.themeConfigs[themeId] = {
                    sectionOrder: ['identity', 'experience', 'projects', 'skills', 'education', 'achievements'],
                    hiddenSections: []
                };
            }

            const config = state.themeConfigs[themeId];
            const order = config.sectionOrder || ['identity', 'experience', 'projects', 'skills', 'education', 'achievements'];
            ['education', 'achievements'].forEach(coreSec => {
                if (!order.includes(coreSec)) order.push(coreSec);
            });
            const hidden = config.hiddenSections || [];
            const secInfo = themeSectionsMap[themeId] || { sections: [], missing: [] };

            // Sync custom sections into reorder deck if they exist
            const customSecs = (state.profile && Array.isArray(state.profile.customSections)) ? state.profile.customSections : [];
            customSecs.forEach(cs => {
                if (cs && cs.id && !order.includes(cs.id)) {
                    order.push(cs.id);
                }
            });
            config.sectionOrder = order;

            // Populate always-visible Core Section Add Panel
            const addPanel = document.getElementById('core-section-add-panel');
            if (addPanel) {
                const coreList = ['identity', 'experience', 'projects', 'skills', 'education', 'achievements'];
                addPanel.innerHTML = `<span style="font-size:12px; font-weight:700; color:#334155; margin-right:4px;">Core Sections:</span>` +
                    coreList.map(sec => {
                        const present = secInfo.sections.includes(sec);
                        if (present) {
                            return `<span class="m3-status-chip online" style="font-size:11px; padding:3px 9px;">✓ ${sec}</span>`;
                        }
                        return `<button type="button" class="m3-btn m3-btn-tonal" style="padding:3px 10px; font-size:11px;" onclick="injectMissingSection('${themeId}', '${sec}')">+ Add ${sec}</button>`;
                    }).join('');
            }

            const sectionMeta = {
                identity: { label: 'Candidate Identity & Summary', icon: 'badge', color: '#0b57d0' },
                experience: { label: 'Work Experience & Leadership', icon: 'work', color: '#137333' },
                projects: { label: 'Portfolio Technical Projects', icon: 'rocket_launch', color: '#ea580c' },
                skills: { label: 'Core Skills & Competencies', icon: 'psychology', color: '#7c3aed' },
                education: { label: 'Education & Academic Degrees', icon: 'school', color: '#0284c7' },
                achievements: { label: 'Honors, Hackathons & Certifications', icon: 'emoji_events', color: '#b45309' }
            };
            customSecs.forEach(cs => {
                if (cs && cs.id) {
                    sectionMeta[cs.id] = { label: cs.title || cs.id, icon: 'extension', color: '#0f766e', isCustom: true };
                }
            });

            container.innerHTML = order.map((sec, idx) => {
                const meta = sectionMeta[sec] || { label: sec.toUpperCase(), icon: 'view_agenda', color: '#475569' };
                const isPresent = secInfo.sections.includes(sec);
                const isHidden = hidden.includes(sec);
                const safeTheme = escapeHtml(themeId);
                const safeSec = escapeHtml(sec);

                return `
                    <div class="realm-row ${isHidden ? 'is-disabled' : ''}"
                         data-section-idx="${idx}"
                         data-theme-id="${safeTheme}">
                        <div style="display:flex; align-items:center; gap:10px; flex:1; min-width:0;">
                            <span class="realm-drag-handle"
                                  tabindex="0"
                                  role="button"
                                  aria-label="Reorder ${escapeHtml(meta.label)}. Press Up or Down arrow to move."
                                  onpointerdown="handleRealmPointerDown(event, this)"
                                  onkeydown="handleSectionHandleKeydown(event, '${safeTheme}', ${idx})"
                                  title="Drag handle or use Up/Down arrows">⠿</span>
                            <span style="font-weight:700; color:#64748b; font-size:12px; min-width:22px;">#${idx + 1}</span>
                            <input type="checkbox" ${!isHidden ? 'checked' : ''} onchange="toggleSectionVisibility('${safeTheme}', '${safeSec}')" style="accent-color:#0b57d0; width:16px; height:16px; cursor:pointer;" title="${isHidden ? 'Show section' : 'Hide section'}">
                            <span class="material-symbols-outlined" style="color:${meta.color}; font-size:20px;">${meta.icon}</span>
                            <span style="font-weight:600; font-size:13px; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(meta.label)}</span>
                            <code style="font-size:11px; color:#475569; background:#f1f5f9; padding:2px 8px; border-radius:4px;">data-section="${safeSec}"</code>
                        </div>

                        <div style="display:flex; align-items:center; gap:8px;">
                            ${isPresent ? `
                                <span style="font-size:10.5px; color:#4338ca; background:#e0e7ff; border-radius:9999px; padding:2px 8px; font-weight:600;">
                                    ✓ Present
                                </span>
                            ` : `
                                <button type="button" class="m3-btn m3-btn-tonal" style="padding:3px 9px; font-size:11px;" onclick="injectMissingSection('${safeTheme}', '${safeSec}')">
                                    + Inject
                                </button>
                            `}
                            <span style="font-size:11px; padding:2px 8px; border-radius:9999px; font-weight:600; background:${!isHidden ? '#f0fdf4' : '#fef2f2'}; color:${!isHidden ? '#15803d' : '#b91c1c'}; border:1px solid ${!isHidden ? '#bbf7d0' : '#fecaca'};">
                                ${!isHidden ? 'Visible' : 'Hidden'}
                            </span>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveThemeSection('${safeTheme}', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move section up">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_upward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveThemeSection('${safeTheme}', ${idx}, 1)" ${idx === order.length - 1 ? 'disabled' : ''} title="Move section down">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_downward</span>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
            renderCustomSectionsList();
            renderCustomSectionTargetThemes();
            renderCustomSectionImagesDraft();
        }

        let editingCustomSectionId = null;
        let customSectionImagesDraft = [];
        let customSectionTargetThemesDraft = ['all'];

        async function uploadStudioImageFile(file, scope, slug) {
            if (!file || !file.type.startsWith('image/')) {
                throw new Error('Only image files are supported.');
            }
            if (file.size > 8 * 1024 * 1024) {
                throw new Error(`${file.name} exceeds 8 MB limit.`);
            }
            const dataUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('Failed to read image file.'));
                reader.readAsDataURL(file);
            });
            const res = await fetch('/api/upload-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ scope, slug, filename: file.name, dataUrl })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.src) {
                throw new Error(data.error || `Upload failed (HTTP ${res.status})`);
            }
            return data.src;
        }

        function handleCustomSectionDrop(event) {
            event.preventDefault();
            const dz = document.getElementById('cs-dropzone');
            if (dz) {
                dz.style.borderColor = '#94a3b8';
                dz.style.background = '#ffffff';
            }
            if (event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files.length) {
                handleCustomSectionFiles(event.dataTransfer.files);
            }
        }

        async function handleCustomSectionFiles(fileList) {
            const files = Array.from(fileList || []).filter(f => f.type && f.type.startsWith('image/'));
            if (!files.length) {
                showSnackbar('Please drop valid image files (PNG, JPG, WebP, GIF).');
                return;
            }
            const rawSlug = (document.getElementById('cs-id')?.value || document.getElementById('cs-title')?.value || 'draft')
                .trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-') || 'draft';

            showSnackbar(`Uploading ${files.length} image${files.length > 1 ? 's' : ''}...`);
            let uploaded = 0;
            for (const f of files) {
                try {
                    const src = await uploadStudioImageFile(f, 'sections', rawSlug);
                    customSectionImagesDraft.push({
                        src,
                        alt: f.name.replace(/\.[^.]+$/, ''),
                        caption: '',
                        targetThemes: ['all']
                    });
                    uploaded++;
                } catch (err) {
                    showSnackbar(`Upload error (${f.name}): ${err.message}`);
                }
            }
            renderCustomSectionImagesDraft();
            if (uploaded > 0) {
                showSnackbar(`✔ Uploaded ${uploaded} image${uploaded > 1 ? 's' : ''} to assets/uploads/sections/${rawSlug}/`);
            }
        }

        function addCustomSectionImageUrl() {
            const urlEl = document.getElementById('cs-image-url');
            const src = (urlEl?.value || '').trim();
            if (!src) return;
            customSectionImagesDraft.push({
                src,
                alt: (document.getElementById('cs-title')?.value || '').trim() || 'Section image',
                caption: '',
                targetThemes: ['all']
            });
            urlEl.value = '';
            renderCustomSectionImagesDraft();
        }

        function updateCustomSectionImageField(idx, field, val) {
            if (!customSectionImagesDraft[idx]) return;
            customSectionImagesDraft[idx][field] = val;
        }

        function toggleCustomSectionImageTheme(idx, themeId, checked) {
            const img = customSectionImagesDraft[idx];
            if (!img) return;
            let targets = Array.isArray(img.targetThemes) ? [...img.targetThemes] : ['all'];
            if (themeId === 'all') {
                targets = checked ? ['all'] : [];
            } else {
                targets = targets.filter(t => t !== 'all');
                if (checked && !targets.includes(themeId)) targets.push(themeId);
                if (!checked) targets = targets.filter(t => t !== themeId);
                if (!targets.length) targets = ['all'];
            }
            img.targetThemes = targets;
            renderCustomSectionImagesDraft();
        }

        function moveCustomSectionImage(idx, dir) {
            const next = idx + dir;
            if (next < 0 || next >= customSectionImagesDraft.length) return;
            const tmp = customSectionImagesDraft[idx];
            customSectionImagesDraft[idx] = customSectionImagesDraft[next];
            customSectionImagesDraft[next] = tmp;
            renderCustomSectionImagesDraft();
        }

        function removeCustomSectionImage(idx) {
            customSectionImagesDraft.splice(idx, 1);
            renderCustomSectionImagesDraft();
        }

        function renderCustomSectionImagesDraft() {
            const box = document.getElementById('cs-images-preview');
            if (!box) return;
            if (!customSectionImagesDraft.length) {
                box.innerHTML = '';
                return;
            }
            const themeChoices = AVAILABLE_THEMES.slice(0, 10);
            box.innerHTML = customSectionImagesDraft.map((img, idx) => {
                const targets = Array.isArray(img.targetThemes) && img.targetThemes.length ? img.targetThemes : ['all'];
                const isAll = targets.includes('all');
                return `
                    <div style="background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px; display:flex; flex-direction:column; gap:8px;">
                        <div style="position:relative; border-radius:6px; overflow:hidden; background:#0f172a; height:110px;">
                            <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.alt || '')}" style="width:100%; height:100%; object-fit:cover; display:block;">
                            <div style="position:absolute; top:6px; right:6px; display:flex; gap:4px;">
                                <button type="button" onclick="moveCustomSectionImage(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} style="background:rgba(15,23,42,0.8); color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">←</button>
                                <button type="button" onclick="moveCustomSectionImage(${idx}, 1)" ${idx === customSectionImagesDraft.length - 1 ? 'disabled' : ''} style="background:rgba(15,23,42,0.8); color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">→</button>
                                <button type="button" onclick="removeCustomSectionImage(${idx})" style="background:#dc2626; color:#fff; border:0; border-radius:4px; padding:2px 6px; cursor:pointer; font-size:11px;">×</button>
                            </div>
                        </div>
                        <div style="font-size:10.5px; color:#64748b; word-break:break-all;"><code>${escapeHtml(img.src)}</code></div>
                        <input type="text" class="m3-input" style="width:100%; box-sizing:border-box; padding:5px 8px; font-size:11.5px;" placeholder="Caption (optional)" value="${escapeHtml(img.caption || '')}" oninput="updateCustomSectionImageField(${idx}, 'caption', this.value)">
                        <div style="border-top:1px solid #e2e8f0; padding-top:6px;">
                            <div style="font-size:10.5px; font-weight:700; color:#334155; margin-bottom:4px;">Show in themes:</div>
                            <div style="display:flex; flex-wrap:wrap; gap:4px;">
                                <label style="display:inline-flex; align-items:center; gap:3px; font-size:10.5px; background:${isAll ? '#dbeafe' : '#f1f5f9'}; padding:2px 6px; border-radius:999px; cursor:pointer;">
                                    <input type="checkbox" ${isAll ? 'checked' : ''} onchange="toggleCustomSectionImageTheme(${idx}, 'all', this.checked)" style="accent-color:#0b57d0;"> All
                                </label>
                                ${themeChoices.map(t => {
                                    const active = !isAll && targets.includes(t.id);
                                    return `<label style="display:inline-flex; align-items:center; gap:3px; font-size:10.5px; background:${active ? '#dcfce7' : '#f8fafc'}; border:1px solid #e2e8f0; padding:2px 6px; border-radius:999px; cursor:pointer;">
                                        <input type="checkbox" ${active ? 'checked' : ''} onchange="toggleCustomSectionImageTheme(${idx}, '${t.id}', this.checked)" style="accent-color:#15803d;"> ${escapeHtml(t.id)}
                                    </label>`;
                                }).join('')}
                            </div>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function toggleCustomSectionTheme(themeId, checked) {
            let targets = Array.isArray(customSectionTargetThemesDraft) ? [...customSectionTargetThemesDraft] : ['all'];
            if (themeId === 'all') {
                targets = checked ? ['all'] : [];
            } else {
                targets = targets.filter(t => t !== 'all');
                if (checked && !targets.includes(themeId)) targets.push(themeId);
                if (!checked) targets = targets.filter(t => t !== themeId);
                if (!targets.length) targets = ['all'];
            }
            customSectionTargetThemesDraft = targets;
            renderCustomSectionTargetThemes();
        }

        function renderCustomSectionTargetThemes() {
            const box = document.getElementById('cs-target-themes');
            if (!box) return;
            const targets = Array.isArray(customSectionTargetThemesDraft) && customSectionTargetThemesDraft.length ? customSectionTargetThemesDraft : ['all'];
            const isAll = targets.includes('all');
            box.innerHTML = `<label style="display:inline-flex; align-items:center; gap:4px; font-size:11.5px; font-weight:600; background:${isAll ? '#dbeafe' : '#ffffff'}; border:1px solid #cbd5e1; padding:3px 9px; border-radius:999px; cursor:pointer;">
                <input type="checkbox" ${isAll ? 'checked' : ''} onchange="toggleCustomSectionTheme('all', this.checked)" style="accent-color:#0b57d0;"> All Themes
            </label>` + AVAILABLE_THEMES.map(t => {
                const checked = !isAll && targets.includes(t.id);
                return `<label style="display:inline-flex; align-items:center; gap:4px; font-size:11.5px; background:${checked ? '#dcfce7' : '#ffffff'}; border:1px solid #cbd5e1; padding:3px 9px; border-radius:999px; cursor:pointer;">
                    <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleCustomSectionTheme('${t.id}', this.checked)" style="accent-color:#15803d;"> ${escapeHtml(t.name)}
                </label>`;
            }).join('');
        }

        function autoSlugCustomSection(title) {
            if (editingCustomSectionId) return;
            const idEl = document.getElementById('cs-id');
            if (!idEl) return;
            idEl.value = String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
        }

        function resetCustomSectionForm() {
            editingCustomSectionId = null;
            customSectionImagesDraft = [];
            customSectionTargetThemesDraft = ['all'];
            const ids = ['cs-title', 'cs-id', 'cs-body', 'cs-image-url'];
            ids.forEach(i => { const el = document.getElementById(i); if (el) el.value = ''; });
            const lbl = document.getElementById('cs-save-label');
            if (lbl) lbl.textContent = 'Save Custom Section';
            renderCustomSectionTargetThemes();
            renderCustomSectionImagesDraft();
        }

        function editCustomSection(secId) {
            const list = (state.profile && Array.isArray(state.profile.customSections)) ? state.profile.customSections : [];
            const sec = list.find(s => s && s.id === secId);
            if (!sec) return;
            editingCustomSectionId = sec.id;
            document.getElementById('cs-title').value = sec.title || '';
            document.getElementById('cs-id').value = sec.id || '';
            document.getElementById('cs-body').value = sec.body || '';
            document.getElementById('cs-image-url').value = '';
            customSectionTargetThemesDraft = Array.isArray(sec.targetThemes) && sec.targetThemes.length ? [...sec.targetThemes] : ['all'];
            customSectionImagesDraft = Array.isArray(sec.images) ? sec.images.map(im => ({
                src: im.src || '',
                alt: im.alt || sec.title || '',
                caption: im.caption || '',
                targetThemes: Array.isArray(im.targetThemes) && im.targetThemes.length ? [...im.targetThemes] : ['all']
            })) : [];
            const lbl = document.getElementById('cs-save-label');
            if (lbl) lbl.textContent = 'Update Custom Section';
            renderCustomSectionTargetThemes();
            renderCustomSectionImagesDraft();
        }

        function saveCustomSection() {
            if (!state.profile) state.profile = {};
            if (!Array.isArray(state.profile.customSections)) state.profile.customSections = [];

            const title = (document.getElementById('cs-title')?.value || '').trim();
            const rawId = (document.getElementById('cs-id')?.value || title).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
            const body = (document.getElementById('cs-body')?.value || '').trim();

            if (!title || !rawId) {
                showSnackbar('Please enter a Section Title and ID.');
                return;
            }
            if (['identity', 'experience', 'projects', 'skills', 'education', 'achievements'].includes(rawId)) {
                showSnackbar(`'${rawId}' is a core section ID — please pick a custom ID.`);
                return;
            }

            const pendingUrl = (document.getElementById('cs-image-url')?.value || '').trim();
            if (pendingUrl) {
                customSectionImagesDraft.push({ src: pendingUrl, alt: title, caption: '', targetThemes: ['all'] });
            }

            const entry = {
                id: rawId,
                title,
                body,
                targetThemes: (Array.isArray(customSectionTargetThemesDraft) && customSectionTargetThemesDraft.length) ? [...customSectionTargetThemesDraft] : ['all'],
                images: customSectionImagesDraft.map(im => ({
                    src: im.src,
                    alt: im.alt || title,
                    caption: im.caption || '',
                    targetThemes: (Array.isArray(im.targetThemes) && im.targetThemes.length) ? [...im.targetThemes] : ['all']
                }))
            };

            const existingIdx = state.profile.customSections.findIndex(s => s && s.id === (editingCustomSectionId || rawId));
            if (existingIdx !== -1) {
                state.profile.customSections[existingIdx] = entry;
                showSnackbar(`✔ Updated custom section '${title}'. Click Save / Implement to persist.`);
            } else {
                state.profile.customSections.push(entry);
                showSnackbar(`✔ Added custom section '${title}'. Inject into a theme or click Implement to persist.`);
            }

            resetCustomSectionForm();
            renderThemeSectionReorder();
        }

        function deleteCustomSection(secId) {
            if (!state.profile || !Array.isArray(state.profile.customSections)) return;
            state.profile.customSections = state.profile.customSections.filter(s => s && s.id !== secId);
            if (state.themeConfigs) {
                Object.keys(state.themeConfigs).forEach(tid => {
                    const c = state.themeConfigs[tid];
                    if (c && Array.isArray(c.sectionOrder)) {
                        c.sectionOrder = c.sectionOrder.filter(s => s !== secId);
                    }
                    if (c && Array.isArray(c.hiddenSections)) {
                        c.hiddenSections = c.hiddenSections.filter(s => s !== secId);
                    }
                });
            }
            showSnackbar(`Removed custom section '${secId}' from Studio state.`);
            renderThemeSectionReorder();
        }

        function renderCustomSectionsList() {
            const box = document.getElementById('custom-sections-list');
            if (!box) return;
            const list = (state.profile && Array.isArray(state.profile.customSections)) ? state.profile.customSections : [];
            const selectedThemeId = document.getElementById('theme-reorder-select')?.value || 'false_test';
            if (!list.length) {
                box.innerHTML = '<div style="font-size:12px; color:#64748b; padding:6px 2px;">No custom sections yet. Create one above to add reusable blocks (Certifications, Awards, Gallery, etc.).</div>';
                return;
            }
            box.innerHTML = list.map(sec => `
                <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; background:#ffffff; border:1px solid #cbd5e1; border-radius:10px; padding:10px 14px;">
                    <div style="min-width:0;">
                        <div style="font-weight:600; font-size:13.5px; color:#0f172a;">${escapeHtml(sec.title || sec.id)}</div>
                        <div style="font-size:11px; color:#64748b;"><code>data-profile-container="custom:${escapeHtml(sec.id)}"</code>${(sec.images && sec.images.length) ? ` · ${sec.images.length} image` : ''}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                        <button type="button" class="m3-btn m3-btn-tonal" style="padding:4px 10px; font-size:11.5px;" onclick="injectMissingSection('${selectedThemeId}', '${escapeHtml(sec.id)}', '${escapeHtml(sec.title || sec.id).replace(/'/g, '&#39;')}')">
                            + Inject into ${escapeHtml(selectedThemeId)}
                        </button>
                        <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:11.5px;" onclick="editCustomSection('${escapeHtml(sec.id)}')">Edit</button>
                        <button type="button" class="m3-btn m3-btn-danger" style="padding:4px 8px; font-size:11.5px;" onclick="deleteCustomSection('${escapeHtml(sec.id)}')">Delete</button>
                    </div>
                </div>
            `).join('');
        }

        function moveThemeSection(themeId, index, direction) {
            const config = state.themeConfigs[themeId];
            if (!config || !config.sectionOrder) return;
            const targetIdx = index + direction;
            if (targetIdx < 0 || targetIdx >= config.sectionOrder.length) return;

            const temp = config.sectionOrder[index];
            config.sectionOrder[index] = config.sectionOrder[targetIdx];
            config.sectionOrder[targetIdx] = temp;

            renderThemeSectionReorder();
            showSnackbar(`Reordered sections for ${themeId}. Click 'Implement Changes' to save.`);
        }

        function toggleSectionVisibility(themeId, sec) {
            const config = state.themeConfigs[themeId];
            if (!config) return;
            if (!config.hiddenSections) config.hiddenSections = [];
            if (config.hiddenSections.includes(sec)) {
                config.hiddenSections = config.hiddenSections.filter(s => s !== sec);
                showSnackbar(`Visible: section '${sec}' for ${themeId}.`);
            } else {
                config.hiddenSections.push(sec);
                showSnackbar(`Hidden: section '${sec}' for ${themeId}.`);
            }
            renderThemeSectionReorder();
        }

        async function injectMissingSection(themeId, section, customTitle = '') {
            showSnackbar(`Injecting '${section}' container into ${themeId}...`);
            try {
                const res = await fetch('/api/inject-theme-section', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ themeId, section, title: customTitle })
                });
                if (res.ok) {
                    const data = await res.json();
                    showSnackbar(`✔ Injected native container for '${section}' into ${data.file}!`);
                    await fetchThemeSections();
                    renderThemeSectionReorder();
                    await renderImplementSectionCoverage();
                }
            } catch (e) {
                console.error('Section inject error:', e);
            }
        }

        async function renderImplementSectionCoverage() {
            // Approach 2: Section management lives in the Themes tab, not as raw HTML injection alerts inside Implement Changes.
            return;
        }

        /* ── UNIVERSAL REALM SWITCHER CONTROLLERS (OPTION 3: CHAMELEON HUD) ── */
        let studioChameleonCurrentSkin = 'fintech';
        let draggedSwitcherIndex = null;

        const CHAMELEON_STUDIO_SKINS = {
            fintech: { label: '▲ EXCHANGE: MULTIVERSE', accent: '#f59e0b', bg: '#0a0d14', border: '#d97706', text: '#f8fafc', font: 'monospace' },
            space: { label: '✦ SECTOR WARP', accent: '#00f0ff', bg: '#030b18', border: '#00f0ff', text: '#e0f2fe', font: 'sans-serif' },
            terminal: { label: 'sparsh@multiverse:~$ switch --theme', accent: '#22c55e', bg: '#000000', border: '#15803d', text: '#4ade80', font: 'monospace' },
            newspaper: { label: '📰 EDITIONS: DAILY COMMIT', accent: '#78350f', bg: '#fcf8f2', border: '#44403c', text: '#1c1917', font: 'serif' },
            arcade: { label: '🕹 [INSERT COIN · SELECT WORLD]', accent: '#00ffff', bg: '#11052c', border: '#ff007f', text: '#ffffff', font: 'monospace' },
            hn: { label: 'Y realms', accent: '#ff6600', bg: '#f6f6ef', border: '#ff6600', text: '#222222', font: 'sans-serif' },
            glass: { label: '🌐 Multiverse Portal', accent: '#38bdf8', bg: '#090d16', border: 'rgba(255, 255, 255, 0.22)', text: '#f8fafc', font: 'sans-serif' }
        };

        function setStudioChameleonSkin(skin) {
            studioChameleonCurrentSkin = skin;
            renderSwitcherDeck();
        }

        let realmDragState = null;

        function animateRealmFLIP(container, firstTopMap, skipEl) {
            const children = Array.from(container.children).filter(el => el !== skipEl);
            const deltas = [];

            children.forEach(el => {
                const firstTop = firstTopMap.get(el) ?? firstTopMap.get(el.dataset?.realmId);
                if (firstTop === undefined) return;
                const lastTop = el.getBoundingClientRect().top;
                const dy = firstTop - lastTop;
                if (Math.abs(dy) > 0.5) {
                    el.style.transition = 'none';
                    el.style.transform = `translate3d(0, ${dy}px, 0)`;
                    deltas.push(el);
                }
            });

            if (!deltas.length) return;
            void container.offsetHeight;

            requestAnimationFrame(() => {
                deltas.forEach(el => {
                    el.style.transition = 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)';
                    el.style.transform = 'translate3d(0, 0, 0)';
                    const clear = () => {
                        el.style.transition = '';
                        el.style.transform = '';
                        el.removeEventListener('transitionend', clear);
                    };
                    el.addEventListener('transitionend', clear);
                    setTimeout(clear, 250);
                });
            });
        }

        function handleRealmPointerDown(e, handleEl) {
            if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
            if (realmDragState) return;

            const row = handleEl.closest('.realm-row, [data-collection-idx]');
            const isSectionRow = row && row.dataset.sectionIdx !== undefined;
            const isCollectionRow = row && row.dataset.collectionKind !== undefined;
            const collectionKind = isCollectionRow ? row.dataset.collectionKind : null;
            const container = isSectionRow
                ? document.getElementById('theme-sections-container')
                : isCollectionRow
                    ? document.getElementById(
                        collectionKind === 'experience' ? 'experience-container'
                            : collectionKind === 'skills' ? 'skill-categories-box'
                                : 'projects-container'
                    )
                    : document.getElementById('switcher-items-container');
            if (!row || !container) return;

            e.preventDefault();

            const fromIdx = Number(
                isSectionRow ? row.dataset.sectionIdx
                    : isCollectionRow ? row.dataset.collectionIdx
                        : row.dataset.realmIdx
            );
            const sectionThemeId = isSectionRow ? row.dataset.themeId : null;
            const rect = row.getBoundingClientRect();
            const startY = e.clientY;
            const liftStartTime = performance.now();

            const placeholder = document.createElement('div');
            placeholder.className = 'realm-row-placeholder';
            placeholder.style.height = `${rect.height}px`;
            placeholder.style.width = `${rect.width}px`;

            container.insertBefore(placeholder, row);
            container.appendChild(row);

            row.style.left = `${rect.left}px`;
            row.style.top = `${rect.top}px`;
            row.style.width = `${rect.width}px`;
            row.style.height = `${rect.height}px`;
            row.style.transform = 'translate3d(0, 0, 0) scale(1)';

            void row.offsetHeight;
            row.classList.add('is-dragging');
            row.style.transform = 'translate3d(0, 0, 0) scale(1.018)';

            const stateObj = {
                fromIdx,
                currentIdx: fromIdx,
                row,
                placeholder,
                container,
                rect,
                startY,
                liftStartTime,
                pointerId: e.pointerId
            };
            realmDragState = stateObj;

            try {
                if (handleEl.setPointerCapture && e.pointerId !== undefined) {
                    handleEl.setPointerCapture(e.pointerId);
                }
            } catch (_) { }

            const onPointerMove = (ev) => {
                if (!realmDragState || ev.pointerId !== stateObj.pointerId) return;
                const dy = ev.clientY - stateObj.startY;

                // Keep cursor tracking 1:1 after initial 180ms lift-scale animation
                if (performance.now() - stateObj.liftStartTime > 180) {
                    row.style.transition = 'box-shadow 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.2s ease';
                }
                row.style.transform = `translate3d(0px, ${dy}px, 0) scale(1.018)`;

                const dragCenterY = stateObj.rect.top + dy + stateObj.rect.height / 2;
                const siblings = Array.from(container.children).filter(
                    el => el !== row && el !== placeholder && (el.classList.contains('realm-row') || el.dataset.collectionIdx !== undefined)
                );

                let targetIdx = siblings.length;
                for (let i = 0; i < siblings.length; i++) {
                    const sibRect = siblings[i].getBoundingClientRect();
                    const sibMid = sibRect.top + sibRect.height / 2;
                    if (dragCenterY < sibMid) {
                        targetIdx = i;
                        break;
                    }
                }

                if (targetIdx !== stateObj.currentIdx) {
                    const firstTopMap = new Map();
                    Array.from(container.children).forEach(el => {
                        if (el !== row) {
                            firstTopMap.set(el, el.getBoundingClientRect().top);
                        }
                    });

                    if (targetIdx >= siblings.length) {
                        container.appendChild(placeholder);
                    } else {
                        container.insertBefore(placeholder, siblings[targetIdx]);
                    }
                    // Keep floating dragged row at end of container while fixed
                    container.appendChild(row);

                    stateObj.currentIdx = targetIdx;
                    animateRealmFLIP(container, firstTopMap, row);
                }
            };

            const finishDrag = (ev) => {
                if (!realmDragState || (ev && ev.pointerId !== undefined && ev.pointerId !== stateObj.pointerId)) return;

                window.removeEventListener('pointermove', onPointerMove);
                window.removeEventListener('pointerup', finishDrag);
                window.removeEventListener('pointercancel', finishDrag);

                const targetRect = placeholder.getBoundingClientRect();
                const finalDx = targetRect.left - stateObj.rect.left;
                const finalDy = targetRect.top - stateObj.rect.top;

                row.classList.remove('is-dragging');
                row.classList.add('is-settling');
                row.style.transition = '';
                row.style.transform = `translate3d(${finalDx}px, ${finalDy}px, 0) scale(1)`;

                let settled = false;
                const completeSettle = () => {
                    if (settled) return;
                    settled = true;
                    row.removeEventListener('transitionend', completeSettle);
                    realmDragState = null;

                    const toIdx = stateObj.currentIdx;
                    if (isCollectionRow && collectionKind) {
                        const list = collectionKind === 'skills' ? state.profile.skills : getMediaCollection(collectionKind);
                        let movedEntry = null;
                        if (Array.isArray(list) && toIdx !== stateObj.fromIdx && list[stateObj.fromIdx]) {
                            movedEntry = list.splice(stateObj.fromIdx, 1)[0];
                            list.splice(toIdx, 0, movedEntry);
                        }
                        if (collectionKind === 'skills') {
                            renderTwoBucketSkills();
                            populateRoleGenerator();
                        } else {
                            rerenderMediaCollection(collectionKind);
                        }
                        if (movedEntry) {
                            scheduleStudioDraftSave();
                            const cid = collectionKind === 'experience' ? 'experience-container' : collectionKind === 'skills' ? 'skill-categories-box' : 'projects-container';
                            const updatedContainer = document.getElementById(cid);
                            const settledCard = updatedContainer?.querySelectorAll('[data-collection-idx]')[toIdx];
                            if (settledCard) {
                                settledCard.classList.add('is-settled');
                                setTimeout(() => settledCard.classList.remove('is-settled'), 560);
                            }
                            const label = collectionKind === 'experience' ? 'role' : collectionKind === 'skills' ? 'skill category' : 'project';
                            showSnackbar(`Moved ${label} to position #${toIdx + 1}.`);
                        }
                        return;
                    }
                    if (isSectionRow && sectionThemeId) {
                        const order = state.themeConfigs?.[sectionThemeId]?.sectionOrder;
                        let movedSec = null;
                        if (Array.isArray(order) && toIdx !== stateObj.fromIdx && order[stateObj.fromIdx]) {
                            movedSec = order.splice(stateObj.fromIdx, 1)[0];
                            order.splice(toIdx, 0, movedSec);
                        }
                        renderThemeSectionReorder();
                        if (movedSec) {
                            const updatedContainer = document.getElementById('theme-sections-container');
                            const settledRow = updatedContainer?.querySelectorAll('.realm-row')[toIdx];
                            if (settledRow) {
                                settledRow.classList.add('is-settled');
                                setTimeout(() => settledRow.classList.remove('is-settled'), 560);
                            }
                            showSnackbar(`Moved section "${movedSec}" to position #${toIdx + 1}`);
                        }
                        return;
                    }

                    const items = state.realmSwitcher.items;
                    let movedItem = null;
                    if (toIdx !== stateObj.fromIdx && items[stateObj.fromIdx]) {
                        movedItem = items.splice(stateObj.fromIdx, 1)[0];
                        items.splice(toIdx, 0, movedItem);
                    }

                    renderSwitcherDeck();

                    if (movedItem) {
                        const updatedContainer = document.getElementById('switcher-items-container');
                        const settledRow = updatedContainer?.querySelectorAll('.realm-row')[toIdx];
                        if (settledRow) {
                            settledRow.classList.add('is-settled');
                            setTimeout(() => settledRow.classList.remove('is-settled'), 560);
                        }
                        showSnackbar(`Pulled and moved "${movedItem.name}" to position #${toIdx + 1}`);
                    }
                };

                row.addEventListener('transitionend', completeSettle);
                setTimeout(completeSettle, 260);
            };

            window.addEventListener('pointermove', onPointerMove);
            window.addEventListener('pointerup', finishDrag);
            window.addEventListener('pointercancel', finishDrag);
        }

        function handleRealmHandleKeydown(e, idx) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveSwitcherItem(idx, -1, true);
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveSwitcherItem(idx, 1, true);
            }
        }

        function handleSectionHandleKeydown(e, themeId, idx) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveThemeSection(themeId, idx, -1);
                document.getElementById('theme-sections-container')?.querySelectorAll('.realm-drag-handle')[Math.max(0, idx - 1)]?.focus();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveThemeSection(themeId, idx, 1);
                const handles = document.getElementById('theme-sections-container')?.querySelectorAll('.realm-drag-handle');
                if (handles && handles.length) handles[Math.min(handles.length - 1, idx + 1)]?.focus();
            }
        }

        function handleSkillCategoryKeydown(e, cIdx) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveSkillCategory(cIdx, -1);
                document.getElementById('skill-categories-box')?.querySelectorAll('.realm-drag-handle')[Math.max(0, cIdx - 1)]?.focus();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveSkillCategory(cIdx, 1);
                const handles = document.getElementById('skill-categories-box')?.querySelectorAll('.realm-drag-handle');
                if (handles && handles.length) handles[Math.min(handles.length - 1, cIdx + 1)]?.focus();
            }
        }

        function handleCollectionHandleKeydown(e, kind, idx) {
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                moveCollectionItem(kind, idx, -1);
                const containerId = kind === 'experience' ? 'experience-container' : 'projects-container';
                document.getElementById(containerId)?.querySelectorAll('.realm-drag-handle')[Math.max(0, idx - 1)]?.focus();
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                moveCollectionItem(kind, idx, 1);
                const containerId = kind === 'experience' ? 'experience-container' : 'projects-container';
                const handles = document.getElementById(containerId)?.querySelectorAll('.realm-drag-handle');
                if (handles && handles.length) handles[Math.min(handles.length - 1, idx + 1)]?.focus();
            }
        }

        function toggleStudioPreviewDropdown() {
            const menu = document.getElementById('studio-preview-dropdown-menu');
            if (menu) {
                menu.style.display = (menu.style.display === 'none' || !menu.style.display) ? 'block' : 'none';
            }
        }
        const DEFAULT_REALM_SWITCHER = {
            enabled: true,
            items: [
                { id: 'win95', name: '⊞ Win95 OS', file: 'index.html', enabled: true },
                { id: 'fintech', name: '▲ HFT Fintech', file: 'theme/modern-fintech.html', enabled: true },
                { id: 'space', name: '✦ Space HUD', file: 'theme/space-theme.html', enabled: true },
                { id: 'terminal', name: '$ Linux Shell', file: 'theme/terminal.html', enabled: true },
                { id: 'newspaper', name: '📰 Daily Commit', file: 'newspaper.html', enabled: true },
                { id: 'resume', name: '≡ Normal Resume', file: 'resume.html', enabled: true },
                { id: 'arcade', name: '🕹 Synthwave Arcade', file: 'theme/arcade.html', enabled: true },
                { id: 'hn', name: 'Y Ask HN', file: 'theme/hacker-news.html', enabled: true },
                { id: 'studio', name: '⬡ Isometric Studio', file: 'theme/isometric-studio.html', enabled: true },
                { id: 'codex', name: '⚔ 16-Bit Obsidian RPG', file: 'theme/obsidian-codex.html', enabled: true },
                { id: 'false_test', name: '🧪 False Test Realm', file: 'theme/false-theme.html', enabled: true },
                { id: 'jyotish', name: '♈ Jyotish / Astrology', file: 'theme/jyotish-ephemeris.html', enabled: false }
            ]
        };

        function ensureRealmSwitcherState() {
            if (!state.realmSwitcher) {
                state.realmSwitcher = JSON.parse(JSON.stringify(DEFAULT_REALM_SWITCHER));
            }
            if (typeof state.realmSwitcher.enabled !== 'boolean') state.realmSwitcher.enabled = true;
            if (!Array.isArray(state.realmSwitcher.items) || !state.realmSwitcher.items.length) {
                state.realmSwitcher.items = JSON.parse(JSON.stringify(DEFAULT_REALM_SWITCHER.items));
            }
        }

        function renderSwitcherDeck() {
            ensureRealmSwitcherState();
            const config = state.realmSwitcher;
            const items = config.items || [];

            const masterToggle = document.getElementById('switcher-master-toggle');
            if (masterToggle) masterToggle.checked = config.enabled !== false;

            const countBadge = document.getElementById('tab-switcher-count');
            const activeCount = items.filter(it => it.enabled !== false).length;
            if (countBadge) countBadge.innerText = `${activeCount}/${items.length}`;

            // 1. Live Interactive Chameleon HUD Preview
            const previewDock = document.getElementById('studio-chameleon-preview-dock');
            if (previewDock) {
                const skinSpec = CHAMELEON_STUDIO_SKINS[studioChameleonCurrentSkin] || CHAMELEON_STUDIO_SKINS.glass;
                if (!config.enabled) {
                    previewDock.innerHTML = '<span style="color:#94a3b8; font-size:12px; font-style:italic;">Switcher Disabled Globally</span>';
                } else {
                    const previewOptionsHtml = items.map(it => {
                        const isEn = it.enabled !== false;
                        return `
                            <div style="display:flex; justify-content:space-between; align-items:center; padding:7px 10px; border-radius:6px; font-size:12px; opacity:${isEn ? '1' : '0.4'}; background:${isEn ? 'rgba(255,255,255,0.06)' : 'transparent'}; margin-bottom:2px; color:${skinSpec.text}; font-family:${skinSpec.font};">
                                <span>${escapeHtml(it.name)}</span>
                                <code style="font-size:10px; opacity:0.6;">${it.file}</code>
                            </div>
                        `;
                    }).join('');

                    previewDock.innerHTML = `
                        <div style="position:relative; display:inline-block;">
                            <button type="button" onclick="toggleStudioPreviewDropdown()" style="display:inline-flex; align-items:center; gap:8px; background:${skinSpec.bg}; color:${skinSpec.text}; border:1px solid ${skinSpec.border}; border-radius:9999px; padding:6px 14px; font-size:12px; font-weight:600; cursor:pointer; font-family:${skinSpec.font}; box-shadow:0 4px 14px rgba(0,0,0,0.4); outline:none;">
                                <span>${skinSpec.label}</span>
                                <span style="background:${skinSpec.accent}; color:#000; font-size:10px; font-weight:800; padding:1px 6px; border-radius:9999px;">${activeCount}</span>
                                <span style="font-size:10px; opacity:0.8;">▾</span>
                            </button>
                            <div id="studio-preview-dropdown-menu" style="display:none; position:absolute; top:calc(100% + 8px); right:0; width:280px; max-height:300px; overflow-y:auto; background:${skinSpec.bg}; border:1px solid ${skinSpec.border}; border-radius:10px; padding:6px; box-shadow:0 12px 32px rgba(0,0,0,0.6); z-index:100;">
                                <div style="font-size:10.5px; font-weight:700; color:${skinSpec.accent}; text-transform:uppercase; padding:4px 8px 6px; border-bottom:1px solid rgba(255,255,255,0.1); margin-bottom:4px; font-family:${skinSpec.font};">
                                    Multiverse Dimensions (${activeCount} Active)
                                </div>
                                ${previewOptionsHtml}
                            </div>
                        </div>
                    `;
                }
            }

            // 2. Switcher Items Manager Cards
            const container = document.getElementById('switcher-items-container');
            if (!container) return;

            container.innerHTML = items.map((it, idx) => {
                const isEnabled = it.enabled !== false;
                const isSpecialNative = it.file === 'index.html' || it.file === 'resume.html';
                const realmId = escapeHtml(it.id || it.file);

                return `
                    <div class="realm-row ${isEnabled ? '' : 'is-disabled'}"
                         data-realm-id="${realmId}"
                         data-realm-idx="${idx}">
                        <div style="display:flex; align-items:center; gap:10px; flex:1;">
                            <span class="realm-drag-handle"
                                  tabindex="0"
                                  role="button"
                                  aria-label="Reorder ${escapeHtml(it.name)}. Press Up or Down arrow to move."
                                  onpointerdown="handleRealmPointerDown(event, this)"
                                  onkeydown="handleRealmHandleKeydown(event, ${idx})"
                                  title="Drag handle or use Up/Down arrows">⠿</span>
                            <span style="font-weight:700; color:#64748b; font-size:12px; min-width:22px;">#${idx + 1}</span>
                            <input type="checkbox" ${isEnabled ? 'checked' : ''} onchange="toggleSwitcherItem(${idx}, this.checked)" style="accent-color:#0b57d0; width:16px; height:16px; cursor:pointer;" title="Toggle visibility in Realm Switcher">
                            <input type="text" value="${escapeHtml(it.name)}" oninput="updateSwitcherItemName(${idx}, this.value)" style="font-weight:600; font-size:13px; color:#0f172a; border:1px solid transparent; background:transparent; border-radius:6px; padding:4px 8px; flex:1; max-width:260px;" onfocus="this.style.borderColor='#93c5fd'; this.style.background='#f8fafc';" onblur="this.style.borderColor='transparent'; this.style.background='transparent';" title="Click to rename display title">
                            <code style="font-size:11.5px; color:#475569; background:#f1f5f9; padding:2px 8px; border-radius:4px;">${it.file}</code>
                        </div>

                        <div style="display:flex; align-items:center; gap:8px;">
                            ${isSpecialNative ? `
                                <span style="font-size:10.5px; color:#4338ca; background:#e0e7ff; border-radius:9999px; padding:2px 8px; font-weight:600;" title="index.html and resume.html retain custom native nav">
                                    Preserved Native
                                </span>
                            ` : ''}

                            <span style="font-size:11px; padding:2px 8px; border-radius:9999px; font-weight:600; background:${isEnabled ? '#f0fdf4' : '#fef2f2'}; color:${isEnabled ? '#15803d' : '#b91c1c'}; border:1px solid ${isEnabled ? '#bbf7d0' : '#fecaca'}; ">
                                ${isEnabled ? 'Active in Switcher' : 'Commented Out'}
                            </span>

                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveSwitcherItem(${idx}, -1)" ${idx === 0 ? 'disabled' : ''} title="Move item up">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_upward</span>
                            </button>
                            <button type="button" class="m3-btn m3-btn-outlined" style="padding:4px 8px; font-size:12px;" onclick="moveSwitcherItem(${idx}, 1)" ${idx === items.length - 1 ? 'disabled' : ''} title="Move item down">
                                <span class="material-symbols-outlined" style="font-size:16px;">arrow_downward</span>
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        function toggleMasterSwitcher(enabled) {
            ensureRealmSwitcherState();
            state.realmSwitcher.enabled = enabled;
            renderSwitcherDeck();
            showSnackbar(enabled ? 'Global Realm Switcher enabled!' : 'Global Realm Switcher disabled across all themes.');
        }

        function toggleSwitcherItem(idx, enabled) {
            ensureRealmSwitcherState();
            if (!state.realmSwitcher.items[idx]) return;
            state.realmSwitcher.items[idx].enabled = enabled;
            renderSwitcherDeck();
            const item = state.realmSwitcher.items[idx];
            showSnackbar(`${enabled ? '✔ Activated' : '⊘ Commented out'} "${item.name}" in realm switcher.`);
        }

        function moveSwitcherItem(idx, dir, restoreFocus) {
            ensureRealmSwitcherState();
            if (realmDragState) return;

            const items = state.realmSwitcher.items;
            const targetIdx = idx + dir;
            if (targetIdx < 0 || targetIdx >= items.length) return;

            const container = document.getElementById('switcher-items-container');
            const firstTopMap = new Map();
            if (container) {
                container.querySelectorAll('.realm-row').forEach(el => {
                    if (el.dataset.realmId) {
                        firstTopMap.set(el.dataset.realmId, el.getBoundingClientRect().top);
                    }
                });
            }

            const movedItem = items[idx];
            items[idx] = items[targetIdx];
            items[targetIdx] = movedItem;
            renderSwitcherDeck();

            if (container) {
                animateRealmFLIP(container, firstTopMap);
                const movedRow = container.querySelectorAll('.realm-row')[targetIdx];
                if (movedRow) {
                    movedRow.classList.add('is-settled');
                    setTimeout(() => movedRow.classList.remove('is-settled'), 560);
                    if (restoreFocus) {
                        const handle = movedRow.querySelector('.realm-drag-handle');
                        if (handle) handle.focus({ preventScroll: true });
                    }
                }
            }
        }

        function updateSwitcherItemName(idx, name) {
            ensureRealmSwitcherState();
            if (!state.realmSwitcher.items[idx]) return;
            state.realmSwitcher.items[idx].name = name;
            const previewSelect = document.getElementById('preview-realm-select');
            if (previewSelect) {
                const activeCount = state.realmSwitcher.items.filter(it => it.enabled !== false).length;
                previewSelect.innerHTML = `
                    <option value="" disabled selected>Switch Realm (${activeCount} Active)</option>
                    ${state.realmSwitcher.items.map(it => {
                        if (it.enabled !== false) return `<option value="${it.file}">${escapeHtml(it.name)}</option>`;
                        return `<option value="${it.file}" disabled style="color:#94a3b8; font-style:italic;">${escapeHtml(it.name)} (Disabled/Commented)</option>`;
                    }).join('')}
                `;
            }
        }

        function setAllSwitcherItems(enableAll) {
            ensureRealmSwitcherState();
            state.realmSwitcher.items.forEach(it => { it.enabled = enableAll; });
            renderSwitcherDeck();
            showSnackbar(enableAll ? 'All themes enabled in switcher!' : 'All themes disabled/commented in switcher.');
        }

        /* ── GRANULAR ACTIONABLE DELTA DIFF CALCULATOR ── */
        function generateDiffSummary() {
            const curr = state;
            const base = initialSnapshot || { activeThemes: [], profile: {} };
            const p = curr.profile || {};
            const bp = base.profile || {};

            const diffSections = [];

            const chipAdd = (text) => `<span style="display:inline-flex; align-items:center; gap:4px; background:#f0fdf4; color:#15803d; border:1px solid #bbf7d0; border-radius:6px; padding:2px 8px; font-weight:600; font-size:11.5px; margin:2px 0;">+ ${escapeHtml(text)}</span>`;
            const chipMod = (text) => `<span style="display:inline-flex; align-items:center; gap:4px; background:#eff6ff; color:#1d4ed8; border:1px solid #bfdbfe; border-radius:6px; padding:2px 8px; font-weight:600; font-size:11.5px; margin:2px 0;">~ ${escapeHtml(text)}</span>`;
            const chipDel = (text) => `<span style="display:inline-flex; align-items:center; gap:4px; background:#fef2f2; color:#b91c1c; border:1px solid #fecaca; border-radius:6px; padding:2px 8px; font-weight:600; font-size:11.5px; margin:2px 0;">- ${escapeHtml(text)}</span>`;
            const chipComment = (text) => `<span style="display:inline-flex; align-items:center; gap:4px; background:#f8fafc; color:#475569; border:1px solid #cbd5e1; border-radius:6px; padding:2px 8px; font-weight:600; font-size:11px; font-family:monospace; margin:2px 0;">&lt;!-- ${escapeHtml(text)} --&gt;</span>`;

            // 1. Candidate Identity & Direct Fields
            const identityChanges = [];
            if (p.name !== bp.name) identityChanges.push(chipMod(`Name: "${bp.name || ''}" → "${p.name || ''}"`));
            if (p.title !== bp.title) identityChanges.push(chipMod(`Title: "${bp.title || ''}" → "${p.title || ''}"`));
            if (p.tagline !== bp.tagline) identityChanges.push(chipMod('Tagline updated'));
            if (p.location !== bp.location) identityChanges.push(chipMod(`Location: "${p.location || ''}"`));
            if (p.summary !== bp.summary) identityChanges.push(chipMod('Summary refined'));
            if ((p.avatar || 'pfp.png') !== (bp.avatar || 'pfp.png')) identityChanges.push(chipMod(`Avatar: "${p.avatar || 'pfp.png'}"`));
            if (p.contact?.email !== bp.contact?.email) identityChanges.push(chipMod(`Email: "${p.contact?.email || ''}"`));
            if (p.contact?.lor !== bp.contact?.lor) identityChanges.push(chipMod('Placement LOR Link modified'));

            if (identityChanges.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">👤 Identity &amp; Contact:</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${identityChanges.join('')}</div>
                    </div>
                `);
            }

            // 2. Work Experience (Roles)
            const currExps = p.experience || [];
            const baseExps = bp.experience || [];
            const expActions = [];

            currExps.forEach((cExp) => {
                const bExp = baseExps.find(b => (b.id && b.id === cExp.id) || (b.role === cExp.role && b.org === cExp.org));
                if (!bExp) {
                    const targets = (cExp.targetThemes || ['all']).join(', ');
                    expActions.push(chipAdd(`Added Role: "${cExp.role || 'New Role'}" at ${cExp.org || 'Company'} [Target Themes: ${targets}]`));
                } else {
                    const changedFields = [];
                    if (cExp.role !== bExp.role) changedFields.push('title');
                    if (cExp.org !== bExp.org) changedFields.push('org');
                    if (cExp.period !== bExp.period) changedFields.push('dates');
                    if (JSON.stringify(cExp.bullets) !== JSON.stringify(bExp.bullets)) changedFields.push('bullets');
                    if (JSON.stringify(cExp.targetThemes) !== JSON.stringify(bExp.targetThemes)) changedFields.push('theme targets');
                    if (JSON.stringify(cExp.links) !== JSON.stringify(bExp.links)) changedFields.push('attached LOR/links');
                    if (JSON.stringify(cExp.images) !== JSON.stringify(bExp.images)) changedFields.push('images');
                    if (changedFields.length) {
                        expActions.push(chipMod(`Modified Role: "${cExp.role}" (${changedFields.join(', ')})`));
                    }
                }
            });

            baseExps.forEach(bExp => {
                const stillExists = currExps.some(c => (c.id && c.id === bExp.id) || (c.role === bExp.role && c.org === bExp.org));
                if (!stillExists) {
                    expActions.push(chipDel(`Removed Role: "${bExp.role}" at ${bExp.org}`));
                }
            });

            if (expActions.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">💼 Work Experience &amp; Roles (${expActions.length} Delta${expActions.length > 1 ? 's' : ''}):</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${expActions.join('')}</div>
                    </div>
                `);
            }

            // 3. Portfolio Projects
            const currProjs = p.projects || [];
            const baseProjs = bp.projects || [];
            const projActions = [];

            currProjs.forEach(cProj => {
                const bProj = baseProjs.find(b => (b.id && b.id === cProj.id) || b.title === cProj.title);
                if (!bProj) {
                    projActions.push(chipAdd(`Added Project: "${cProj.title || 'New Project'}" (${cProj.tech || 'Tech'})`));
                } else {
                    const changes = [];
                    if (cProj.title !== bProj.title) changes.push('title');
                    if (cProj.description !== bProj.description) changes.push('desc');
                    if (cProj.tech !== bProj.tech) changes.push('tech');
                    if (JSON.stringify(cProj.targetThemes) !== JSON.stringify(bProj.targetThemes)) changes.push('theme targets');
                    if (JSON.stringify(cProj.links) !== JSON.stringify(bProj.links)) changes.push('custom links');
                    if (JSON.stringify(cProj.images) !== JSON.stringify(bProj.images)) changes.push('images');
                    if (changes.length) {
                        projActions.push(chipMod(`Modified Project: "${cProj.title}" (${changes.join(', ')})`));
                    }
                }
            });

            baseProjs.forEach(bProj => {
                const stillExists = currProjs.some(c => (c.id && c.id === bProj.id) || c.title === bProj.title);
                if (!stillExists) {
                    projActions.push(chipDel(`Removed Project: "${bProj.title}"`));
                }
            });

            if (projActions.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">🚀 Portfolio Projects (${projActions.length} Delta${projActions.length > 1 ? 's' : ''}):</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${projActions.join('')}</div>
                    </div>
                `);
            }

            // 4. Skills Stash vs Active
            const currActiveSkills = p.skillsList || [];
            const baseActiveSkills = bp.skillsList || [];
            const activatedSkills = currActiveSkills.filter(s => !baseActiveSkills.includes(s));
            const stashedSkills = baseActiveSkills.filter(s => !currActiveSkills.includes(s));
            const skillActions = [];

            if (activatedSkills.length) {
                skillActions.push(chipAdd(`Activated Skill${activatedSkills.length > 1 ? 's' : ''}: ${activatedSkills.join(', ')}`));
            }
            if (stashedSkills.length) {
                skillActions.push(chipMod(`↓ Stashed to Bank: ${stashedSkills.join(', ')}`));
            }

            if (skillActions.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">💡 Technical Skills:</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${skillActions.join('')}</div>
                    </div>
                `);
            }

            // 5. Realm Switcher Configuration
            const currSwitcher = curr.realmSwitcher || { enabled: true, items: [] };
            const baseSwitcher = base.realmSwitcher || { enabled: true, items: [] };
            const switcherActions = [];

            if (currSwitcher.enabled !== baseSwitcher.enabled) {
                switcherActions.push(currSwitcher.enabled ? chipAdd('Global Switcher Activated') : chipDel('Global Switcher Disabled Globally'));
            }

            const currItems = currSwitcher.items || [];
            const baseItems = baseSwitcher.items || [];

            currItems.forEach(cIt => {
                const bIt = baseItems.find(b => b.id === cIt.id || b.file === cIt.file);
                if (bIt) {
                    if (cIt.enabled === false && bIt.enabled !== false) {
                        switcherActions.push(chipComment(`Commented Out: "${cIt.name}" (${cIt.file}) in templates`));
                    } else if (cIt.enabled !== false && bIt.enabled === false) {
                        switcherActions.push(chipAdd(`Uncommented / Restored: "${cIt.name}" in switcher`));
                    }
                    if (cIt.name !== bIt.name) {
                        switcherActions.push(chipMod(`Renamed Realm: "${bIt.name}" → "${cIt.name}"`));
                    }
                }
            });

            const currOrderFiles = currItems.map(it => it.file).join(',');
            const baseOrderFiles = baseItems.map(it => it.file).join(',');
            if (currOrderFiles && baseOrderFiles && currOrderFiles !== baseOrderFiles) {
                switcherActions.push(chipMod('Reordered Realm Switcher sequence'));
            }

            if (switcherActions.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">🌐 Universal Realm Switcher (${switcherActions.length} Delta${switcherActions.length > 1 ? 's' : ''}):</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${switcherActions.join('')}</div>
                    </div>
                `);
            }

            // 5b. Custom Sections
            const currCustom = p.customSections || [];
            const baseCustom = bp.customSections || [];
            if (JSON.stringify(currCustom) !== JSON.stringify(baseCustom)) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">🧩 Custom Sections:</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${chipMod(`Updated custom sections (${currCustom.length} defined)`)}</div>
                    </div>
                `);
            }

            // 6. Section Ordering Configurations
            const currThemeConfigs = curr.themeConfigs || {};
            const baseThemeConfigs = base.themeConfigs || {};
            const themeConfigChanges = [];

            Object.keys(currThemeConfigs).forEach(tId => {
                const cConf = currThemeConfigs[tId];
                const bConf = baseThemeConfigs[tId] || {};
                if (JSON.stringify(cConf.sectionOrder) !== JSON.stringify(bConf.sectionOrder)) {
                    themeConfigChanges.push(chipMod(`Updated Section Order for ${tId}: [${(cConf.sectionOrder || []).join(' → ')}]`));
                }
            });

            if (themeConfigChanges.length) {
                diffSections.push(`
                    <div style="margin-bottom:10px;">
                        <div style="font-weight:700; color:#0b57d0; font-size:12.5px; margin-bottom:4px;">📑 Theme Section Layouts:</div>
                        <div style="display:flex; flex-direction:column; gap:4px; padding-left:8px;">${themeConfigChanges.join('')}</div>
                    </div>
                `);
            }

            const badge = document.getElementById('diff-status-badge');
            if (!diffSections.length) {
                if (badge) {
                    badge.textContent = 'No Pending Edits';
                    badge.className = 'm3-status-chip';
                }
                return `<div style="font-size:12.5px; color:#64748b;">No pending content changes since your last save. You can still adjust target themes below and click <strong>Confirm &amp; Implement</strong> to update <code>data/profile.json</code>.</div>`;
            }
            if (badge) {
                badge.textContent = `${diffSections.length} Section${diffSections.length > 1 ? 's' : ''} Changed`;
                badge.className = 'm3-status-chip online';
            }
            return diffSections.join('');
        }

        async function copyDiffAsCommitMessage() {
            const diffEl = document.getElementById('implement-diff-view');
            if (!diffEl) return;

            const lines = [];
            const sections = diffEl.querySelectorAll(':scope > div');
            sections.forEach(sec => {
                const text = (sec.innerText || sec.textContent || '')
                    .replace(/\s*\n\s*/g, '\n')
                    .split('\n')
                    .map(l => l.trim())
                    .filter(Boolean);
                text.forEach((line, idx) => {
                    if (idx === 0 && /:$/.test(line)) {
                        lines.push(line.replace(/:\s*$/, ''));
                    } else if (/^[+~-]\s/.test(line)) {
                        lines.push(`- ${line.replace(/^[+~-]\s*/, '')}`);
                    } else {
                        lines.push(line);
                    }
                });
                if (lines.length && lines[lines.length - 1] !== '') lines.push('');
            });

            const body = lines.join('\n').trim();
            if (!body || /No pending content changes/i.test(body)) {
                showSnackbar('No pending changes to copy.');
                return;
            }

            const commitMsg = `chore(portfolio): update profile content via SPARSH Studio\n\n${body}`;
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(commitMsg);
                } else {
                    const ta = document.createElement('textarea');
                    ta.value = commitMsg;
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand('copy');
                    document.body.removeChild(ta);
                }
                showSnackbar('✔ Copied commit message to clipboard!');
            } catch (err) {
                showSnackbar(`Copy failed: ${err.message}`);
            }
        }

        function getThemeSyncMode(theme) {
            if (theme.id === 'resume') {
                return { label: 'Baked', bg: '#dbeafe', color: '#1d4ed8' };
            }
            const info = themeSectionsMap[theme.id];
            if (theme.id === 'neural' || theme.id === 'false_test' || (info && Array.isArray(info.sections) && info.sections.length > 0)) {
                return { label: 'Hydrated', bg: '#dcfce7', color: '#15803d' };
            }
            return { label: 'Manual', bg: '#f1f5f9', color: '#475569' };
        }

        function renderImplementThemeCheckboxes() {
            const grid = document.getElementById('implement-themes-grid');
            if (!grid) return;
            const currentActive = state.activeThemes || [];

            grid.innerHTML = AVAILABLE_THEMES.map(theme => {
                const isChecked = currentActive.includes(theme.id) || currentActive.includes('all');
                const mode = getThemeSyncMode(theme);
                return `
                    <label style="display:flex; align-items:center; gap:8px; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:8px 12px; cursor:pointer; user-select:none; font-size:12.5px; min-width:0;">
                        <input type="checkbox" id="modal-theme-chk-${theme.id}" value="${theme.id}" ${isChecked ? 'checked' : ''} style="accent-color:#0b57d0; width:16px; height:16px; flex-shrink:0;">
                        <div style="min-width:0; flex:1;">
                            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
                                <span style="font-weight:600; color:#0f172a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(theme.name)}</span>
                                <span style="font-size:10px; font-weight:700; padding:1px 6px; border-radius:999px; background:${mode.bg}; color:${mode.color}; flex-shrink:0;">${mode.label}</span>
                            </div>
                            <div style="font-size:11px; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(theme.file)}</div>
                        </div>
                    </label>
                `;
            }).join('');
        }

        function toggleImplementAllThemes(check) {
            AVAILABLE_THEMES.forEach(t => {
                const chk = document.getElementById(`modal-theme-chk-${t.id}`);
                if (chk) chk.checked = check;
            });
        }

        async function executeImplementation() {
            collectFormData();

            const btn = document.getElementById('btn-confirm-implement');
            btn.disabled = true;
            btn.innerHTML = `<span class="material-symbols-outlined" style="animation:spin 1s linear infinite;">sync</span> Implementing...`;

            // Gather chosen themes from modal
            const chosenThemes = [];
            AVAILABLE_THEMES.forEach(t => {
                const chk = document.getElementById(`modal-theme-chk-${t.id}`);
                if (chk && chk.checked) chosenThemes.push(t.id);
            });

            state.activeThemes = chosenThemes;
            const shouldBake = document.getElementById('chk-bake-html').checked;

            if (isServerOnline) {
                try {
                    const res = await fetch('/api/implement', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            state: state,
                            targetThemes: chosenThemes,
                            bakeHtml: shouldBake
                        })
                    });
                    if (res.ok) {
                        const data = await res.json();
                        initialSnapshot = JSON.parse(JSON.stringify(state));
                        clearStudioDraft();
                        closeImplementModal();
                        const altered = data.alteredFiles || [];
                        showSnackbar(`✔ Implemented successfully! Altered ${altered.length} theme HTML file${altered.length === 1 ? '' : 's'} directly on disk.`);
                        // Sync UI checkboxes
                        AVAILABLE_THEMES.forEach(t => {
                            const mainChk = document.getElementById(`m3-theme-chk-${t.id}`);
                            if (mainChk) {
                                mainChk.checked = chosenThemes.includes(t.id);
                                handleThemeCheck(t.id);
                            }
                        });
                        return;
                    }
                    const errData = await res.json().catch(() => ({}));
                    showSnackbar(`✖ Implementation failed: ${errData.error || `HTTP ${res.status}`}`);
                    return;
                } catch (e) {
                    console.error('Implement API error:', e);
                    showSnackbar(`✖ Implementation failed: ${e.message || 'Server error'}`);
                    return;
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = `<span class="material-symbols-outlined">rocket_launch</span> Confirm &amp; Implement`;
                }
            }

            // Static fallback
            closeImplementModal();
            saveProfile();
        }

        function collectFormData() {
            const activeThemes = [];
            AVAILABLE_THEMES.forEach(t => {
                const chk = document.getElementById(`m3-theme-chk-${t.id}`);
                if (chk && chk.checked) activeThemes.push(t.id);
            });

            state.activeThemes = activeThemes;
            state.profile.name = document.getElementById('prof-name').value;
            state.profile.title = document.getElementById('prof-title').value;
            state.profile.tagline = document.getElementById('prof-tagline').value;
            state.profile.location = document.getElementById('prof-location').value;
            const summaryInput = document.getElementById('prof-summary');
            if (summaryInput) state.profile.summary = summaryInput.value;
            const avatarInput = document.getElementById('prof-avatar');
            if (avatarInput) state.profile.avatar = avatarInput.value.trim() || 'pfp.png';

            if (!state.profile.contact) state.profile.contact = {};
            state.profile.contact.email = document.getElementById('prof-email').value;
            state.profile.contact.github = document.getElementById('prof-github').value;
            state.profile.contact.linkedin = document.getElementById('prof-linkedin').value;
            state.profile.contact.lor = document.getElementById('prof-lor').value;

            // Synchronize LOR with extraLinks
            if (state.profile.contact.extraLinks) {
                const lorItem = state.profile.contact.extraLinks.find(l => l.label.toLowerCase().includes('lor'));
                if (lorItem && state.profile.contact.lor) {
                    lorItem.url = state.profile.contact.lor;
                }
            }
        }

        async function saveProfile() {
            collectFormData();

            if (isServerOnline) {
                try {
                    const res = await fetch('/api/profile', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(state, null, 2)
                    });
                    if (res.ok) {
                        initialSnapshot = JSON.parse(JSON.stringify(state));
                        clearStudioDraft();
                        showSnackbar('✔ Profile saved to data/profile.json & synced to themes!');
                        return;
                    }
                    const errData = await res.json().catch(() => ({}));
                    showSnackbar(`✖ Save failed: ${errData.error || `HTTP ${res.status}`}`);
                    return;
                } catch (e) {
                    console.error('API save failed:', e);
                }
            }

            // Fallback for static file usage
            const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'profile.json';
            a.click();
            URL.revokeObjectURL(url);
            showSnackbar('✔ Downloaded profile.json (Save into data/profile.json)');
        }

        let snackbarTimer = null;
        function showSnackbar(msg, actionLabel, actionFn) {
            const el = document.getElementById('m3-snackbar');
            const actionBtn = document.getElementById('snackbar-action-btn');
            document.getElementById('snackbar-text').innerText = msg;
            if (actionBtn) {
                if (actionLabel && typeof actionFn === 'function') {
                    actionBtn.textContent = actionLabel;
                    actionBtn.style.display = 'inline-block';
                    actionBtn.onclick = () => {
                        actionBtn.style.display = 'none';
                        actionFn();
                    };
                } else {
                    actionBtn.style.display = 'none';
                    actionBtn.onclick = null;
                }
            }
            el.classList.add('show');
            clearTimeout(snackbarTimer);
            snackbarTimer = setTimeout(() => {
                el.classList.remove('show');
                if (actionBtn) actionBtn.style.display = 'none';
            }, actionLabel ? 5200 : 3800);
        }

        function openJsonModal() {
            collectFormData();
            document.getElementById('json-preview').textContent = JSON.stringify(state, null, 2);
            document.getElementById('json-modal').style.display = 'flex';
        }

        function closeJsonModal(e) {
            document.getElementById('json-modal').style.display = 'none';
        }

        function escapeHtml(str) {
            return (str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
        }

        function renderRichMarkdown(text, inlineOnly = false) {
            if (!text) return '';
            const renderInline = (raw) => {
                const codeTokens = [];
                let safe = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
                    const idx = codeTokens.length;
                    codeTokens.push(`<code>${code}</code>`);
                    return `\u0000CODE${idx}\u0000`;
                });
                safe = safe.replace(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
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
                    blocks.push(`<ul>${items.join('')}</ul>`);
                    continue;
                }
                if (/^\s*\d+\.\s+/.test(line)) {
                    const items = [];
                    while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                        items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
                        i++;
                    }
                    blocks.push(`<ol>${items.join('')}</ol>`);
                    continue;
                }
                const paraLines = [];
                while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
                    paraLines.push(renderInline(lines[i]));
                    i++;
                }
                blocks.push(`<p>${paraLines.join('<br>')}</p>`);
            }

            return blocks.join('');
        }

        function renderMarkdownEditorHtml({ id, value, placeholder, rows = 4, disabled = false, onchangeAttr = '' }) {
            const disAttr = disabled ? 'disabled' : '';
            return `
                <div class="md-editor-wrap" data-md-editor="${id}">
                    <div class="md-editor-header">
                        <div class="md-tabs">
                            <button type="button" class="md-tab-btn active" data-md-tab="write" onclick="switchMdMode('${id}', 'write')">Write</button>
                            <button type="button" class="md-tab-btn" data-md-tab="preview" onclick="switchMdMode('${id}', 'preview')">Preview</button>
                        </div>
                        <div class="md-toolbar">
                            <button type="button" class="md-tool-btn" ${disAttr} title="Bold (Ctrl+B)" onclick="applyMdFormat('${id}', 'bold')"><strong>B</strong></button>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Italic (Ctrl+I)" onclick="applyMdFormat('${id}', 'italic')"><em>I</em></button>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Underline (Ctrl+U)" onclick="applyMdFormat('${id}', 'underline')"><u>U</u></button>
                            <span class="md-tool-sep"></span>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Bullet List" onclick="applyMdFormat('${id}', 'ul')">
                                <span class="material-symbols-outlined" style="font-size:16px;">format_list_bulleted</span>
                            </button>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Numbered List" onclick="applyMdFormat('${id}', 'ol')">
                                <span class="material-symbols-outlined" style="font-size:16px;">format_list_numbered</span>
                            </button>
                            <span class="md-tool-sep"></span>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Inline Code" onclick="applyMdFormat('${id}', 'code')">
                                <span class="material-symbols-outlined" style="font-size:16px;">code</span>
                            </button>
                            <button type="button" class="md-tool-btn" ${disAttr} title="Insert Link" onclick="applyMdFormat('${id}', 'link')">
                                <span class="material-symbols-outlined" style="font-size:16px;">link</span>
                            </button>
                        </div>
                    </div>
                    <textarea id="${id}" class="m3-textarea md-textarea" rows="${rows}" placeholder="${escapeHtml(placeholder || '')}" ${disAttr} onkeydown="handleMdKeydown(event, '${id}')" onchange="${onchangeAttr}">${escapeHtml(value || '')}</textarea>
                    <div id="${id}-preview" class="md-preview-box"></div>
                    <div class="md-editor-footer">
                        <span>Markdown supported &bull; Ctrl+B / Ctrl+I / Ctrl+U</span>
                        <span>Text &amp; links only (no images)</span>
                    </div>
                </div>
            `;
        }

        function switchMdMode(editorId, mode) {
            const wrap = document.querySelector(`[data-md-editor="${editorId}"]`);
            const textarea = document.getElementById(editorId);
            const preview = document.getElementById(`${editorId}-preview`);
            if (!wrap || !textarea || !preview) return;

            wrap.querySelectorAll('.md-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.mdTab === mode);
            });

            if (mode === 'preview') {
                const rendered = renderRichMarkdown(textarea.value);
                preview.innerHTML = rendered || '<span style="color:#94a3b8; font-style:italic;">Nothing to preview.</span>';
                textarea.style.display = 'none';
                preview.style.display = 'block';
            } else {
                preview.style.display = 'none';
                textarea.style.display = 'block';
                textarea.focus();
            }
        }

        function applyMdFormat(editorId, formatType) {
            const textarea = document.getElementById(editorId);
            if (!textarea || textarea.disabled) return;
            if (textarea.style.display === 'none') switchMdMode(editorId, 'write');

            const start = textarea.selectionStart;
            const end = textarea.selectionEnd;
            const value = textarea.value;
            const selected = value.slice(start, end);

            const wrapSelection = (before, after, placeholder) => {
                const inner = selected || placeholder;
                const replacement = before + inner + after;
                textarea.setRangeText(replacement, start, end, 'select');
                if (!selected) {
                    textarea.setSelectionRange(start + before.length, start + before.length + inner.length);
                }
            };

            if (formatType === 'bold') {
                wrapSelection('**', '**', 'bold text');
            } else if (formatType === 'italic') {
                wrapSelection('*', '*', 'italic text');
            } else if (formatType === 'underline') {
                wrapSelection('<u>', '</u>', 'underlined text');
            } else if (formatType === 'code') {
                wrapSelection('`', '`', 'code');
            } else if (formatType === 'link') {
                const url = prompt('Enter link URL (https://...):', 'https://');
                if (!url || !/^https?:\/\//i.test(url.trim())) return;
                const label = selected || 'link text';
                const replacement = `[${label}](${url.trim()})`;
                textarea.setRangeText(replacement, start, end, 'end');
            } else if (formatType === 'ul' || formatType === 'ol') {
                const lineStart = value.lastIndexOf('\n', start - 1) + 1;
                const lineEndIdx = value.indexOf('\n', end);
                const lineEnd = lineEndIdx === -1 ? value.length : lineEndIdx;
                const block = value.slice(lineStart, lineEnd);
                const lines = block.split('\n');

                let updated;
                if (formatType === 'ul') {
                    const allBulleted = lines.every(l => /^\s*[-*]\s+/.test(l));
                    updated = lines.map(l => allBulleted ? l.replace(/^\s*[-*]\s+/, '') : `- ${l.replace(/^\s*\d+\.\s+/, '')}`).join('\n');
                } else {
                    const allNumbered = lines.every(l => /^\s*\d+\.\s+/.test(l));
                    updated = lines.map((l, idx) => allNumbered ? l.replace(/^\s*\d+\.\s+/, '') : `${idx + 1}. ${l.replace(/^\s*[-*]\s+/, '')}`).join('\n');
                }
                textarea.setRangeText(updated, lineStart, lineEnd, 'select');
            }

            textarea.focus();
            textarea.dispatchEvent(new Event('change'));
        }

        function handleMdKeydown(event, editorId) {
            if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
            const key = event.key.toLowerCase();
            if (key === 'b') {
                event.preventDefault();
                applyMdFormat(editorId, 'bold');
            } else if (key === 'i') {
                event.preventDefault();
                applyMdFormat(editorId, 'italic');
            } else if (key === 'u') {
                event.preventDefault();
                applyMdFormat(editorId, 'underline');
            }
        }

        init();

        /* ── SINGLE THEME EDITOR ── */
        let singleThemeEditorState = {
            themeId: null,
            file: null,
            html: '',
            cssVars: []
        };

        function initSingleThemeEditor() {
            const select = document.getElementById('single-theme-select');
            if (!select) return;
            const prevValue = singleThemeEditorState.file || select.value;
            select.innerHTML = AVAILABLE_THEMES.map(t => `<option value="${t.file}">${escapeHtml(t.name)} (${escapeHtml(t.file)})</option>`).join('');
            const hasPrev = AVAILABLE_THEMES.some(t => t.file === prevValue);
            const targetFile = hasPrev ? prevValue : AVAILABLE_THEMES[0]?.file;
            if (targetFile) {
                select.value = targetFile;
                if (singleThemeEditorState.file !== targetFile || !singleThemeEditorState.html) {
                    loadSingleThemeEditor(targetFile);
                } else {
                    renderSingleThemeProjects();
                }
            }
        }

        async function loadSingleThemeEditor(file) {
            if (!file) return;
            const themeObj = AVAILABLE_THEMES.find(t => t.file === file);
            singleThemeEditorState.file = file;
            singleThemeEditorState.themeId = themeObj ? themeObj.id : null;

            const openLink = document.getElementById('single-theme-open-link');
            if (openLink) openLink.href = file;

            const syncToggle = document.getElementById('ste-sync-toggle');
            if (syncToggle && themeObj) {
                syncToggle.checked = Array.isArray(state.activeThemes) && state.activeThemes.includes(themeObj.id);
            }
            renderSingleThemeProjects();

            try {
                const res = await fetch(`/api/theme-file?file=${encodeURIComponent(file)}`);
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to load theme file');

                singleThemeEditorState.html = data.html || '';
                singleThemeEditorState.cssVars = Array.isArray(data.cssVars) ? data.cssVars : [];

                const titleInput = document.getElementById('ste-page-title');
                if (titleInput) titleInput.value = data.title || '';

                const srcEl = document.getElementById('ste-html-source');
                if (srcEl) {
                    srcEl.value = singleThemeEditorState.html;
                    srcEl.oninput = () => {
                        singleThemeEditorState.html = srcEl.value;
                    };
                }

                renderSingleThemeCssVars();
                refreshSingleThemePreview();
            } catch (err) {
                showSnackbar(`Single Theme Editor load error: ${err.message}`);
            }
        }

        function renderSingleThemeCssVars() {
            const box = document.getElementById('ste-css-vars');
            if (!box) return;
            const rawHtml = String(singleThemeEditorState.html || '');
            const vars = singleThemeEditorState.cssVars || [];
            const checks = [
                { label: '<title>', ok: /<title[^>]*>[^<]+<\/title>/i.test(rawHtml) },
                { label: ':root tokens', ok: vars.length > 0 },
                { label: 'projects container', ok: /data-profile-container=["']projects["']/i.test(rawHtml) },
                { label: 'hydrator.js', ok: /hydrator\.js/i.test(rawHtml) }
            ];
            const contractHtml = `
                <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; padding:6px 8px; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; font-size:11px;">
                    <strong style="color:#334155; margin-right:4px;">Contract:</strong>
                    ${checks.map(c => `<span style="padding:1px 6px; border-radius:999px; font-weight:600; background:${c.ok ? '#dcfce7' : '#fef3c7'}; color:${c.ok ? '#166534' : '#92400e'};">${c.ok ? '✓' : '⚠'} ${escapeHtml(c.label)}</span>`).join('')}
                </div>
            `;
            if (!vars.length) {
                box.innerHTML = contractHtml + '<div style="font-size:12px; color:#64748b;">No <code>:root</code> CSS variables detected in this file. Use Source HTML below for direct edits.</div>';
                return;
            }

            const isHexColor = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
            const normalizeHex = (v) => {
                const s = v.trim();
                if (/^#[0-9a-f]{3}$/i.test(s)) {
                    return '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
                }
                return s;
            };

            box.innerHTML = contractHtml + vars.map((v, i) => {
                const hexOk = isHexColor(v.value);
                return `
                    <div class="ste-var-item">
                        <span class="ste-var-name">${escapeHtml(v.name)}</span>
                        <div class="ste-var-row">
                            ${hexOk ? `<input type="color" class="ste-var-color" value="${normalizeHex(v.value)}" oninput="onSingleThemeCssVarChange(${i}, this.value, true)">` : ''}
                            <input type="text" class="m3-input" style="padding:4px 8px; font-size:11.5px; font-family:'JetBrains Mono', monospace; flex:1;" value="${escapeHtml(v.value)}" oninput="onSingleThemeCssVarChange(${i}, this.value, false)">
                        </div>
                    </div>
                `;
            }).join('');
        }

        function onSingleThemeCssVarChange(idx, nextVal, fromColorPicker) {
            const v = singleThemeEditorState.cssVars[idx];
            if (!v) return;
            v.value = nextVal;

            // Update matching text input if changed from color picker
            if (fromColorPicker) {
                const box = document.getElementById('ste-css-vars');
                const items = box ? box.querySelectorAll('.ste-var-item') : [];
                const textInput = items[idx]?.querySelector('input[type="text"]');
                if (textInput) textInput.value = nextVal;
            }

            // Patch :root variable strictly inside the :root { ... } block
            const escapedName = v.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const varRe = new RegExp(`(${escapedName}\\s*:\\s*)([^;]+)(;)`);
            const rootMatch = singleThemeEditorState.html.match(/:root\s*\{([\s\S]*?)\}/i);
            if (rootMatch && varRe.test(rootMatch[1])) {
                const updatedRootBody = rootMatch[1].replace(varRe, (_, pre, _old, post) => `${pre}${nextVal}${post}`);
                const rootStart = rootMatch.index;
                const rootFull = rootMatch[0];
                const bodyOffset = rootFull.indexOf(rootMatch[1]);
                const updatedRootFull = rootFull.slice(0, bodyOffset) + updatedRootBody + rootFull.slice(bodyOffset + rootMatch[1].length);
                singleThemeEditorState.html =
                    singleThemeEditorState.html.slice(0, rootStart) +
                    updatedRootFull +
                    singleThemeEditorState.html.slice(rootStart + rootFull.length);
                const srcEl = document.getElementById('ste-html-source');
                if (srcEl) srcEl.value = singleThemeEditorState.html;
            }

            // Live-apply variable inside preview iframe immediately without full reload
            const frame = document.getElementById('ste-preview-frame');
            try {
                if (frame && frame.contentDocument && frame.contentDocument.documentElement) {
                    frame.contentDocument.documentElement.style.setProperty(v.name, nextVal);
                }
            } catch (_) { }
        }

        function onSingleThemeTitleInput(nextTitle) {
            if (!singleThemeEditorState.html) return;
            const safeTitle = String(nextTitle || '')
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;');
            singleThemeEditorState.html = singleThemeEditorState.html.replace(
                /<title[^>]*>[\s\S]*?<\/title>/i,
                () => `<title>${safeTitle}</title>`
            );
            const srcEl = document.getElementById('ste-html-source');
            if (srcEl) srcEl.value = singleThemeEditorState.html;
        }

        function toggleSingleThemeSync(checked) {
            const tid = singleThemeEditorState.themeId;
            if (!tid) return;
            if (!Array.isArray(state.activeThemes)) state.activeThemes = [];
            const idx = state.activeThemes.indexOf(tid);
            if (checked && idx === -1) state.activeThemes.push(tid);
            if (!checked && idx !== -1) state.activeThemes.splice(idx, 1);
            if (typeof renderThemeCheckboxes === 'function') renderThemeCheckboxes();
            showSnackbar(`${checked ? 'Enabled' : 'Paused'} global profile sync for ${tid}.`);
        }

        function renderSingleThemeProjects() {
            const box = document.getElementById('ste-theme-projects');
            if (!box) return;
            const tid = singleThemeEditorState.themeId;
            if (!state.profile) state.profile = {};
            const projects = Array.isArray(state.profile.projects) ? state.profile.projects : [];
            if (!tid || !projects.length) {
                box.innerHTML = '<div style="font-size:12px; color:#64748b;">No projects in state.</div>';
                return;
            }
            box.innerHTML = projects.map((p, pIdx) => {
                const targets = Array.isArray(p.targetThemes) ? p.targetThemes : ['all'];
                const checked = targets.includes('all') || targets.includes(tid);
                return `
                    <label class="ste-proj-chip">
                        <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleSingleThemeProject(${pIdx}, this.checked)" style="accent-color:#0b57d0;">
                        <span>${escapeHtml(p.title || ('Project ' + (pIdx + 1)))}</span>
                    </label>
                `;
            }).join('');
        }

        function toggleSingleThemeProject(projIdx, checked) {
            const tid = singleThemeEditorState.themeId;
            const proj = state.profile && Array.isArray(state.profile.projects) ? state.profile.projects[projIdx] : null;
            if (!tid || !proj) return;

            if (!Array.isArray(proj.targetThemes) || proj.targetThemes.includes('all')) {
                proj.targetThemes = AVAILABLE_THEMES.map(t => t.id);
            }
            const idx = proj.targetThemes.indexOf(tid);
            if (checked && idx === -1) proj.targetThemes.push(tid);
            if (!checked && idx !== -1) proj.targetThemes.splice(idx, 1);

            if (proj.targetThemes.length >= AVAILABLE_THEMES.length) {
                proj.targetThemes = ['all'];
            }
            if (typeof renderProjects === 'function') renderProjects();
        }

        let singleThemePreviewMode = 'buffer';

        function setSingleThemePreviewMode(mode, btn) {
            singleThemePreviewMode = mode === 'live' ? 'live' : 'buffer';
            document.querySelectorAll('.ste-mode-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            refreshSingleThemePreview();
        }

        function refreshSingleThemePreview() {
            const frame = document.getElementById('ste-preview-frame');
            if (!frame) return;
            if (singleThemePreviewMode === 'live' && singleThemeEditorState.file) {
                frame.removeAttribute('srcdoc');
                frame.src = `${singleThemeEditorState.file}?preview=studio&t=${Date.now()}`;
            } else {
                frame.removeAttribute('src');
                frame.srcdoc = singleThemeEditorState.html || '';
            }
        }

        function setSingleThemeViewport(vp, btn) {
            const stage = document.getElementById('ste-preview-stage');
            if (!stage) return;
            document.querySelectorAll('.ste-vp-btn').forEach(b => b.classList.remove('active'));
            if (btn) btn.classList.add('active');
            stage.classList.toggle('mobile-vp', vp === 'mobile');
        }

        async function saveSingleThemeEditor() {
            const file = singleThemeEditorState.file;
            if (!file) return;
            const srcEl = document.getElementById('ste-html-source');
            const htmlToSave = srcEl ? srcEl.value : singleThemeEditorState.html;
            collectFormData();

            try {
                const res = await fetch('/api/theme-file', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ file, html: htmlToSave })
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || 'Failed to save theme file');

                // Persist activeThemes / project targetThemes into profile.json WITHOUT re-baking over manual HTML edits
                const profRes = await fetch('/api/profile?bake=0', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...state, skipBake: true })
                });
                if (!profRes.ok) {
                    const profErr = await profRes.json().catch(() => ({}));
                    throw new Error(profErr.error || `Profile sync failed (HTTP ${profRes.status})`);
                }
                initialSnapshot = JSON.parse(JSON.stringify(state));

                refreshSingleThemePreview();
                showSnackbar(`Saved ${file} (${Math.round((data.bytes || 0) / 1024)} KB) & synced profile!`);
            } catch (err) {
                showSnackbar(`Save failed: ${err.message}`);
            }
        }
