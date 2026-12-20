/**
 * LibreQuake — Cyberpunk Touchscreen HUD Customizer & Layout Engine
 * Phase 3 Subsystem
 * 
 * Features:
 * - Interactive in-game visual drag-and-drop editor
 * - Floating element inspector (Size 60-160%, Opacity 15-100%, Show/Hide)
 * - Layout Presets (2-Finger, 3-Finger Claw, 4-Finger Claw Pro, Left-Handed)
 * - Global gameplay telemetry (Sensitivity X/Y, Invert Y, Haptics)
 * - Persistent configuration in localStorage (librequake_hud_config_v4)
 */

(function (window) {
    'use strict';

    var STORAGE_KEY = 'librequake_hud_config_v7';

    var ELEMENT_NAMES = {
        moveStick: 'Movement Joystick',
        directionStick: 'Direction / Aim Joystick',
        btnFire: 'Primary Fire Trigger',
        btnClawFire: 'Claw Fire Trigger',
        btnJump: 'Jump Button',
        btnUse: 'Use / Interact Button',
        btnRun: 'Run Toggle Button',
        weapCluster: 'Weapon Controls Cluster'
    };

    var HUDCustomizer = {
        isEditing: false,
        container: null,
        currentConfig: null,
        selectedKey: null,
        draggedKey: null,
        dragStart: { x: 0, y: 0 },
        initialPos: { left: 0, top: 0 },

        // DOM elements
        editorOverlay: null,
        toolbar: null,
        inspector: null,
        sizeSlider: null,
        sizeValueText: null,
        opacitySlider: null,
        opacityValueText: null,
        visibleCheckbox: null,
        selectedTitleText: null,

        init: function (containerEl) {
            this.container = containerEl || document.getElementById('touch-hud-overlay');
            this.currentConfig = this.loadConfig();
            this.applyConfig(this.currentConfig);
            this.buildEditorDOM();
        },

        loadConfig: function () {
            try {
                var raw = localStorage.getItem(STORAGE_KEY);
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (parsed && parsed.elements) {
                        return parsed;
                    }
                }
            } catch (e) {
                console.warn('[HUDCustomizer] Failed to read localStorage:', e);
            }
            // Fallback to default preset
            var defaultPreset = window.HUDPresets ? window.HUDPresets.getPreset('two_finger') : null;
            return {
                presetId: 'two_finger',
                global: window.HUDPresets ? Object.assign({}, window.HUDPresets.DEFAULT_GLOBAL) : {
                    sensitivityX: 6.0,
                    sensitivityY: 4.5,
                    invertY: false,
                    haptics: true,
                    autoSprint: true
                },
                elements: defaultPreset ? JSON.parse(JSON.stringify(defaultPreset.elements)) : {}
            };
        },

        saveConfig: function (config) {
            var cfg = config || this.currentConfig;
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
                console.log('[HUDCustomizer] Saved HUD configuration to localStorage');
            } catch (e) {
                console.error('[HUDCustomizer] Failed to save to localStorage:', e);
            }
        },

        applyConfig: function (config) {
            if (!config || !this.container) return;
            var w = this.container.clientWidth || window.innerWidth;
            var h = this.container.clientHeight || window.innerHeight;

            var elements = config.elements || {};
            var hud = window.TouchHUD;
            if (!hud) return;

            // Mapping from element key to DOM element
            var domMap = {
                moveStick: hud.leftBase,
                directionStick: hud.rightBase,
                btnFire: hud.btnFire,
                btnClawFire: hud.btnClawFire,
                btnJump: hud.btnJump,
                btnUse: hud.btnUse,
                btnRun: hud.btnRun,
                weapCluster: hud.container ? hud.container.querySelector('.hud-weapon-cluster') : null
            };

            for (var key in elements) {
                var elData = elements[key];
                var domEl = domMap[key];
                if (!domEl) continue;

                // Position in percentages
                domEl.style.left = elData.left + '%';
                domEl.style.top = elData.top + '%';
                domEl.style.opacity = elData.opacity !== undefined ? elData.opacity : 0.85;
                domEl.style.transform = 'translate(-50%, -50%) scale(' + (elData.scale || 1.0) + ')';
                domEl.style.display = elData.visible ? 'flex' : 'none';

                // Sync internal TouchHUD joystick centers if applicable
                if (key === 'moveStick' && hud.leftStickCenter) {
                    hud.leftStickCenter.x = (elData.left / 100) * w;
                    hud.leftStickCenter.y = (elData.top / 100) * h;
                } else if (key === 'directionStick' && hud.rightStickCenter) {
                    hud.rightStickCenter.x = (elData.left / 100) * w;
                    hud.rightStickCenter.y = (elData.top / 100) * h;
                }
            }

            // Apply global settings
            if (config.global) {
                hud.sensitivityX = config.global.sensitivityX || 6.0;
                hud.sensitivityY = config.global.sensitivityY || 4.5;
                hud.invertY = !!config.global.invertY;
                hud.aimCurveEnabled = config.global.aimCurveEnabled !== false;
                hud.edgeTurnEnabled = config.global.edgeTurnEnabled !== false;
                hud.dynamicStickEnabled = config.global.dynamicStickEnabled !== false;
                hud.gyroSensitivity = config.global.gyroSensitivity || 1.0;
                if (typeof hud.setGyroEnabled === 'function') {
                    hud.setGyroEnabled(!!config.global.gyroEnabled);
                }
            }
        },

        buildEditorDOM: function () {
            if (this.editorOverlay || !this.container) return;

            // Editor Layer
            var editorLayer = document.createElement('div');
            editorLayer.className = 'hud-editor-overlay';
            editorLayer.id = 'hud-editor-overlay';

            // Top Editor Toolbar
            var toolbar = document.createElement('div');
            toolbar.className = 'hud-editor-toolbar';
            toolbar.innerHTML = `
                <div class="hud-editor-title">🛠️ HUD CUSTOMIZER</div>
                <div class="hud-editor-presets">
                    <button class="hud-editor-btn" data-preset="two_finger">2-Finger</button>
                    <button class="hud-editor-btn" data-preset="three_finger_claw">3-Finger Claw</button>
                    <button class="hud-editor-btn" data-preset="four_finger_claw">4-Finger Claw</button>
                    <button class="hud-editor-btn" data-preset="left_handed">Left-Handed</button>
                </div>
                <div class="hud-editor-actions">
                    <button class="hud-editor-btn btn-save" id="hud-save-btn">💾 Save & Exit</button>
                    <button class="hud-editor-btn btn-reset" id="hud-reset-btn">↺ Reset</button>
                    <button class="hud-editor-btn btn-cancel" id="hud-cancel-btn">✕ Cancel</button>
                </div>
            `;
            editorLayer.appendChild(toolbar);

            // Floating Inspector Panel
            var inspector = document.createElement('div');
            inspector.className = 'hud-editor-inspector';
            inspector.innerHTML = `
                <div class="inspector-header">
                    <span id="inspector-title">SELECT A CONTROL</span>
                </div>
                <div class="inspector-row">
                    <label>Scale: <span id="inspector-size-val">100%</span></label>
                    <input type="range" id="inspector-size-slider" min="60" max="160" value="100">
                </div>
                <div class="inspector-row">
                    <label>Opacity: <span id="inspector-opacity-val">85%</span></label>
                    <input type="range" id="inspector-opacity-slider" min="15" max="100" value="85">
                </div>
                <div class="inspector-row-check">
                    <label><input type="checkbox" id="inspector-visible-check" checked> Visible on Screen</label>
                </div>
                <div class="inspector-row-check">
                    <label><input type="checkbox" id="inspector-aimcurve-check" checked> Aim Acceleration Curve</label>
                </div>
                <div class="inspector-row-check">
                    <label><input type="checkbox" id="inspector-edgeturn-check" checked> Edge-Turn Assist</label>
                </div>
                <div class="inspector-row-check">
                    <label><input type="checkbox" id="inspector-dynstick-check" checked> Dynamic Move Stick</label>
                </div>
                <div class="inspector-row-check">
                    <label><input type="checkbox" id="inspector-gyro-check"> Gyroscope Aiming</label>
                </div>
                <div class="inspector-row">
                    <label>Aim Sens X: <span id="inspector-sensx-val">6.0</span></label>
                    <input type="range" id="inspector-sensx-slider" min="2" max="12" step="0.5" value="6">
                </div>
                <div class="inspector-row">
                    <label>Aim Sens Y: <span id="inspector-sensy-val">4.5</span></label>
                    <input type="range" id="inspector-sensy-slider" min="2" max="12" step="0.5" value="4.5">
                </div>
            `;
            editorLayer.appendChild(inspector);

            this.container.appendChild(editorLayer);

            this.editorOverlay = editorLayer;
            this.toolbar = toolbar;
            this.inspector = inspector;
            this.sizeSlider = inspector.querySelector('#inspector-size-slider');
            this.sizeValueText = inspector.querySelector('#inspector-size-val');
            this.opacitySlider = inspector.querySelector('#inspector-opacity-slider');
            this.opacityValueText = inspector.querySelector('#inspector-opacity-val');
            this.visibleCheckbox = inspector.querySelector('#inspector-visible-check');
            this.aimCurveCheckbox = inspector.querySelector('#inspector-aimcurve-check');
            this.edgeTurnCheckbox = inspector.querySelector('#inspector-edgeturn-check');
            this.dynStickCheckbox = inspector.querySelector('#inspector-dynstick-check');
            this.gyroCheckbox = inspector.querySelector('#inspector-gyro-check');
            this.sensXSlider = inspector.querySelector('#inspector-sensx-slider');
            this.sensXValueText = inspector.querySelector('#inspector-sensx-val');
            this.sensYSlider = inspector.querySelector('#inspector-sensy-slider');
            this.sensYValueText = inspector.querySelector('#inspector-sensy-val');
            this.selectedTitleText = inspector.querySelector('#inspector-title');

            this.bindEditorEvents();
        },

        bindEditorEvents: function () {
            var self = this;

            // Preset Buttons
            var presetBtns = this.toolbar.querySelectorAll('[data-preset]');
            presetBtns.forEach(function (btn) {
                btn.addEventListener('click', function (e) {
                    e.stopPropagation();
                    var presetId = btn.getAttribute('data-preset');
                    self.applyPreset(presetId);
                    self.vibrate(10);
                });
            });

            // Action Buttons
            this.toolbar.querySelector('#hud-save-btn').addEventListener('click', function (e) {
                e.stopPropagation();
                self.exitEditMode(true);
            });
            this.toolbar.querySelector('#hud-reset-btn').addEventListener('click', function (e) {
                e.stopPropagation();
                self.resetToDefault();
            });
            this.toolbar.querySelector('#hud-cancel-btn').addEventListener('click', function (e) {
                e.stopPropagation();
                self.exitEditMode(false);
            });

            var bindGlobalToggle = function (chk, prop) {
                if (!chk) return;
                var g = (self.currentConfig && self.currentConfig.global) || {};
                chk.checked = g[prop] !== false;
                chk.addEventListener('change', function () {
                    if (!self.currentConfig.global) self.currentConfig.global = {};
                    self.currentConfig.global[prop] = !!chk.checked;
                    self.applyConfig(self.currentConfig);
                });
            };
            bindGlobalToggle(this.aimCurveCheckbox, 'aimCurveEnabled');
            bindGlobalToggle(this.edgeTurnCheckbox, 'edgeTurnEnabled');
            bindGlobalToggle(this.dynStickCheckbox, 'dynamicStickEnabled');
            if (this.gyroCheckbox) {
                var g = (self.currentConfig && self.currentConfig.global) || {};
                this.gyroCheckbox.checked = !!g.gyroEnabled;
                this.gyroCheckbox.addEventListener('change', function () {
                    if (!self.currentConfig.global) self.currentConfig.global = {};
                    self.currentConfig.global.gyroEnabled = !!self.gyroCheckbox.checked;
                    self.applyConfig(self.currentConfig);
                });
            }
            var bindSensSlider = function (slider, valEl, prop, defVal) {
                if (!slider) return;
                var g = (self.currentConfig && self.currentConfig.global) || {};
                var cur = g[prop] !== undefined ? g[prop] : defVal;
                slider.value = cur;
                if (valEl) valEl.innerText = Number(cur).toFixed(1);
                slider.addEventListener('input', function () {
                    if (!self.currentConfig.global) self.currentConfig.global = {};
                    var v = parseFloat(slider.value);
                    self.currentConfig.global[prop] = v;
                    if (valEl) valEl.innerText = v.toFixed(1);
                    self.applyConfig(self.currentConfig);
                });
            };
            bindSensSlider(this.sensXSlider, this.sensXValueText, 'sensitivityX', 6.0);
            bindSensSlider(this.sensYSlider, this.sensYValueText, 'sensitivityY', 4.5);

            // Inspector Sliders
            this.sizeSlider.addEventListener('input', function () {
                if (!self.selectedKey || !self.currentConfig.elements[self.selectedKey]) return;
                var val = parseInt(self.sizeSlider.value, 10);
                self.sizeValueText.innerText = val + '%';
                self.currentConfig.elements[self.selectedKey].scale = val / 100.0;
                self.applyConfig(self.currentConfig);
            });

            this.opacitySlider.addEventListener('input', function () {
                if (!self.selectedKey || !self.currentConfig.elements[self.selectedKey]) return;
                var val = parseInt(self.opacitySlider.value, 10);
                self.opacityValueText.innerText = val + '%';
                self.currentConfig.elements[self.selectedKey].opacity = val / 100.0;
                self.applyConfig(self.currentConfig);
            });

            this.visibleCheckbox.addEventListener('change', function () {
                if (!self.selectedKey || !self.currentConfig.elements[self.selectedKey]) return;
                var isVis = self.visibleCheckbox.checked;
                self.currentConfig.elements[self.selectedKey].visible = isVis;
                self.applyConfig(self.currentConfig);
            });

            // Drag and Drop Logic on Configurable HUD Elements
            var hud = window.TouchHUD;
            if (!hud) return;

            var elementKeys = [
                { key: 'moveStick', el: hud.leftBase },
                { key: 'directionStick', el: hud.rightBase },
                { key: 'btnFire', el: hud.btnFire },
                { key: 'btnClawFire', el: hud.btnClawFire },
                { key: 'btnJump', el: hud.btnJump },
                { key: 'btnUse', el: hud.btnUse },
                { key: 'btnRun', el: hud.btnRun },
                { key: 'weapCluster', el: hud.container.querySelector('.hud-weapon-cluster') }
            ];

            elementKeys.forEach(function (item) {
                if (!item.el) return;
                item.el.dataset.hudKey = item.key;

                var onPointerDown = function (e) {
                    if (!self.isEditing) return;
                    e.preventDefault();
                    e.stopPropagation();

                    self.selectElement(item.key);
                    self.draggedKey = item.key;

                    var pt = e.touches ? e.touches[0] : e;
                    self.dragStart = { x: pt.clientX, y: pt.clientY };
                    var current = self.currentConfig.elements[item.key] || { left: 50, top: 50 };
                    self.initialPos = { left: current.left, top: current.top };
                    self.vibrate(8);
                };

                item.el.addEventListener('touchstart', onPointerDown, { passive: false });
                item.el.addEventListener('mousedown', onPointerDown);
            });

            var onPointerMove = function (e) {
                if (!self.isEditing || !self.draggedKey) return;
                e.preventDefault();

                var pt = e.touches ? e.touches[0] : e;
                var w = self.container.clientWidth || window.innerWidth;
                var h = self.container.clientHeight || window.innerHeight;

                var dx = pt.clientX - self.dragStart.x;
                var dy = pt.clientY - self.dragStart.y;

                var dPercentX = (dx / w) * 100;
                var dPercentY = (dy / h) * 100;

                var newLeft = Math.max(5, Math.min(95, self.initialPos.left + dPercentX));
                var newTop = Math.max(8, Math.min(94, self.initialPos.top + dPercentY));

                self.currentConfig.elements[self.draggedKey].left = Math.round(newLeft * 10) / 10;
                self.currentConfig.elements[self.draggedKey].top = Math.round(newTop * 10) / 10;
                self.applyConfig(self.currentConfig);
            };

            var onPointerUp = function (e) {
                if (self.draggedKey) {
                    self.draggedKey = null;
                }
            };

            window.addEventListener('touchmove', onPointerMove, { passive: false });
            window.addEventListener('mousemove', onPointerMove);
            window.addEventListener('touchend', onPointerUp);
            window.addEventListener('mouseup', onPointerUp);
        },

        selectElement: function (key) {
            this.selectedKey = key;
            var elData = this.currentConfig.elements[key];
            if (!elData) return;

            // Highlight in DOM
            var prevSelected = this.container.querySelectorAll('.hud-edit-selected');
            prevSelected.forEach(function (el) { el.classList.remove('hud-edit-selected'); });

            var hud = window.TouchHUD;
            var targetEl = null;
            if (key === 'moveStick') targetEl = hud.leftBase;
            else if (key === 'directionStick') targetEl = hud.rightBase;
            else if (key === 'btnFire') targetEl = hud.btnFire;
            else if (key === 'btnClawFire') targetEl = hud.btnClawFire;
            else if (key === 'btnJump') targetEl = hud.btnJump;
            else if (key === 'btnUse') targetEl = hud.btnUse;
            else if (key === 'btnRun') targetEl = hud.btnRun;
            else if (key === 'weapCluster') targetEl = hud.container.querySelector('.hud-weapon-cluster');

            if (targetEl) {
                targetEl.classList.add('hud-edit-selected');
            }

            // Update Inspector UI
            this.selectedTitleText.innerText = ELEMENT_NAMES[key] || key;
            var scaleVal = Math.round((elData.scale || 1.0) * 100);
            this.sizeSlider.value = scaleVal;
            this.sizeValueText.innerText = scaleVal + '%';

            var opacityVal = Math.round((elData.opacity !== undefined ? elData.opacity : 0.85) * 100);
            this.opacitySlider.value = opacityVal;
            this.opacityValueText.innerText = opacityVal + '%';

            this.visibleCheckbox.checked = !!elData.visible;
            this.inspector.classList.add('visible');
        },

        applyPreset: function (presetId) {
            if (!window.HUDPresets) return;
            var preset = window.HUDPresets.getPreset(presetId);
            if (!preset) return;

            this.currentConfig.presetId = presetId;
            this.currentConfig.elements = JSON.parse(JSON.stringify(preset.elements));
            this.applyConfig(this.currentConfig);

            if (this.selectedKey) {
                this.selectElement(this.selectedKey);
            }
            console.log('[HUDCustomizer] Switched to preset:', preset.name);
        },

        resetToDefault: function () {
            this.applyPreset('two_finger');
            this.saveConfig(this.currentConfig);
            this.vibrate(15);
        },

        toggleEditMode: function () {
            if (this.isEditing) {
                this.exitEditMode(true);
            } else {
                this.enterEditMode();
            }
        },

        enterEditMode: function () {
            this.isEditing = true;
            if (this.editorOverlay) {
                this.editorOverlay.classList.add('active');
            }
            if (this.container) {
                this.container.classList.add('hud-editing');
            }

            // Pause Quake game
            if (window.M && typeof window.M.ToggleMenu_f === 'function') {
                window.M.ToggleMenu_f();
            }

            // Select default element (Primary Fire)
            this.selectElement('btnFire');
            this.vibrate(15);
            console.log('[HUDCustomizer] Entered HUD Edit Mode');
        },

        exitEditMode: function (save) {
            this.isEditing = false;
            if (this.editorOverlay) {
                this.editorOverlay.classList.remove('active');
            }
            if (this.container) {
                this.container.classList.remove('hud-editing');
            }
            if (this.inspector) {
                this.inspector.classList.remove('visible');
            }

            var selected = this.container.querySelectorAll('.hud-edit-selected');
            selected.forEach(function (el) { el.classList.remove('hud-edit-selected'); });

            if (save) {
                this.saveConfig(this.currentConfig);
            } else {
                this.currentConfig = this.loadConfig();
                this.applyConfig(this.currentConfig);
            }

            this.vibrate(10);
            console.log('[HUDCustomizer] Exited HUD Edit Mode. Saved:', !!save);
        },

        vibrate: function (ms) {
            try {
                if (navigator && typeof navigator.vibrate === 'function') {
                    navigator.vibrate(ms || 10);
                }
            } catch (e) { }
        }
    };

    window.HUDCustomizer = HUDCustomizer;

})(window);
