/**
 * LibreQuake — Cyberpunk Touchscreen HUD (Dual-Joystick & Combat System)
 * Phase 2: Frosted-Glass Action Triggers & 8-Slot Radial Weapon Wheel
 * 
 * - Left Virtual Joystick: Movement (Walk/Run/Strafe + Auto-Sprint)
 * - Right Virtual Joystick: Direction / Aim (Continuous Yaw/Pitch Turning)
 * - Action Triggers: Primary Fire (+attack), Claw Fire (Top-Left), Jump (+jump), Use (+use), Run Toggle (+speed)
 * - Weapon System: Next/Prev buttons + Active Weapon Badge with 8-slot Radial Selector Wheel
 * - Top Telemetry Bar: Pause (Menu), Stats (+showscores), Settings
 */

(function (window) {
    'use strict';

    var TouchHUD = {
        active: false,
        version: '1.3.0-phase2+hud',

        // Motion & Look state
        moveVec: { x: 0, y: 0 },
        lookDelta: { x: 0, y: 0 },
        lookVec: { x: 0, y: 0 },
        lastLookPos: { x: 0, y: 0 },
        lookOriginPos: { x: 0, y: 0 },
        sprintActive: false,

        // Configuration
        sensitivityX: 6.0,
        sensitivityY: 4.5,
        invertY: false,
        aimCurveEnabled: true,
        edgeTurnEnabled: true,
        dynamicStickEnabled: true,
        gyroEnabled: false,
        gyroSensitivity: 1.0,
        gyroDelta: { x: 0, y: 0 },
        _lastGyro: null,
        _gyroHandler: null,
        _menuNavDir: 0,
        _lastMenuNavAt: 0,
        edgeTurnSpeed: 0,
        deadzone: 0.06,
        maxRadius: 60, // right aim indicator clamp in px
        moveMaxRadius: 70, // +17% larger walk circle before hitting 360° sprint ring

        // Touch Tracking Identifiers
        moveTouchId: null,
        lookTouchId: null,
        fireAimTouchId: null,
        buttonTouches: {}, // { touchId: buttonElement }

        // Positions
        leftStickCenter: { x: 0, y: 0 },
        rightStickCenter: { x: 0, y: 0 },

        // DOM elements
        container: null,
        leftZone: null,
        rightZone: null,
        leftBase: null,
        leftKnob: null,
        leftLatch: null,
        rightBase: null,
        rightKnob: null,

        // Action Buttons
        btnFire: null,
        btnClawFire: null,
        btnJump: null,
        btnUse: null,
        btnRun: null,
        btnWeapNext: null,
        btnWeapPrev: null,
        btnWeapBadge: null,
        badgeIconEl: null,
        badgeNameEl: null,
        btnPause: null,
        btnStats: null,
        btnSettings: null,

        // Weapon Long-Press Timer
        weaponPressTimer: null,
        weaponPressStart: { x: 0, y: 0 },

        // Lifecycle & Initialization
        init: function (parentEl) {
            if (this.container) return;

            var target = parentEl || document.getElementById('viewport') || document.body;
            this.buildDOM(target);

            // Initialize WeaponWheel if loaded
            if (window.WeaponWheel) {
                window.WeaponWheel.init(this.container);
            }

            // Initialize HUDCustomizer if loaded
            if (window.HUDCustomizer) {
                window.HUDCustomizer.init(this.container);
            }

            this.bindEvents();
            this.resetPositions();

            // Activate strictly on genuine mobile/Android touch devices (never on 680px PC modal iframes)
            this.setActive(this.detectMobileTouch());

            var self = this;
            var onPointerLockChange = function () {
                var lockEl = document.pointerLockElement || document.webkitPointerLockElement || document.mozPointerLockElement;
                if (lockEl) {
                    self.setActive(false);
                }
            };
            document.addEventListener('pointerlockchange', onPointerLockChange);
            document.addEventListener('webkitpointerlockchange', onPointerLockChange);
            document.addEventListener('mozpointerlockchange', onPointerLockChange);

            // Fallback: if a real touch event occurs on an undetected touch-only device, enable TouchHUD
            if (!this.active) {
                var onFirstTouch = function () {
                    var lockEl = document.pointerLockElement || document.webkitPointerLockElement || document.mozPointerLockElement;
                    if (!lockEl && self.detectMobileTouch()) {
                        self.setActive(true);
                    }
                    window.removeEventListener('touchstart', onFirstTouch);
                };
                window.addEventListener('touchstart', onFirstTouch, { passive: true });
            }

            // Expose globally for WebQuake engine hooks
            window.TouchHUD = this;
            console.log('[TouchHUD] Dual-Joystick & Combat System initialized. Active:', this.active);
        },

        detectMobileTouch: function () {
            try {
                if (window.parent && typeof window.parent.isAndroidOrMobileDevice === 'function') {
                    return window.parent.isAndroidOrMobileDevice();
                }
            } catch (e) { }

            var hasMobileUA = /Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            if (hasMobileUA) return true;

            var hasCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
            var hasFine = typeof window.matchMedia === 'function' && window.matchMedia('(any-pointer: fine)').matches;
            return hasCoarse && !hasFine;
        },

        setActive: function (enabled) {
            this.active = !!enabled;
            if (this.container) {
                this.container.style.display = this.active ? 'block' : 'none';
            }
        },

        buildDOM: function (parent) {
            var overlay = document.createElement('div');
            overlay.className = 'touch-hud-overlay';
            overlay.id = 'touch-hud-overlay';

            // 1. Left Touch Zone (Movement)
            var lZone = document.createElement('div');
            lZone.className = 'hud-zone hud-zone-left';

            var lBase = document.createElement('div');
            lBase.className = 'hud-joystick-base movement-stick';

            var lCenter = document.createElement('div');
            lCenter.className = 'hud-joystick-center';

            var lKnob = document.createElement('div');
            lKnob.className = 'hud-joystick-knob';

            var lLabel = document.createElement('div');
            lLabel.className = 'hud-stick-label';
            lLabel.innerText = 'MOVE';

            lBase.appendChild(lCenter);
            lBase.appendChild(lKnob);
            lBase.appendChild(lLabel);

            // 2. Right Touch Zone (Direction / Aim)
            var rZone = document.createElement('div');
            rZone.className = 'hud-zone hud-zone-right';

            var rBase = document.createElement('div');
            rBase.className = 'hud-joystick-base direction-stick';

            var rCenter = document.createElement('div');
            rCenter.className = 'hud-joystick-center';

            var rKnob = document.createElement('div');
            rKnob.className = 'hud-joystick-knob';

            var rLabel = document.createElement('div');
            rLabel.className = 'hud-stick-label';
            rLabel.innerText = 'LOOK / AIM';

            rBase.appendChild(rCenter);
            rBase.appendChild(rKnob);
            rBase.appendChild(rLabel);

            overlay.appendChild(lZone);
            overlay.appendChild(rZone);
            overlay.appendChild(lBase);
            overlay.appendChild(rBase);

            // 3. Top Navigation Telemetry Bar
            var topBar = document.createElement('div');
            topBar.className = 'hud-top-bar';

            var btnPause = document.createElement('button');
            btnPause.className = 'hud-btn hud-btn-util hud-btn-pause';
            btnPause.innerHTML = '<span class="hud-btn-icon">❚❚</span><span>MENU</span>';
            btnPause.title = 'Toggle Main Menu (Esc)';

            var btnStats = document.createElement('button');
            btnStats.className = 'hud-btn hud-btn-util hud-btn-stats';
            btnStats.innerHTML = '<span class="hud-btn-icon">📊</span><span>STATS</span>';

            var btnSettings = document.createElement('button');
            btnSettings.className = 'hud-btn hud-btn-util hud-btn-settings';
            btnSettings.innerHTML = '<span class="hud-btn-icon">⚙️</span><span>HUD</span>';

            var btnStart = document.createElement('button');
            btnStart.className = 'hud-btn hud-btn-util hud-btn-start';
            btnStart.innerHTML = '<span class="hud-btn-icon">↵</span><span>START</span>';
            btnStart.title = 'Select / Start (Enter)';

            // Order: [ HUD | MENU | START ] (START hides dynamically during gameplay)
            topBar.appendChild(btnSettings);
            topBar.appendChild(btnPause);
            topBar.appendChild(btnStart);
            overlay.appendChild(topBar);

            // 4. Secondary / Claw Fire Button (Top-Left for 3-finger / 4-finger claw)
            var btnClawFire = document.createElement('button');
            btnClawFire.className = 'hud-btn hud-btn-claw-fire';
            btnClawFire.id = 'hud-btn-claw-fire';
            btnClawFire.innerHTML = '<span class="claw-trigger-icon">⌖</span><span class="claw-trigger-label">FIRE</span>';
            overlay.appendChild(btnClawFire);

            // 6. Combat Action Buttons (Right quadrant)
            // Primary Fire Button
            var btnFire = document.createElement('button');
            btnFire.className = 'hud-btn hud-btn-fire';
            btnFire.id = 'hud-btn-fire';
            btnFire.innerHTML = '<div class="fire-crosshair">⌖</div><div class="fire-label">FIRE</div>';
            overlay.appendChild(btnFire);

            // Jump Button
            var btnJump = document.createElement('button');
            btnJump.className = 'hud-btn hud-btn-jump';
            btnJump.id = 'hud-btn-jump';
            btnJump.innerHTML = '<div class="jump-arrow">▲</div><div class="jump-label">JUMP</div>';
            overlay.appendChild(btnJump);

            // Use / Interact Button
            var btnUse = document.createElement('button');
            btnUse.className = 'hud-btn hud-btn-use';
            btnUse.id = 'hud-btn-use';
            btnUse.innerHTML = '<span>✋</span><span class="use-label">USE</span>';
            overlay.appendChild(btnUse);

            // 7. Weapon Slider Pill (Top-Left: [ < {WPN} > ])
            var weapCluster = document.createElement('div');
            weapCluster.className = 'hud-weapon-cluster hud-weapon-slider';

            var weapPadLeft = document.createElement('span');
            weapPadLeft.className = 'hud-weap-pad hud-weap-pad-left';
            weapPadLeft.innerText = '‹';
            weapPadLeft.title = 'Slide/Tap Left: Previous Weapon';

            var btnWeapBadge = document.createElement('button');
            btnWeapBadge.className = 'hud-btn hud-weap-badge';
            btnWeapBadge.id = 'hud-weap-badge';
            btnWeapBadge.title = 'Slide Left/Right to Cycle · Tap to Swap · Hold for Wheel';

            var badgeIcon = document.createElement('span');
            badgeIcon.className = 'badge-icon';
            badgeIcon.innerHTML = '<img src="../../quake-weapon/no-bg/double-barrel-shotgun-bg.png" alt="SG" style="width:28px;height:28px;object-fit:contain;display:block;pointer-events:none;">';

            var badgeName = document.createElement('span');
            badgeName.className = 'badge-name';
            badgeName.innerText = 'SG';

            btnWeapBadge.appendChild(badgeIcon);
            btnWeapBadge.appendChild(badgeName);

            var weapPadRight = document.createElement('span');
            weapPadRight.className = 'hud-weap-pad hud-weap-pad-right';
            weapPadRight.innerText = '›';
            weapPadRight.title = 'Slide/Tap Right: Next Weapon';

            weapCluster.appendChild(weapPadLeft);
            weapCluster.appendChild(btnWeapBadge);
            weapCluster.appendChild(weapPadRight);
            overlay.appendChild(weapCluster);

            parent.appendChild(overlay);

            this.container = overlay;
            this.leftZone = lZone;
            this.rightZone = rZone;
            this.leftBase = lBase;
            this.leftKnob = lKnob;
            this.rightBase = rBase;
            this.rightKnob = rKnob;

            this.btnFire = btnFire;
            this.btnClawFire = btnClawFire;
            this.btnJump = btnJump;
            this.btnUse = btnUse;
            this.weapCluster = weapCluster;
            this.weapPadLeft = weapPadLeft;
            this.weapPadRight = weapPadRight;
            this.btnWeapBadge = btnWeapBadge;
            this.badgeIconEl = badgeIcon;
            this.badgeNameEl = badgeName;
            this.btnPause = btnPause;
            this.btnStart = btnStart;
            this.btnSettings = btnSettings;
        },

        resetPositions: function () {
            if (!this.container) return;
            var w = this.container.clientWidth || window.innerWidth;
            var h = this.container.clientHeight || window.innerHeight;

            if (window.HUDCustomizer && typeof window.HUDCustomizer.applyLayout === 'function' && window.HUDCustomizer.currentConfig) {
                window.HUDCustomizer.applyLayout(window.HUDCustomizer.currentConfig);
                return;
            }

            // Movement Stick: 15% from left, 74% from top — left thumb bottom corner
            this.leftStickCenter.x = Math.max(85, w * 0.15);
            this.leftStickCenter.y = Math.min(h - 90, h * 0.74);
            this.leftBase.style.left = this.leftStickCenter.x + 'px';
            this.leftBase.style.top = this.leftStickCenter.y + 'px';

            // Direction / Aim Indicator: Bottom-right ergonomic thumb arc
            this.rightStickCenter.x = Math.min(w * 0.86, w - 76);
            this.rightStickCenter.y = Math.min(h - 86, h * 0.76);
            this.rightBase.style.left = this.rightStickCenter.x + 'px';
            this.rightBase.style.top = this.rightStickCenter.y + 'px';
        },

        bindEvents: function () {
            var self = this;

            // Touch Dispatcher for Movement Stick & 1:1 Relative Swipe Aiming
            var onTouchStart = function (e) {
                if (!self.active) return;
                var rect = self.container.getBoundingClientRect();

                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    var target = document.elementFromPoint(touch.clientX, touch.clientY);
                    var tx = touch.clientX - rect.left;
                    var ty = touch.clientY - rect.top;

                    // Allow dragging directly from Fire button to aim while shooting (COD Mobile style)
                    if (target && target.closest('.hud-btn-fire, .hud-btn-claw-fire')) {
                        if (self.lookTouchId === null) {
                            self.fireAimTouchId = touch.identifier;
                            self.lastLookPos.x = tx;
                            self.lastLookPos.y = ty;
                            self.lookOriginPos.x = tx;
                            self.lookOriginPos.y = ty;
                        }
                        continue;
                    }

                    // If touching another interactive button or active weapon wheel, don't trigger sticks
                    if (target && target.closest('.hud-btn, .hud-weapon-wheel')) {
                        continue;
                    }

                    // Left Screen Half: Dynamic-Origin Movement Joystick
                    if (tx < rect.width * 0.5 && self.moveTouchId === null) {
                        self.moveTouchId = touch.identifier;
                        if (self.dynamicStickEnabled) {
                            var anchorX = Math.max(44, Math.min(rect.width * 0.45, tx));
                            var anchorY = Math.max(64, Math.min(rect.height - 44, ty));
                            self.leftStickCenter.x = anchorX;
                            self.leftStickCenter.y = anchorY;
                            self.leftBase.style.left = anchorX + 'px';
                            self.leftBase.style.top = anchorY + 'px';
                        }
                        self.leftBase.classList.add('active');
                        self.updateMoveTouch(tx, ty);
                        self.vibrate(8);
                    }
                    // Right Screen Half: 1:1 Relative Touch-Swipe Aiming
                    else if (tx >= rect.width * 0.5 && self.lookTouchId === null) {
                        self.lookTouchId = touch.identifier;
                        self.lastLookPos.x = tx;
                        self.lastLookPos.y = ty;
                        self.lookOriginPos.x = tx;
                        self.lookOriginPos.y = ty;
                        self.rightBase.classList.add('active');
                        self.vibrate(6);
                    }
                }
            };

            var onTouchMove = function (e) {
                if (!self.active) return;
                var rect = self.container.getBoundingClientRect();

                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    var tx = touch.clientX - rect.left;
                    var ty = touch.clientY - rect.top;

                    if (touch.identifier === self.moveTouchId) {
                        self.updateMoveTouch(tx, ty);
                    } else if (touch.identifier === self.lookTouchId || touch.identifier === self.fireAimTouchId) {
                        self.updateLookTouch(tx, ty, touch.identifier === self.lookTouchId);
                    } else if (window.WeaponWheel && window.WeaponWheel.visible && touch.identifier === window.WeaponWheel.touchId) {
                        window.WeaponWheel.updateTouch(tx, ty);
                    }
                }
                e.preventDefault();
            };

            var onTouchEnd = function (e) {
                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    if (touch.identifier === self.moveTouchId) {
                        self.moveTouchId = null;
                        self.moveVec.x = 0;
                        self.moveVec.y = 0;
                        self._menuNavDir = 0;
                        self.leftKnob.style.transform = 'translate(-50%, -50%)';
                        self.leftBase.classList.remove('active');
                        self.leftBase.classList.remove('sprint-ring-active');
                        if (self.sprintActive) self.setSprint(false);
                        self.resetPositions();
                    } else if (touch.identifier === self.lookTouchId) {
                        self.lookTouchId = null;
                        self.edgeTurnSpeed = 0;
                        self.lookVec.x = 0;
                        self.lookVec.y = 0;
                        self.rightKnob.style.transform = 'translate(-50%, -50%)';
                        self.rightBase.classList.remove('active');
                        self.rightBase.classList.remove('edge-turning');
                    } else if (touch.identifier === self.fireAimTouchId) {
                        self.fireAimTouchId = null;
                    } else if (window.WeaponWheel && window.WeaponWheel.visible && touch.identifier === window.WeaponWheel.touchId) {
                        window.WeaponWheel.close(true);
                    }
                }
            };

            this.container.addEventListener('touchstart', onTouchStart, { passive: false });
            this.container.addEventListener('touchmove', onTouchMove, { passive: false });
            this.container.addEventListener('touchend', onTouchEnd, { passive: false });
            this.container.addEventListener('touchcancel', onTouchEnd, { passive: false });

            // Button Event Bindings
            this.bindButtonAction(this.btnFire, '+attack', '-attack');
            this.bindButtonAction(this.btnClawFire, '+attack', '-attack');
            this.bindButtonAction(this.btnJump, '+jump', '-jump');
            this.bindButtonAction(this.btnUse, '+use', '-use');

            // Pause / Menu Button (ESC / Toggle Menu)
            var handlePause = function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.M && typeof window.M.ToggleMenu_f === 'function') {
                    window.M.ToggleMenu_f();
                } else {
                    self.sendKey(27);
                }
                self.syncMenuNavVisibility();
                self.vibrate(10);
            };
            this.btnPause.addEventListener('touchstart', handlePause, { passive: false });
            this.btnPause.addEventListener('mousedown', handlePause);

            // Dynamic START button in top bar (Enter)
            var bindNavKey = function (btn, keyCode) {
                if (!btn) return;
                var handler = function (e) {
                    e.preventDefault();
                    e.stopPropagation();
                    self.sendKey(keyCode);
                };
                btn.addEventListener('touchstart', handler, { passive: false });
                btn.addEventListener('mousedown', handler);
            };
            bindNavKey(this.btnStart, 13);  // Key.k.enter

            // Sync menu navigation strip visibility with Quake menu state
            this.syncMenuNavVisibility();
            setInterval(function () {
                if (self.active) self.syncMenuNavVisibility();
            }, 250);

            // Settings / Customizer Button
            var handleSettings = function (e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.HUDCustomizer && typeof window.HUDCustomizer.toggleEditMode === 'function') {
                    window.HUDCustomizer.toggleEditMode();
                } else {
                    alert('HUD Customizer (Phase 3)');
                }
                self.vibrate(12);
            };
            this.btnSettings.addEventListener('touchstart', handleSettings, { passive: false });
            this.btnSettings.addEventListener('mousedown', handleSettings);

            // Weapon Slider Pill ([ < {WPN} > ]): Slide L/R to cycle, Tap to quick-swap, Hold for Radial Wheel
            var sliderTouchId = null;
            var sliderStartX = 0;
            var sliderDidSlide = false;

            var handlePadTap = function (dir, e) {
                e.preventDefault();
                e.stopPropagation();
                if (window.WeaponWheel) {
                    if (dir < 0) window.WeaponWheel.prevWeapon();
                    else window.WeaponWheel.nextWeapon();
                }
                self.vibrate(10);
            };
            this.weapPadLeft.addEventListener('touchstart', function (e) { handlePadTap(-1, e); }, { passive: false });
            this.weapPadLeft.addEventListener('mousedown', function (e) { handlePadTap(-1, e); });
            this.weapPadRight.addEventListener('touchstart', function (e) { handlePadTap(1, e); }, { passive: false });
            this.weapPadRight.addEventListener('mousedown', function (e) { handlePadTap(1, e); });

            var onBadgeTouchStart = function (e) {
                e.preventDefault();
                e.stopPropagation();
                var touch = e.touches ? e.touches[0] : e;
                var rect = self.container.getBoundingClientRect();
                sliderTouchId = touch.identifier !== undefined ? touch.identifier : 'mouse';
                sliderStartX = touch.clientX;
                sliderDidSlide = false;
                self.weaponPressStart = { x: touch.clientX - rect.left, y: touch.clientY - rect.top };

                self.weaponPressTimer = setTimeout(function () {
                    self.weaponPressTimer = null;
                    if (!sliderDidSlide && window.WeaponWheel) {
                        window.WeaponWheel.open(self.weaponPressStart.x, self.weaponPressStart.y, touch.identifier || 1);
                    }
                }, 220);
            };

            var onBadgeTouchMove = function (e) {
                if (sliderTouchId === null) return;
                var touch = null;
                if (e.changedTouches) {
                    for (var i = 0; i < e.changedTouches.length; i++) {
                        if (e.changedTouches[i].identifier === sliderTouchId) { touch = e.changedTouches[i]; break; }
                    }
                } else {
                    touch = e;
                }
                if (!touch) return;
                if (window.WeaponWheel && window.WeaponWheel.visible) {
                    var rect = self.container.getBoundingClientRect();
                    window.WeaponWheel.updateTouch(touch.clientX - rect.left, touch.clientY - rect.top);
                    return;
                }
                var dx = touch.clientX - sliderStartX;
                if (Math.abs(dx) >= 22) {
                    sliderDidSlide = true;
                    sliderStartX = touch.clientX;
                    if (self.weaponPressTimer) {
                        clearTimeout(self.weaponPressTimer);
                        self.weaponPressTimer = null;
                    }
                    if (window.WeaponWheel) {
                        if (dx < 0) window.WeaponWheel.prevWeapon();
                        else window.WeaponWheel.nextWeapon();
                    }
                    self.vibrate(10);
                }
            };

            var onBadgeTouchEnd = function (e) {
                e.preventDefault();
                e.stopPropagation();
                sliderTouchId = null;
                if (self.weaponPressTimer) {
                    clearTimeout(self.weaponPressTimer);
                    self.weaponPressTimer = null;
                    if (!sliderDidSlide && window.WeaponWheel) {
                        window.WeaponWheel.quickSwapLast();
                    }
                } else if (window.WeaponWheel && window.WeaponWheel.visible) {
                    window.WeaponWheel.close(true);
                }
            };

            this.btnWeapBadge.addEventListener('touchstart', onBadgeTouchStart, { passive: false });
            this.btnWeapBadge.addEventListener('touchmove', onBadgeTouchMove, { passive: false });
            this.btnWeapBadge.addEventListener('touchend', onBadgeTouchEnd, { passive: false });
            this.btnWeapBadge.addEventListener('touchcancel', onBadgeTouchEnd, { passive: false });
            this.btnWeapBadge.addEventListener('mousedown', onBadgeTouchStart);
            this.btnWeapBadge.addEventListener('mouseup', onBadgeTouchEnd);

            window.addEventListener('resize', function () {
                self.resetPositions();
            });
            window.addEventListener('orientationchange', function () {
                setTimeout(function () { self.resetPositions(); }, 150);
            });
        },

        bindButtonAction: function (btn, downCmd, upCmd) {
            var self = this;
            if (!btn) return;

            var onDown = function (e) {
                e.preventDefault();
                e.stopPropagation();
                btn.classList.add('active');
                self.sendCmd(downCmd);
                self.vibrate(10);
            };

            var onUp = function (e) {
                e.preventDefault();
                e.stopPropagation();
                btn.classList.remove('active');
                self.sendCmd(upCmd);
            };

            btn.addEventListener('touchstart', onDown, { passive: false });
            btn.addEventListener('touchend', onUp, { passive: false });
            btn.addEventListener('touchcancel', onUp, { passive: false });

            btn.addEventListener('mousedown', onDown);
            btn.addEventListener('mouseup', onUp);
            btn.addEventListener('mouseleave', onUp);
        },

        sendCmd: function (cmd) {
            if (!cmd) return;
            if (window.Cmd) {
                window.Cmd.text += cmd + '\n';
            }
        },

        sendKey: function (keyCode) {
            if (window.Key && typeof window.Key.Event === 'function') {
                window.Key.Event(keyCode, true);
                setTimeout(function () {
                    try { window.Key.Event(keyCode, false); } catch (_) { }
                }, 50);
            } else {
                var evtDown = new KeyboardEvent('keydown', { keyCode: keyCode, which: keyCode, bubbles: true });
                var evtUp = new KeyboardEvent('keyup', { keyCode: keyCode, which: keyCode, bubbles: true });
                Object.defineProperty(evtDown, 'keyCode', { get: function () { return keyCode; } });
                Object.defineProperty(evtUp, 'keyCode', { get: function () { return keyCode; } });
                var target = document.getElementById('mainwindow') || document.body;
                target.dispatchEvent(evtDown);
                setTimeout(function () { target.dispatchEvent(evtUp); }, 50);
            }
            if (this.vibrate) this.vibrate(10);
        },

        isInMenu: function () {
            // Key.dest.value === Key.dest.menu is authoritative in WebQuake
            // (M.state.value stays non-zero after New Game sets Key.dest.value = game)
            if (window.Key && window.Key.dest && typeof window.Key.dest.value === 'number' && typeof window.Key.dest.menu === 'number') {
                return window.Key.dest.value === window.Key.dest.menu;
            }
            if (window.M && window.M.state && typeof window.M.state.value === 'number') {
                return window.M.state.value !== window.M.state.none;
            }
            return false;
        },

        updateMoveTouch: function (tx, ty) {
            var dx = tx - this.leftStickCenter.x;
            var dy = ty - this.leftStickCenter.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var moveRadius = this.moveMaxRadius || 70;

            var angle = Math.atan2(dy, dx);
            var clampedDist = Math.min(dist, moveRadius);
            var kx = Math.cos(angle) * clampedDist;
            var ky = Math.sin(angle) * clampedDist;

            this.leftKnob.style.transform = 'translate(calc(-50% + ' + kx.toFixed(1) + 'px), calc(-50% + ' + ky.toFixed(1) + 'px))';

            // When a Quake menu is open, route left joystick to Up/Down/Left/Right menu navigation
            if (this.isInMenu()) {
                this.moveVec.x = 0;
                this.moveVec.y = 0;
                if (this.sprintActive) this.setSprint(false);
                if (this.leftBase) this.leftBase.classList.remove('sprint-ring-active');

                if (dist < moveRadius * 0.42) {
                    this._menuNavDir = 0;
                    return;
                }
                var navKey = (Math.abs(dy) >= Math.abs(dx))
                    ? (dy < 0 ? 128 : 129)  // uparrow : downarrow
                    : (dx < 0 ? 130 : 131); // leftarrow : rightarrow
                var now = Date.now();
                if (navKey !== this._menuNavDir || (now - this._lastMenuNavAt) >= 180) {
                    this._menuNavDir = navKey;
                    this._lastMenuNavAt = now;
                    this.sendKey(navKey);
                }
                return;
            }

            // 360° Outer Sprint Ring: pulling past 90% radius in any direction engages sprint
            if (dist >= moveRadius * 0.90) {
                if (!this.sprintActive) {
                    this.setSprint(true);
                    if (this.vibrate) this.vibrate(12);
                }
                if (this.leftBase) this.leftBase.classList.add('sprint-ring-active');
            } else if (dist < moveRadius * 0.82) {
                if (this.sprintActive) {
                    this.setSprint(false);
                }
                if (this.leftBase) this.leftBase.classList.remove('sprint-ring-active');
            }

            var normDist = clampedDist / moveRadius;
            if (normDist < this.deadzone) {
                this.moveVec.x = 0;
                this.moveVec.y = 0;
            } else {
                var remapped = (normDist - this.deadzone) / (1 - this.deadzone);
                this.moveVec.x = Math.cos(angle) * remapped;
                this.moveVec.y = -Math.sin(angle) * remapped;
            }
        },

        syncMenuNavVisibility: function () {
            if (!this.btnStart) return;
            var inMenu = this.isInMenu();
            if (!inMenu && window.CL && window.CL.cls && window.CL.cls.demoplayback) {
                inMenu = true;
            }
            this.btnStart.classList.toggle('is-hidden', !inMenu);
        },

        updateLookTouch: function (tx, ty, showKnobFeedback) {
            var dx = tx - this.lastLookPos.x;
            var dy = ty - this.lastLookPos.y;
            this.lastLookPos.x = tx;
            this.lastLookPos.y = ty;

            // Accumulate 1:1 pixel swipe deltas to be consumed on the next engine frame
            this.lookDelta.x += dx;
            this.lookDelta.y += dy;

            // Optional Edge-Turn Assist when holding thumb at the right/inner edge of aim zone
            if (this.edgeTurnEnabled && this.container && showKnobFeedback) {
                var w = this.container.clientWidth || window.innerWidth || 0;
                if (w > 0 && tx >= w * 0.90 && (tx - this.lookOriginPos.x) > 28) {
                    this.edgeTurnSpeed = 1;
                } else if (w > 0 && tx <= w * 0.54 && (this.lookOriginPos.x - tx) > 28) {
                    this.edgeTurnSpeed = -1;
                } else {
                    this.edgeTurnSpeed = 0;
                }
                if (this.rightBase) {
                    this.rightBase.classList.toggle('edge-turning', this.edgeTurnSpeed !== 0);
                }
            } else {
                this.edgeTurnSpeed = 0;
            }

            if (showKnobFeedback && this.rightKnob) {
                var odx = tx - this.lookOriginPos.x;
                var ody = ty - this.lookOriginPos.y;
                var dist = Math.sqrt(odx * odx + ody * ody);
                var angle = Math.atan2(ody, odx);
                var clamped = Math.min(dist, this.maxRadius);
                var kx = Math.cos(angle) * clamped;
                var ky = Math.sin(angle) * clamped;
                this.rightKnob.style.transform = 'translate(calc(-50% + ' + kx.toFixed(1) + 'px), calc(-50% + ' + ky.toFixed(1) + 'px))';
            }
        },

        // Engine Hook: Called by CL.BaseMove in CL.js
        getMoveVector: function () {
            return this.moveVec;
        },

        shapeAimDelta: function (rawDelta, sens) {
            if (!rawDelta) return 0;
            if (!this.aimCurveEnabled) {
                return rawDelta * (sens * 0.55);
            }
            var sign = rawDelta < 0 ? -1 : 1;
            var abs = Math.min(Math.abs(rawDelta), 90);
            // Precision curve: responsive micro-aim + effortless wide flicks
            return sign * Math.pow(abs, 1.15) * (sens * 0.52);
        },

        setGyroEnabled: function (enabled) {
            var self = this;
            var next = !!enabled;
            if (next === this.gyroEnabled) return;
            this.gyroEnabled = next;
            this._lastGyro = null;
            this.gyroDelta.x = 0;
            this.gyroDelta.y = 0;

            if (typeof window === 'undefined') return;
            if (!next) {
                if (this._gyroHandler) {
                    window.removeEventListener('deviceorientation', this._gyroHandler);
                }
                return;
            }

            if (!this._gyroHandler) {
                this._gyroHandler = function (e) { self._onDeviceOrientation(e); };
            }
            var attach = function () {
                window.addEventListener('deviceorientation', self._gyroHandler, { passive: true });
            };
            if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
                DeviceOrientationEvent.requestPermission().then(function (state) {
                    if (state === 'granted') attach();
                    else self.gyroEnabled = false;
                }).catch(function () { self.gyroEnabled = false; });
            } else {
                attach();
            }
        },

        _onDeviceOrientation: function (e) {
            if (!this.gyroEnabled || e.alpha === null || e.beta === null) return;
            var a = Number(e.alpha) || 0;
            var b = Number(e.beta) || 0;
            if (!this._lastGyro) {
                this._lastGyro = { a: a, b: b };
                return;
            }
            var da = ((a - this._lastGyro.a + 540) % 360) - 180;
            var db = b - this._lastGyro.b;
            this._lastGyro.a = a;
            this._lastGyro.b = b;

            // Suppress tiny MEMS sensor jitter (< 0.08 deg) and ignore sudden > 45 deg spikes
            if (Math.abs(da) > 0.08 && Math.abs(da) < 45) {
                this.gyroDelta.x -= da * 2.2;
            }
            if (Math.abs(db) > 0.08 && Math.abs(db) < 45) {
                this.gyroDelta.y -= db * 1.8;
            }
        },

        // Engine Hook: Called by IN.Move in IN.js
        getLookDelta: function () {
            var hasSwipe = this.lookDelta.x !== 0 || this.lookDelta.y !== 0;
            var hasEdge = this.edgeTurnEnabled && this.edgeTurnSpeed !== 0 && this.lookTouchId !== null;
            var hasGyro = this.gyroEnabled && (this.gyroDelta.x !== 0 || this.gyroDelta.y !== 0);
            if (!hasSwipe && !hasEdge && !hasGyro) {
                return null;
            }
            var yawDelta = this.shapeAimDelta(this.lookDelta.x, this.sensitivityX);
            if (hasEdge) {
                yawDelta += this.edgeTurnSpeed * this.sensitivityX * 2.4;
            }
            var pitchDelta = (this.invertY ? -1 : 1) * this.shapeAimDelta(this.lookDelta.y, this.sensitivityY);
            if (hasGyro) {
                yawDelta += this.gyroDelta.x * this.gyroSensitivity;
                pitchDelta += (this.invertY ? -1 : 1) * this.gyroDelta.y * this.gyroSensitivity;
                this.gyroDelta.x = 0;
                this.gyroDelta.y = 0;
            }

            this.lookDelta.x = 0;
            this.lookDelta.y = 0;

            return {
                x: yawDelta,
                y: pitchDelta
            };
        },

        isSprintActive: function () {
            return this.sprintActive;
        },

        setSprint: function (state) {
            this.sprintActive = !!state;
            if (this.leftKnob) {
                this.leftKnob.classList.toggle('latched', this.sprintActive);
            }
        },

        updateWeaponBadge: function (weapon) {
            if (!weapon) return;
            if (this.badgeIconEl) {
                if (weapon.img) {
                    this.badgeIconEl.innerHTML = '<img src="' + weapon.img + '" alt="' + weapon.short + '" style="width:28px;height:28px;object-fit:contain;display:block;pointer-events:none;">';
                } else {
                    this.badgeIconEl.innerText = weapon.icon || '';
                }
            }
            if (this.badgeNameEl) this.badgeNameEl.innerText = weapon.short;
        },

        vibrate: function (ms) {
            try {
                if (navigator && typeof navigator.vibrate === 'function') {
                    navigator.vibrate(ms || 10);
                }
            } catch (e) { }
        }
    };

    window.TouchHUD = TouchHUD;

})(window);
