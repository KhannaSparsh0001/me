        document.addEventListener('DOMContentLoaded', () => {
            const fileBtn = document.getElementById('file-menu-btn');
            const fileDropdown = document.getElementById('file-dropdown');
            const viewBtn = document.getElementById('view-menu-btn');
            const viewDropdown = document.getElementById('view-dropdown');
            const bookmarksBtn = document.getElementById('bookmarks-menu-btn');
            const bookmarksDropdown = document.getElementById('bookmarks-dropdown');
            const optionsBtn = document.getElementById('options-menu-btn');
            const optionsDropdown = document.getElementById('options-dropdown');
            const sendMessageOption = document.getElementById('send-message-option');
            const messageDialog = document.getElementById('message-dialog');
            const messageForm = document.getElementById('message-form');
            const messageCancel = document.getElementById('message-cancel');
            const docArea = document.querySelector('.document-area');
            const winGameBtn = document.getElementById('window-menu-btn');
            const winGameDropdown = document.getElementById('window-dropdown');

            const dropdowns = [
                { btn: fileBtn, menu: fileDropdown },
                { btn: viewBtn, menu: viewDropdown },
                { btn: bookmarksBtn, menu: bookmarksDropdown },
                { btn: winGameBtn, menu: winGameDropdown },
                { btn: optionsBtn, menu: optionsDropdown }
            ];
            function closeAllDropdowns() {
                dropdowns.forEach(({ btn, menu }) => {
                    menu.classList.remove('show');
                    btn.classList.remove('active-btn');
                });
            }

            function toggleDropdown(btn, menu, e) {
                e.stopPropagation();
                const wasOpen = menu.classList.contains('show');
                closeAllDropdowns();
                if (!wasOpen) {
                    if (window.SystemAPI) window.SystemAPI.playSound('click');
                    menu.classList.add('show');
                    btn.classList.add('active-btn');
                }
            }

            function slugifyProjectTitle(text, index) {
                const slug = text.toLowerCase()
                    .replace(/&amp;/g, 'and')
                    .replace(/[^a-z0-9]+/g, '-')
                    .replace(/^-+|-+$/g, '');

                return slug || `project-${index}`;
            }

            function makeDropdownItem(label, href, opensNewTab) {
                const item = document.createElement('a');
                item.className = 'dropdown-item';
                item.href = href;
                item.textContent = label;
                if (opensNewTab) {
                    item.target = '_blank';
                    item.rel = 'noopener noreferrer';
                }
                return item;
            }

            function buildProjectBookmarks() {
                if (!bookmarksDropdown) return;
                bookmarksDropdown.innerHTML = '';

                const projectContainer = document.querySelector('[data-profile-container="projects"]');
                let headings = [];
                if (projectContainer) {
                    headings = Array.from(projectContainer.querySelectorAll('h4'));
                } else {
                    const projectsHeading = document.getElementById('projects');
                    let current = projectsHeading ? projectsHeading.nextElementSibling : null;
                    while (current && !(current.tagName === 'H3' && current.id !== 'projects')) {
                        if (current.tagName === 'H4') headings.push(current);
                        current = current.nextElementSibling;
                    }
                }

                if (!headings.length) {
                    const emptyItem = document.createElement('span');
                    emptyItem.className = 'dropdown-item';
                    emptyItem.textContent = 'No projects found';
                    bookmarksDropdown.appendChild(emptyItem);
                    return;
                }

                headings.forEach((heading, idx) => {
                    const projectTitle = heading.textContent.trim();
                    if (!heading.id) {
                        heading.id = slugifyProjectTitle(projectTitle, idx + 1);
                    }

                    const jumpItem = makeDropdownItem(projectTitle, `#${heading.id}`, false);
                    jumpItem.addEventListener('click', (e) => {
                        e.preventDefault();
                        closeAllDropdowns();
                        heading.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    });
                    bookmarksDropdown.appendChild(jumpItem);

                    const projectDetails = heading.nextElementSibling;
                    if (projectDetails && projectDetails.tagName === 'P') {
                        const projectLinks = projectDetails.querySelectorAll('a[href]');
                        projectLinks.forEach((link) => {
                            const linkItem = makeDropdownItem(`${projectTitle} - ${link.textContent.trim()}`, link.href, true);
                            linkItem.addEventListener('click', () => closeAllDropdowns());
                            bookmarksDropdown.appendChild(linkItem);
                        });
                    }
                });
            }

            buildProjectBookmarks();
            const projectContainerEl = document.querySelector('[data-profile-container="projects"]');
            if (projectContainerEl && typeof MutationObserver !== 'undefined') {
                const observer = new MutationObserver(() => buildProjectBookmarks());
                observer.observe(projectContainerEl, { childList: true });
            }

            fileBtn.addEventListener('click', (e) => {
                toggleDropdown(fileBtn, fileDropdown, e);
            });

            viewBtn.addEventListener('click', (e) => {
                toggleDropdown(viewBtn, viewDropdown, e);
            });

            bookmarksBtn.addEventListener('click', (e) => {
                toggleDropdown(bookmarksBtn, bookmarksDropdown, e);
            });

            optionsBtn.addEventListener('click', (e) => {
                toggleDropdown(optionsBtn, optionsDropdown, e);
            });

            winGameBtn.addEventListener('click', (e) => toggleDropdown(winGameBtn, winGameDropdown, e));

            sendMessageOption.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllDropdowns();
                if (window.SystemAPI) window.SystemAPI.playSound('notify');
                messageDialog.showModal();
            });



            messageCancel.addEventListener('click', () => {
                if (window.SystemAPI) window.SystemAPI.playSound('click');
                messageDialog.close();
            });

            messageForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('message-name').value.trim();
                const subject = document.getElementById('message-subject').value.trim();
                const message = document.getElementById('message-body').value.trim();
                const body = `Name: ${name}\n\n${message}`;

                window.open(`mailto:khannasparsh0001@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`, '_blank');
                messageDialog.close();
                messageForm.reset();
            });

            // ── REAL VISITOR COUNTER via Firebase Realtime Database (free, no backend) ──
            // SETUP (one-time, ~10 mins):
            //   1. Go to https://console.firebase.google.com → create a project
            //   2. Build → Realtime Database → Create database → Start in test mode
            //   3. Copy your DB URL (looks like: https://YOUR-PROJECT-default-rtdb.firebaseio.com)
            //   4. Paste it below replacing the placeholder
            const FIREBASE_URL = "https://YOUR-PROJECT-default-rtdb.firebaseio.com/visitors.json";
            const IS_FIREBASE_CONFIGURED = !FIREBASE_URL.includes("YOUR-PROJECT");

            const countEl = document.getElementById("count");

            async function initVisitorCounter() {
                if (!IS_FIREBASE_CONFIGURED) {
                    // Fallback: localStorage simulation until Firebase is set up
                    let count = localStorage.getItem("retro_visitor_count");
                    count = count ? parseInt(count, 10) + 1 : Math.floor(Math.random() * 1000) + 1337;
                    localStorage.setItem("retro_visitor_count", count);
                    if (countEl) countEl.textContent = String(count).padStart(6, "0");
                    return;
                }

                try {
                    // 1. Read current global count
                    const readRes = await fetch(FIREBASE_URL);
                    const current = (await readRes.json()) || 0;

                    // 2. Increment globally
                    await fetch(FIREBASE_URL, {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(current + 1)
                    });

                    // 3. Display — padded to 6 digits for retro odometer feel
                    if (countEl) countEl.textContent = String(current + 1).padStart(6, "0");
                } catch (err) {
                    // Network error fallback — keep last known localStorage value
                    const cached = localStorage.getItem("retro_visitor_count") || "000000";
                    if (countEl) countEl.textContent = String(cached).padStart(6, "0");
                    console.warn("Visitor counter: Firebase unreachable, using cached value.", err);
                }
            }

            initVisitorCounter();

            document.getElementById('help-btn').onclick = () => {
                if (window.SystemAPI && window.SystemAPI.showAboutDialog) {
                    window.SystemAPI.showAboutDialog({
                        name: "System",
                        version: "1.0",
                        description: "The core retro portfolio operating system.",
                        developer: "Sparsh Khanna",
                        website: "https://github.com/KhannaSparsh0001",
                        copyright: "2026",
                        icon: "icons/pfp.png"
                    });
                }
            };


            document.addEventListener('click', closeAllDropdowns);

            // Smooth instant jump for authentic 90s feel
            const items = document.querySelectorAll('.dropdown-item');
            items.forEach(item => {
                item.addEventListener('click', (e) => {
                    const href = item.getAttribute('href');
                    if (href && href.startsWith('#')) {
                        e.preventDefault();
                        const targetId = href.substring(1);
                        const target = document.getElementById(targetId);
                        if (target && docArea) {
                            const targetPos = target.getBoundingClientRect().top;
                            const containerPos = docArea.getBoundingClientRect().top;
                            docArea.scrollTop += (targetPos - containerPos) - 20;
                        }
                    }
                });
            });

            // Boot sequence logic
            if (!sessionStorage.getItem('booted')) {
                const bootScreen = document.getElementById('boot-screen');
                document.body.style.overflow = 'hidden';

                let soundPlayed = false;
                const tryPlayStartup = () => {
                    if (soundPlayed) return;
                    if (window.SystemAPI) {
                        const p = window.SystemAPI.playSound('startup');
                        if (p && typeof p.then === 'function') {
                            p.then(() => {
                                soundPlayed = true;
                                const prompt = document.getElementById('boot-prompt');
                                if (prompt) prompt.style.display = 'none';
                            }).catch(() => {
                                // Blocked by browser autoplay policy - prompt user gesture
                                const prompt = document.getElementById('boot-prompt');
                                if (prompt) prompt.style.display = 'block';
                            });
                        } else {
                            soundPlayed = true;
                        }
                    }
                };

                const userUnlock = () => {
                    tryPlayStartup();
                    cleanupUnlock();
                };

                const cleanupUnlock = () => {
                    document.removeEventListener('pointerdown', userUnlock);
                    document.removeEventListener('keydown', userUnlock);
                };

                document.addEventListener('pointerdown', userUnlock);
                document.addEventListener('keydown', userUnlock);

                // Initial attempt (executes immediately if browser permits autoplay)
                setTimeout(tryPlayStartup, 150);

                setTimeout(() => {
                    cleanupUnlock();
                    bootScreen.style.opacity = '0';
                    bootScreen.style.transition = 'opacity 0.5s ease';
                    setTimeout(() => {
                        bootScreen.style.display = 'none';
                        document.body.style.overflow = '';
                        sessionStorage.setItem('booted', '1');
                        document.documentElement.classList.add('already-booted');
                    }, 500);
                }, 2600);
            }
        });
        let highestZ = 100;

        window.toggleGameWindowFullscreen = function (targetWin) {
            const win = targetWin || document.querySelector('.game-window');
            if (!win) return;
            const isFull = !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
            if (!isFull) {
                const req = win.requestFullscreen || win.webkitRequestFullscreen || win.mozRequestFullScreen || win.msRequestFullscreen;
                if (req) {
                    req.call(win).catch(() => { });
                }
            } else {
                const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
                if (exit) exit.call(document);
            }
        };

        // ── STRICT ANDROID / MOBILE DETECTION ──
        // Never misclassify desktop PCs or touchscreen laptops with a mouse/trackpad as mobile.
        window.isAndroidOrMobileDevice = function () {
            const hasMobileUA = /Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            if (hasMobileUA) return true;

            const hasCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
            const hasFine = typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: fine)').matches;
            return hasCoarse && !hasFine;
        };

        // ── LANDSCAPE-REQUIRED GAME REGISTRY ──
        // Add any game slug (matches title or url substring, case-insensitive) to enforce landscape orientation on mobile.
        // Quake is landscape-only by default. Retro games (DOOM, Wolfenstein 3D) can be played in portrait or landscape.
        window.LANDSCAPE_REQUIRED_GAMES = window.LANDSCAPE_REQUIRED_GAMES || [
            'quake'
        ];

        window.showLandscapeGate = function (gameSlug, gameName, onLandscape) {
            // Remove any existing gate
            const existing = document.getElementById('landscape-gate-overlay');
            if (existing) existing.remove();

            // If already in landscape, invoke callback immediately
            const isCurrentlyLandscape = window.innerWidth > window.innerHeight ||
                (screen.orientation && screen.orientation.type && screen.orientation.type.includes('landscape'));
            if (isCurrentlyLandscape) {
                if (typeof onLandscape === 'function') onLandscape();
                return;
            }

            const gate = document.createElement('div');
            gate.className = 'landscape-gate';
            gate.id = 'landscape-gate-overlay';
            gate.innerHTML = `
                <button class="landscape-gate-close" title="Close" aria-label="Close">✕</button>
                <div class="landscape-gate-icon">📱</div>
                <div class="landscape-gate-title">Rotate Your Device</div>
                <div class="landscape-gate-sub">${gameName} requires landscape mode to play</div>
                <div class="landscape-gate-hint">Turn your phone sideways to continue</div>
            `;
            document.body.appendChild(gate);

            let handled = false;
            const cleanup = () => {
                handled = true;
                window.removeEventListener('resize', check);
                window.removeEventListener('orientationchange', checkDebounced);
                if (gate.parentNode) gate.remove();
            };

            const closeBtn = gate.querySelector('.landscape-gate-close');
            if (closeBtn) {
                closeBtn.onclick = (e) => {
                    e.stopPropagation();
                    cleanup();
                };
            }

            const check = () => {
                if (handled) return;
                const isLandscape = window.innerWidth > window.innerHeight ||
                    (screen.orientation && screen.orientation.type && screen.orientation.type.includes('landscape'));
                if (isLandscape) {
                    cleanup();
                    if (typeof onLandscape === 'function') onLandscape();
                }
            };

            let debounceTimer = null;
            const checkDebounced = () => {
                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(check, 100);
            };

            window.addEventListener('resize', check);
            window.addEventListener('orientationchange', checkDebounced);
        };

        window.syncDesktopTaskbar = function () {
            const isMobile = window.AppRegistry ? window.AppRegistry.isMobile() : window.isAndroidOrMobileDevice();
            let bar = document.getElementById("win95-taskbar");
            if (isMobile) {
                if (bar) bar.style.display = "none";
                return;
            }

            const windows = Array.from(document.querySelectorAll("#window-container .game-window"));
            if (!windows.length) {
                if (bar) bar.style.display = "none";
                return;
            }

            if (!bar) {
                bar = document.createElement("div");
                bar.id = "win95-taskbar";
                bar.innerHTML = '<div class="win95-taskbar-badge">🪟 Tasks</div><div id="win95-taskbar-items"></div>';
                document.body.appendChild(bar);
            }
            bar.style.display = "flex";

            const itemsEl = document.getElementById("win95-taskbar-items");
            if (!itemsEl) return;

            let topVisible = null;
            let topZ = -1;
            windows.forEach((w) => {
                if (w.dataset.minimized !== "true") {
                    const z = parseInt(w.style.zIndex || "0", 10);
                    if (z >= topZ) {
                        topZ = z;
                        topVisible = w;
                    }
                }
            });

            itemsEl.innerHTML = "";
            windows.forEach((w) => {
                const tab = document.createElement("div");
                tab.setAttribute("role", "button");
                tab.tabIndex = 0;
                const isMin = w.dataset.minimized === "true";
                const isActive = !isMin && w === topVisible;
                const titleText = w.dataset.gameTitle || "Window";
                tab.className = "win95-taskbar-btn" + (isActive ? " active" : "") + (isMin ? " minimized" : "");
                tab.title = titleText;

                const labelEl = document.createElement("span");
                labelEl.className = "win95-taskbar-label";
                labelEl.textContent = titleText;

                const closeEl = document.createElement("button");
                closeEl.type = "button";
                closeEl.className = "win95-taskbar-close";
                closeEl.textContent = "✕";
                closeEl.title = "Close " + titleText;
                closeEl.onclick = (e) => {
                    e.stopPropagation();
                    const winCloseBtn = w.querySelector(".close-btn, #hh-close");
                    if (winCloseBtn && typeof winCloseBtn.onclick === "function") {
                        winCloseBtn.onclick();
                    } else {
                        if (window.SystemAPI) window.SystemAPI.playSound("close");
                        if (window.WindowManager) window.WindowManager.close(titleText);
                        w.remove();
                        window.syncDesktopTaskbar();
                    }
                };

                tab.onclick = () => {
                    if (w.dataset.minimized === "true") {
                        w.style.display = "";
                        w.dataset.minimized = "false";
                        w.style.zIndex = ++highestZ;
                    } else if (w === topVisible) {
                        w.style.display = "none";
                        w.dataset.minimized = "true";
                    } else {
                        w.style.zIndex = ++highestZ;
                    }
                    if (window.SystemAPI) window.SystemAPI.playSound("click");
                    window.syncDesktopTaskbar();
                };

                tab.appendChild(labelEl);
                tab.appendChild(closeEl);
                itemsEl.appendChild(tab);
            });
        };

        window.openGameModal = function (titleOrId, url, width, height, requiresOverlay, bypassGate) {
            const entry = window.AppRegistry ? window.AppRegistry.resolve(titleOrId, url) : null;
            const title = entry ? entry.title : titleOrId;
            const targetUrl = url || (entry ? entry.url : '');
            const targetWidth = width || (entry && entry.width) || undefined;
            const targetHeight = height || (entry && entry.height) || undefined;
            const useOverlay = (entry && entry.engine === 'jsdos')
                ? false
                : ((typeof requiresOverlay === 'boolean') ? requiresOverlay : !!(entry && entry.requiresOverlay));

            const isMobile = window.AppRegistry ? window.AppRegistry.isMobile() : window.isAndroidOrMobileDevice();
            const isPortrait = window.innerHeight > window.innerWidth;
            const slug = ((entry ? entry.id + ' ' : '') + title + ' ' + targetUrl).toLowerCase();
            const isQuake = entry ? (entry.engine === 'webquake' || entry.mobileShell === 'handheld') : slug.includes('quake');

            // Gate landscape-required games only on mobile devices in portrait orientation
            const isGated = window.AppRegistry && entry
                ? window.AppRegistry.requiresLandscapeGate(entry)
                : (isMobile && isPortrait && Array.isArray(window.LANDSCAPE_REQUIRED_GAMES) &&
                    window.LANDSCAPE_REQUIRED_GAMES.some(g => slug.includes(g.toLowerCase())));

            if (!bypassGate && isGated) {
                window.showLandscapeGate(slug, title, () => {
                    window.openGameModal(titleOrId, url, width, height, requiresOverlay, true);
                });
                return;
            }

            const win = document.createElement("div");
            win.className = "game-window";
            win.dataset.gameTitle = title;
            win.style.zIndex = ++highestZ;

            // Assign normalized variables for the rest of the modal builder
            url = targetUrl;
            width = targetWidth;
            height = targetHeight;
            requiresOverlay = useOverlay;

            // ── DOOM, WOLFENSTEIN 3D, AND OTHER RETRO TITLES ──
            if (!isQuake) {
                if (isMobile) {
                    win.classList.add("mobile-retro-game");
                } else {
                    const cascadeIdx = document.querySelectorAll("#window-container .game-window").length % 6;
                    win.style.left = (180 + cascadeIdx * 26) + "px";
                    win.style.top = (120 + cascadeIdx * 26) + "px";
                    if (width) {
                        win.style.width = width;
                        win.style.minWidth = width;
                    }
                    if (height) {
                        win.style.height = height;
                        win.style.minHeight = height;
                    }
                }

                let overlayHTML = '';
                if (isMobile && requiresOverlay) {
                    overlayHTML = `
                    <div class="mobile-game-overlay">
                        <div class="dpad">
                            <button class="dbtn up" data-key="ArrowUp">▲</button>
                            <button class="dbtn left" data-key="ArrowLeft">◀</button>
                            <button class="dbtn right" data-key="ArrowRight">▶</button>
                            <button class="dbtn down" data-key="ArrowDown">▼</button>
                        </div>
                        <div class="action-buttons">
                            <div style="display: flex; gap: 6px;">
                                <button class="abtn abtn-sm" data-key="Escape">ESC</button>
                                <button class="abtn abtn-sm" data-key="Enter">ENTER</button>
                                <button class="abtn abtn-sm" data-key="KeyY">Y</button>
                            </div>
                            <div style="display: flex; gap: 6px;">
                                <button class="abtn" data-key="Control">CTRL (Fire)</button>
                                <button class="abtn" data-key="Space">SPACE (Use)</button>
                                <button class="abtn" data-key="Alt">ALT</button>
                            </div>
                        </div>
                    </div>
                    `;
                }

                win.innerHTML = `
                    <div class="retro-window-header">
                        <span>${title}</span>
                        <div style="display: flex; gap: 4px; align-items: center;">
                            ${!isMobile ? `<button class="min-btn" style="background:#c0c0c0; border:1px solid #fff; border-right-color:#000; border-bottom-color:#000; font-size:10px; width:16px; height:14px; cursor:pointer; font-weight:bold; line-height:10px;" title="Minimize">_</button>` : ""}
                            <button class="fs-btn" style="background:#c0c0c0; border:1px solid #fff; border-right-color:#000; border-bottom-color:#000; font-size:10px; width:16px; height:14px; cursor:pointer;" title="Fullscreen">⛶</button>
                            <button class="close-btn" style="background:#c0c0c0; border:1px solid #fff; border-right-color:#000; border-bottom-color:#000; font-size:10px; width:16px; height:14px; cursor:pointer;" title="Close">✕</button>
                        </div>
                    </div>

                    <iframe src="${url}" allow="autoplay; fullscreen; pointer-lock"></iframe>
                    ${overlayHTML}
                `;

                document.getElementById("window-container").appendChild(win);

                const iframe = win.querySelector('iframe');

                const fsBtn = win.querySelector('.fs-btn');
                if (fsBtn) {
                    fsBtn.onclick = (e) => {
                        e.preventDefault();
                        window.toggleGameWindowFullscreen(win);
                    };
                }

                if (isMobile && requiresOverlay) {
                    const KEY_MAP = {
                        ArrowUp:    { key: 'ArrowUp',    code: 'ArrowUp',     keyCode: 38 },
                        ArrowDown:  { key: 'ArrowDown',  code: 'ArrowDown',   keyCode: 40 },
                        ArrowLeft:  { key: 'ArrowLeft',  code: 'ArrowLeft',   keyCode: 37 },
                        ArrowRight: { key: 'ArrowRight', code: 'ArrowRight',  keyCode: 39 },
                        Escape:     { key: 'Escape',     code: 'Escape',      keyCode: 27 },
                        Enter:      { key: 'Enter',      code: 'Enter',       keyCode: 13 },
                        KeyY:       { key: 'y',          code: 'KeyY',        keyCode: 89 },
                        y:          { key: 'y',          code: 'KeyY',        keyCode: 89 },
                        Y:          { key: 'y',          code: 'KeyY',        keyCode: 89 },
                        Control:    { key: 'Control',    code: 'ControlLeft', keyCode: 17 },
                        Space:      { key: ' ',          code: 'Space',       keyCode: 32 },
                        Alt:        { key: 'Alt',        code: 'AltLeft',     keyCode: 18 }
                    };

                    const dispatchKey = (keyName, type) => {
                        if (!iframe || !iframe.contentWindow) return;
                        const spec = KEY_MAP[keyName] || { key: keyName, code: keyName, keyCode: 0 };
                        const doc = iframe.contentWindow.document;
                        const canvas = doc ? doc.querySelector('canvas') : null;

                        if (type === 'keydown') {
                            try {
                                iframe.contentWindow.focus();
                                if (canvas) canvas.focus();
                            } catch (e) { }
                        }

                        const event = new KeyboardEvent(type, {
                            key: spec.key,
                            code: spec.code,
                            keyCode: spec.keyCode,
                            which: spec.keyCode,
                            bubbles: true,
                            cancelable: true
                        });
                        Object.defineProperty(event, 'keyCode', { get: () => spec.keyCode });
                        Object.defineProperty(event, 'which', { get: () => spec.keyCode });

                        if (canvas) {
                            canvas.dispatchEvent(event);
                        } else if (doc) {
                            doc.dispatchEvent(event);
                        }
                        iframe.contentWindow.dispatchEvent(event);
                    };

                    const bindBtn = (btn) => {
                        const key = btn.getAttribute('data-key');
                        const startEvt = (e) => {
                            e.preventDefault();
                            dispatchKey(key, 'keydown');
                            btn.classList.add('active');
                        };
                        const endEvt = (e) => {
                            if (!btn.classList.contains('active')) return;
                            e.preventDefault();
                            dispatchKey(key, 'keyup');
                            btn.classList.remove('active');
                        };
                        btn.addEventListener('touchstart', startEvt, { passive: false });
                        btn.addEventListener('touchend', endEvt, { passive: false });
                        btn.addEventListener('touchcancel', endEvt, { passive: false });
                        btn.addEventListener('mousedown', startEvt);
                        btn.addEventListener('mouseup', endEvt);
                        btn.addEventListener('mouseleave', endEvt);
                    };

                    win.querySelectorAll('.dbtn, .abtn').forEach(bindBtn);
                }

                if (window.WindowManager) {
                    window.WindowManager.open(title);
                    window.WindowManager.focus(title);
                }

                win.addEventListener("mousedown", () => {
                    if (window.WindowManager) {
                        window.WindowManager.focus(title);
                    }
                });

                const minBtn = win.querySelector(".min-btn");
                if (minBtn) {
                    minBtn.onclick = (e) => {
                        e.stopPropagation();
                        win.style.display = "none";
                        win.dataset.minimized = "true";
                        if (window.SystemAPI) window.SystemAPI.playSound("click");
                        window.syncDesktopTaskbar();
                    };
                }
                win.addEventListener("pointerdown", () => setTimeout(window.syncDesktopTaskbar, 0));
                window.syncDesktopTaskbar();

                if (window.SystemAPI) window.SystemAPI.playSound('open');
                win.classList.add('window-opening');

                win.querySelector(".close-btn").onclick = () => {
                    if (window.SystemAPI) window.SystemAPI.playSound('close');
                    if (window.WindowManager) {
                        window.WindowManager.close(title);
                    }
                    win.classList.remove('window-opening');
                    win.classList.add('window-closing');
                    setTimeout(() => {
                        win.remove();
                        window.syncDesktopTaskbar();
                    }, 150);
                };

                if (!isMobile) {
                    makeDraggable(win);
                }
                return;
            }

            // ── QUAKE SPECIFIC INITIALIZATION ──
            if (isMobile) {
                win.classList.add("mobile-handheld");
                win.innerHTML = `
                    <div class="handheld-sys-bar">
                        <div class="handheld-brand">
                            <span>LIBREQUAKE</span>
                            <span style="color: #6E748B;">// ${title}</span>
                        </div>
                        <div class="handheld-sys-btns">
                            <button class="handheld-pill-btn" id="hh-start" title="Start / Enter" style="color: #00F0FF; font-weight: bold;">↵ START</button>
                            <button class="handheld-pill-btn" id="hh-fullscreen" title="Toggle Fullscreen">⛶</button>
                            <button class="handheld-close-btn" id="hh-close" title="Close">✕</button>
                        </div>
                    </div>

                    <iframe src="${url}" allow="autoplay; fullscreen; pointer-lock"></iframe>
                `;
            } else {
                const qCascadeIdx = document.querySelectorAll("#window-container .game-window").length % 6;
                win.style.left = (160 + qCascadeIdx * 26) + "px";
                win.style.top = (100 + qCascadeIdx * 26) + "px";
                if (width) {
                    win.style.width = width;
                    win.style.minWidth = width;
                }
                if (height) {
                    win.style.height = height;
                    win.style.minHeight = height;
                }

                win.innerHTML = `
                    <div class="retro-window-header">
                        <span>${title}</span>
                        <div style="display: flex; gap: 4px; align-items: center;">
                            <button class="min-btn" style="background:#c0c0c0; border:1px solid #fff; border-right-color:#000; border-bottom-color:#000; font-size:10px; width:16px; height:14px; cursor:pointer; font-weight:bold; line-height:10px;" title="Minimize">_</button>
                            <button class="fs-btn" style="background:#c0c0c0; border:1px solid #fff; border-right-color:#000; border-bottom-color:#000; font-size:10px; width:16px; height:14px; cursor:pointer;" title="Fullscreen [Alt+Enter]">⛶</button>
                            <button class="close-btn">X</button>
                        </div>
                    </div>
                    <iframe src="${url}" allow="autoplay; fullscreen; pointer-lock" style="flex:1; width:100%; border:none;"></iframe>
                `;
            }

            document.getElementById("window-container").appendChild(win);

            const iframe = win.querySelector('iframe');

            const fsBtn = win.querySelector('#hh-fullscreen, .fs-btn');
            if (fsBtn) {
                fsBtn.onclick = (e) => {
                    e.preventDefault();
                    window.toggleGameWindowFullscreen(win);
                };
            }

            const startBtn = win.querySelector('#hh-start');
            if (startBtn) {
                startBtn.onclick = (e) => {
                    e.preventDefault();
                    if (iframe && iframe.contentWindow) {
                        try {
                            if (iframe.contentWindow.TouchHUD && typeof iframe.contentWindow.TouchHUD.sendKey === 'function') {
                                iframe.contentWindow.TouchHUD.sendKey(13);
                            } else if (iframe.contentWindow.Key && typeof iframe.contentWindow.Key.Event === 'function') {
                                iframe.contentWindow.Key.Event(13, true);
                                setTimeout(() => {
                                    try { iframe.contentWindow.Key.Event(13, false); } catch (_) { }
                                }, 50);
                            }
                        } catch (err) { }
                    }
                };
            }

            const closeBtn = win.querySelector('#hh-close, .close-btn');
            if (closeBtn) {
                closeBtn.onclick = () => {
                    if (window.SystemAPI) window.SystemAPI.playSound('close');
                    if (window.WindowManager) window.WindowManager.close(title);

                    try {
                        if (iframe && iframe.contentWindow && iframe.contentWindow.Sys && typeof iframe.contentWindow.Sys.Quit === 'function') {
                            iframe.contentWindow.Sys.Quit();
                        }
                    } catch (e) { }

                    win.classList.remove('window-opening');
                    win.classList.add('window-closing');
                    setTimeout(() => {
                        win.remove();
                        window.syncDesktopTaskbar();
                    }, 150);
                };
            }

            if (!isMobile) {
                makeDraggable(win);
                const qMinBtn = win.querySelector(".min-btn");
                if (qMinBtn) {
                    qMinBtn.onclick = (e) => {
                        e.stopPropagation();
                        win.style.display = "none";
                        win.dataset.minimized = "true";
                        if (window.SystemAPI) window.SystemAPI.playSound("click");
                        window.syncDesktopTaskbar();
                    };
                }
                win.addEventListener("pointerdown", () => setTimeout(window.syncDesktopTaskbar, 0));
                window.syncDesktopTaskbar();
            }

            if (window.WindowManager) {
                window.WindowManager.open(title);
                window.WindowManager.focus(title);
            }

            win.addEventListener("mousedown", () => {
                if (window.WindowManager) {
                    window.WindowManager.focus(title);
                }
            });

            if (window.SystemAPI) window.SystemAPI.playSound('open');
            win.classList.add('window-opening');
        };

        // Desktop Global Keyboard Router & Alt+Enter Bridge for Quake
        window.addEventListener('keydown', (e) => {
            const activeGameWin = document.querySelector('.game-window');
            if (!activeGameWin) return;

            if (e.key === 'Enter' && e.altKey) {
                e.preventDefault();
                window.toggleGameWindowFullscreen(activeGameWin);
                return;
            }

            const isQuake = (activeGameWin.dataset.gameTitle || '').toLowerCase().includes('quake');
            if (!isQuake) return;

            const iframe = activeGameWin.querySelector('iframe');
            if (!iframe || !iframe.contentWindow) return;

            let directKey = 0;
            const k = e.key.toLowerCase();
            if (k === 'w') directKey = 119;
            else if (k === 's') directKey = 115;
            else if (k === 'a') directKey = 97;
            else if (k === 'd') directKey = 100;
            else if (k === ' ') directKey = 32;

            try {
                iframe.contentWindow.postMessage({
                    type: 'quake_key',
                    action: 'down',
                    keyCode: e.keyCode,
                    directKey: directKey,
                    key: e.key
                }, '*');
            } catch (err) { }
        });

        window.addEventListener('keyup', (e) => {
            const activeGameWin = document.querySelector('.game-window');
            if (!activeGameWin) return;

            const isQuake = (activeGameWin.dataset.gameTitle || '').toLowerCase().includes('quake');
            if (!isQuake) return;

            const iframe = activeGameWin.querySelector('iframe');
            if (!iframe || !iframe.contentWindow) return;

            let directKey = 0;
            const k = e.key.toLowerCase();
            if (k === 'w') directKey = 119;
            else if (k === 's') directKey = 115;
            else if (k === 'a') directKey = 97;
            else if (k === 'd') directKey = 100;
            else if (k === ' ') directKey = 32;

            try {
                iframe.contentWindow.postMessage({
                    type: 'quake_key',
                    action: 'up',
                    keyCode: e.keyCode,
                    directKey: directKey,
                    key: e.key
                }, '*');
            } catch (err) { }
        });
        window.openApp = window.openGameModal;

        function makeDraggable(win) {
            const header = win.querySelector(".retro-window-header");
            if (!header) return;

            header.addEventListener("pointerdown", (e) => {
                if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
                if (e.target.closest("button")) return;

                e.preventDefault();
                win.style.zIndex = ++highestZ;

                const offsetX = e.clientX - win.offsetLeft;
                const offsetY = e.clientY - win.offsetTop;
                const pointerId = e.pointerId;

                document.body.classList.add("dragging");

                const onPointerMove = (ev) => {
                    if (pointerId !== undefined && ev.pointerId !== pointerId) return;
                    const maxLeft = Math.max(0, window.innerWidth - 60);
                    const maxTop = Math.max(0, window.innerHeight - 40);
                    const nextLeft = Math.max(-win.offsetWidth + 80, Math.min(maxLeft, ev.clientX - offsetX));
                    const nextTop = Math.max(0, Math.min(maxTop, ev.clientY - offsetY));
                    win.style.left = nextLeft + "px";
                    win.style.top = nextTop + "px";
                };

                const onPointerUp = (ev) => {
                    if (pointerId !== undefined && ev.pointerId !== undefined && ev.pointerId !== pointerId) return;
                    document.body.classList.remove("dragging");
                    window.removeEventListener("pointermove", onPointerMove);
                    window.removeEventListener("pointerup", onPointerUp);
                    window.removeEventListener("pointercancel", onPointerUp);
                };

                window.addEventListener("pointermove", onPointerMove);
                window.addEventListener("pointerup", onPointerUp);
                window.addEventListener("pointercancel", onPointerUp);
            });
        }

        (function initPortalBaySnapDrag() {
            const portalBay = document.querySelector(".portal-bay");
            if (!portalBay) return;

            const spring = "0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275)";
            let dragging = false;
            let activePointerId = null;
            let startX = 0;
            let startY = 0;
            let cleanupTimer = null;

            function getLiveTranslate(el) {
                const tr = getComputedStyle(el).transform;
                if (!tr || tr === "none") return { x: 0, y: 0 };
                if (typeof DOMMatrixReadOnly !== "undefined") {
                    const m = new DOMMatrixReadOnly(tr);
                    return { x: m.m41, y: m.m42 };
                }
                const match = tr.match(/matrix\(([^)]+)\)/);
                if (!match) return { x: 0, y: 0 };
                const parts = match[1].split(",").map(Number);
                return { x: parts[4] || 0, y: parts[5] || 0 };
            }

            function onPointerMove(e) {
                if (!dragging || e.pointerId !== activePointerId) return;
                const nextX = e.clientX - startX;
                const nextY = e.clientY - startY;
                portalBay.style.transform = `translate3d(${nextX}px, ${nextY}px, 0)`;
            }

            function onBlur() {
                snapBack();
            }

            function detachWindowListeners() {
                window.removeEventListener("pointermove", onPointerMove);
                window.removeEventListener("pointerup", snapBack);
                window.removeEventListener("pointercancel", snapBack);
                window.removeEventListener("blur", onBlur);
            }

            function snapBack(e) {
                if (!dragging) return;
                if (e && e.pointerId !== undefined && e.pointerId !== activePointerId) return;

                dragging = false;
                detachWindowListeners();
                if (activePointerId !== null) {
                    try {
                        if (portalBay.hasPointerCapture && portalBay.hasPointerCapture(activePointerId)) {
                            portalBay.releasePointerCapture(activePointerId);
                        }
                    } catch (_) { }
                }
                activePointerId = null;
                document.body.classList.remove("dragging");

                // Force reflow so switching from transition:none back to spring animates cleanly
                void portalBay.offsetWidth;

                portalBay.style.transition = `transform ${spring}`;
                portalBay.style.transform = "translate3d(0px, 0px, 0)";
                cleanupTimer = setTimeout(() => {
                    portalBay.style.transition = "";
                    portalBay.style.transform = "";
                }, 480);
            }

            portalBay.addEventListener("pointerdown", (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                if (e.target.closest("button, a, input, select, textarea")) return;

                e.preventDefault();
                clearTimeout(cleanupTimer);
                dragging = true;
                activePointerId = e.pointerId;

                const pos = getLiveTranslate(portalBay);
                portalBay.style.transition = "none";
                portalBay.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

                startX = e.clientX - pos.x;
                startY = e.clientY - pos.y;
                document.body.classList.add("dragging");

                window.addEventListener("pointermove", onPointerMove);
                window.addEventListener("pointerup", snapBack);
                window.addEventListener("pointercancel", snapBack);
                window.addEventListener("blur", onBlur);

                try {
                    portalBay.setPointerCapture(e.pointerId);
                } catch (_) { }
            });
        })();

        function enterDimension(url, realm) {
            if (window.playDimensionAudio) {
                try {
                    window.playDimensionAudio(realm);
                } catch (e) {
                    console.warn("Audio trigger error:", e);
                }
            }

            const rift = document.getElementById("dimensional-rift");
            const osWin = document.querySelector(".window");
            const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

            if (!rift || reduced) {
                window.location.href = url;
                return;
            }

            const realmClass = realm === "space" ? "warp-space" : (realm === "fintech" ? "warp-fintech" : "warp-vanilla");
            rift.className = "active " + realmClass;
            if (osWin) osWin.classList.add("warping");

            setTimeout(() => {
                window.location.href = url;
            }, 380);
        }

        /* ── Mobile Floating Bubble & Sheet Logic ── */
        (() => {
            const bubble = document.getElementById("mobile-portal-bubble");
            const sheet = document.getElementById("portal-sheet");
            const backdrop = document.getElementById("portal-sheet-backdrop");
            const closeBtn = document.getElementById("portal-sheet-close-btn");
            if (!bubble || !sheet || !backdrop) return;

            let isDragging = false;
            let hasMoved = false;
            let startPointerX = 0;
            let startPointerY = 0;
            let currentLeft = null;
            let currentTop = null;
            let activePointerId = null;

            function openSheet() {
                backdrop.classList.add("active");
                sheet.classList.add("active");
                if (window.SystemAPI) window.SystemAPI.playSound("open");
            }

            function closeSheet() {
                if (!sheet.classList.contains("active") && !backdrop.classList.contains("active")) {
                    return;
                }
                backdrop.classList.remove("active");
                sheet.classList.remove("active");
                if (window.SystemAPI) window.SystemAPI.playSound("close");
            }

            if (closeBtn) closeBtn.addEventListener("click", closeSheet);
            backdrop.addEventListener("click", closeSheet);

            // Hide/Show Bubble when other OS Windows open or close
            function checkWindowVisibility() {
                // Check if any retro modals or game windows are visible
                const openGameWins = document.querySelectorAll(".game-window");
                const messageDialog = document.getElementById("message-dialog");
                const isMsgOpen = messageDialog && messageDialog.open;

                let hasOpenWindow = isMsgOpen || openGameWins.length > 0;
                if (!hasOpenWindow && window.WindowManager) {
                    const wins = window.WindowManager.getWindows ? window.WindowManager.getWindows() : [];
                    hasOpenWindow = wins.some(w => w.state === 'open');
                }

                if (hasOpenWindow) {
                    bubble.classList.add("bubble-hidden");
                    if (sheet.classList.contains("active") || backdrop.classList.contains("active")) {
                        closeSheet();
                    }
                } else {
                    bubble.classList.remove("bubble-hidden");
                }
            }

            // Monitor window changes periodically and via DOM mutation
            setInterval(checkWindowVisibility, 350);
            const winContainer = document.getElementById("window-container");
            if (winContainer) {
                const obs = new MutationObserver(checkWindowVisibility);
                obs.observe(winContainer, { childList: true, subtree: true });
            }

            // Dragging & Magnetic Wall-Snap Physics
            function onPointerMove(e) {
                if (!isDragging) return;
                if (e.pointerId !== activePointerId) return;

                const dx = e.clientX - startPointerX;
                const dy = e.clientY - startPointerY;
                if (Math.hypot(dx, dy) > 6) {
                    hasMoved = true;
                }

                const bubbleW = bubble.offsetWidth || 52;
                const bubbleH = bubble.offsetHeight || 52;
                const minX = 6;
                const maxX = window.innerWidth - bubbleW - 6;
                const minY = 6;
                const maxY = window.innerHeight - bubbleH - 45; // keep above quick-launch

                const newX = Math.min(maxX, Math.max(minX, currentLeft + dx));
                const newY = Math.min(maxY, Math.max(minY, currentTop + dy));

                bubble.style.transition = "none";
                bubble.style.left = `${newX}px`;
                bubble.style.top = `${newY}px`;
                bubble.style.right = "auto";
                bubble.style.bottom = "auto";
            }

            function onPointerUp(e) {
                if (!isDragging) return;
                if (e.pointerId !== activePointerId) return;

                isDragging = false;
                window.removeEventListener("pointermove", onPointerMove);
                window.removeEventListener("pointerup", onPointerUp);
                window.removeEventListener("pointercancel", onPointerUp);

                try {
                    if (bubble.hasPointerCapture && bubble.hasPointerCapture(activePointerId)) {
                        bubble.releasePointerCapture(activePointerId);
                    }
                } catch (_) { }
                activePointerId = null;

                if (!hasMoved) {
                    // It was a tap! Open sheet
                    openSheet();
                    return;
                }

                // Snap to nearest wall (Left vs Right)
                const bubbleW = bubble.offsetWidth || 52;
                const rect = bubble.getBoundingClientRect();
                const centerX = rect.left + bubbleW / 2;
                const snapLeft = centerX < window.innerWidth / 2;

                const targetX = snapLeft ? 10 : (window.innerWidth - bubbleW - 10);
                bubble.style.transition = "left 0.34s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.2s ease";
                bubble.style.left = `${targetX}px`;
            }

            bubble.addEventListener("pointerdown", (e) => {
                if (e.pointerType === "mouse" && e.button !== 0) return;
                e.preventDefault();

                isDragging = true;
                hasMoved = false;
                activePointerId = e.pointerId;
                startPointerX = e.clientX;
                startPointerY = e.clientY;

                const rect = bubble.getBoundingClientRect();
                currentLeft = rect.left;
                currentTop = rect.top;

                bubble.style.left = `${currentLeft}px`;
                bubble.style.top = `${currentTop}px`;
                bubble.style.right = "auto";
                bubble.style.bottom = "auto";

                window.addEventListener("pointermove", onPointerMove);
                window.addEventListener("pointerup", onPointerUp);
                window.addEventListener("pointercancel", onPointerUp);

                try {
                    bubble.setPointerCapture(e.pointerId);
                } catch (_) { }
            });
        })();

        window.addEventListener("pageshow", () => {
            const rift = document.getElementById("dimensional-rift");
            const osWin = document.querySelector(".window");
            if (rift) rift.className = "";
            if (osWin) osWin.classList.remove("warping");
        });
