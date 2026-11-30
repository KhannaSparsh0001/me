/**
 * LibreQuake — Cyberpunk Touchscreen HUD (Dual-Joystick Engine)
 * Phase 1: Native Ultra-Widescreen Multi-Touch Engine
 * - Left Virtual Joystick: Movement (Forward/Back/Strafe + Auto-Sprint Latch)
 * - Right Virtual Joystick: Direction / Aim (Proportional Yaw/Pitch Camera Rotation)
 */

(function (window) {
    'use strict';

    var TouchHUD = {
        active: false,
        version: '1.0.0-phase1',

        // Motion & Look state
        moveVec: { x: 0, y: 0 },
        lookDelta: { x: 0, y: 0 },
        lookVec: { x: 0, y: 0 },
        sprintActive: false,

        // Configuration
        sensitivityX: 4.5,
        sensitivityY: 3.5,
        invertY: false,
        deadzone: 0.08,
        maxRadius: 52, // max joystick knob travel in px

        // Touch Tracking Identifiers
        moveTouchId: null,
        lookTouchId: null,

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

        // Lifecycle & Initialization
        init: function (parentEl) {
            if (this.container) return;

            var target = parentEl || document.getElementById('viewport') || document.body;
            this.buildDOM(target);
            this.bindEvents();
            this.resetPositions();

            // Auto-activate if touch is supported or on mobile screen
            var isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0) || (window.innerWidth <= 1024);
            this.active = isTouchDevice;

            if (this.container) {
                this.container.style.display = this.active ? 'block' : 'none';
            }

            // Expose globally for WebQuake engine hooks
            window.TouchHUD = this;
            console.log('[TouchHUD] Dual-Joystick Engine initialized. Active:', this.active);
        },

        buildDOM: function (parent) {
            var overlay = document.createElement('div');
            overlay.className = 'touch-hud-overlay';
            overlay.id = 'touch-hud-overlay';

            // Left Touch Zone (Movement)
            var lZone = document.createElement('div');
            lZone.className = 'hud-zone hud-zone-left';

            var lBase = document.createElement('div');
            lBase.className = 'hud-joystick-base movement-stick';

            var lSprintLatch = document.createElement('div');
            lSprintLatch.className = 'hud-sprint-latch';
            lSprintLatch.innerText = '⚡ SPRINT';

            var lCenter = document.createElement('div');
            lCenter.className = 'hud-joystick-center';

            var lKnob = document.createElement('div');
            lKnob.className = 'hud-joystick-knob';

            var lLabel = document.createElement('div');
            lLabel.className = 'hud-stick-label';
            lLabel.innerText = 'MOVE';

            lBase.appendChild(lSprintLatch);
            lBase.appendChild(lCenter);
            lBase.appendChild(lKnob);
            lBase.appendChild(lLabel);
            lZone.appendChild(lBase);

            // Right Touch Zone (Direction / Aim)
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
            rZone.appendChild(rBase);

            overlay.appendChild(lZone);
            overlay.appendChild(rZone);
            parent.appendChild(overlay);

            this.container = overlay;
            this.leftZone = lZone;
            this.rightZone = rZone;
            this.leftBase = lBase;
            this.leftKnob = lKnob;
            this.leftLatch = lSprintLatch;
            this.rightBase = rBase;
            this.rightKnob = rKnob;
        },

        resetPositions: function () {
            if (!this.container) return;
            var w = this.container.clientWidth || window.innerWidth;
            var h = this.container.clientHeight || window.innerHeight;

            // Default Left Stick: 20% from left, 75% from top
            this.leftStickCenter.x = Math.max(75, w * 0.18);
            this.leftStickCenter.y = Math.min(h - 75, h * 0.78);
            this.leftBase.style.left = this.leftStickCenter.x + 'px';
            this.leftBase.style.top = this.leftStickCenter.y + 'px';

            // Default Right Stick: 82% from left, 75% from top
            this.rightStickCenter.x = Math.min(w - 75, w * 0.82);
            this.rightStickCenter.y = Math.min(h - 75, h * 0.78);
            this.rightBase.style.left = this.rightStickCenter.x + 'px';
            this.rightBase.style.top = this.rightStickCenter.y + 'px';
        },

        bindEvents: function () {
            var self = this;

            var onTouchStart = function (e) {
                if (!self.active) return;
                var rect = self.container.getBoundingClientRect();

                for (var i = 0; i < e.changedTouches.length; i++) {
                    var touch = e.changedTouches[i];
                    var tx = touch.clientX - rect.left;
                    var ty = touch.clientY - rect.top;

                    // Left Screen Half: Movement Joystick
                    if (tx < rect.width * 0.5 && self.moveTouchId === null) {
                        self.moveTouchId = touch.identifier;
                        // Dynamically anchor to touch position if within reasonable margin
                        self.leftStickCenter.x = Math.max(65, Math.min(rect.width * 0.5 - 65, tx));
                        self.leftStickCenter.y = Math.max(65, Math.min(rect.height - 65, ty));
                        self.leftBase.style.left = self.leftStickCenter.x + 'px';
                        self.leftBase.style.top = self.leftStickCenter.y + 'px';
                        self.leftBase.classList.add('active');
                        self.updateMoveTouch(tx, ty);
                        self.vibrate(8);
                    }
                    // Right Screen Half: Direction Joystick
                    else if (tx >= rect.width * 0.5 && self.lookTouchId === null) {
                        self.lookTouchId = touch.identifier;
                        self.rightStickCenter.x = Math.max(rect.width * 0.5 + 65, Math.min(rect.width - 65, tx));
                        self.rightStickCenter.y = Math.max(65, Math.min(rect.height - 65, ty));
                        self.rightBase.style.left = self.rightStickCenter.x + 'px';
                        self.rightBase.style.top = self.rightStickCenter.y + 'px';
                        self.rightBase.classList.add('active');
                        self.updateLookTouch(tx, ty);
                        self.vibrate(8);
                    }
                }
                e.preventDefault();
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
                    } else if (touch.identifier === self.lookTouchId) {
                        self.updateLookTouch(tx, ty);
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
                        self.leftKnob.style.transform = 'translate(-50%, -50%)';
                        self.leftBase.classList.remove('active');
                    } else if (touch.identifier === self.lookTouchId) {
                        self.lookTouchId = null;
                        self.lookVec.x = 0;
                        self.lookVec.y = 0;
                        self.rightKnob.style.transform = 'translate(-50%, -50%)';
                        self.rightBase.classList.remove('active');
                    }
                }
                e.preventDefault();
            };

            var onTouchCancel = function (e) {
                onTouchEnd(e);
            };

            this.container.addEventListener('touchstart', onTouchStart, { passive: false });
            this.container.addEventListener('touchmove', onTouchMove, { passive: false });
            this.container.addEventListener('touchend', onTouchEnd, { passive: false });
            this.container.addEventListener('touchcancel', onTouchCancel, { passive: false });

            window.addEventListener('resize', function () {
                self.resetPositions();
            });
            window.addEventListener('orientationchange', function () {
                setTimeout(function () { self.resetPositions(); }, 150);
            });
        },

        updateMoveTouch: function (tx, ty) {
            var dx = tx - this.leftStickCenter.x;
            var dy = ty - this.leftStickCenter.y;
            var dist = Math.sqrt(dx * dx + dy * dy);

            // Auto-sprint check: if pulled straight up past 1.15x max radius
            if (dy < -this.maxRadius * 1.15 && Math.abs(dx) < this.maxRadius * 0.75) {
                if (!this.sprintActive) {
                    this.sprintActive = true;
                    this.leftLatch.classList.add('latched');
                    this.leftKnob.classList.add('latched');
                    this.vibrate(15);
                }
            } else if (dy > 0 && this.sprintActive) {
                // Pulling backward cancels auto-sprint latch
                this.sprintActive = false;
                this.leftLatch.classList.remove('latched');
                this.leftKnob.classList.remove('latched');
            }

            var angle = Math.atan2(dy, dx);
            var clampedDist = Math.min(dist, this.maxRadius);
            var kx = Math.cos(angle) * clampedDist;
            var ky = Math.sin(angle) * clampedDist;

            this.leftKnob.style.transform = 'translate(calc(-50% + ' + kx.toFixed(1) + 'px), calc(-50% + ' + ky.toFixed(1) + 'px))';

            var normDist = clampedDist / this.maxRadius;
            if (normDist < this.deadzone) {
                this.moveVec.x = 0;
                this.moveVec.y = 0;
            } else {
                var remapped = (normDist - this.deadzone) / (1 - this.deadzone);
                this.moveVec.x = Math.cos(angle) * remapped;
                // Invert dy: screen Y down is negative in 3D Quake forwardmove
                this.moveVec.y = -Math.sin(angle) * remapped;
            }
        },

        updateLookTouch: function (tx, ty) {
            var dx = tx - this.rightStickCenter.x;
            var dy = ty - this.rightStickCenter.y;
            var dist = Math.sqrt(dx * dx + dy * dy);

            var angle = Math.atan2(dy, dx);
            var clampedDist = Math.min(dist, this.maxRadius);
            var kx = Math.cos(angle) * clampedDist;
            var ky = Math.sin(angle) * clampedDist;

            this.rightKnob.style.transform = 'translate(calc(-50% + ' + kx.toFixed(1) + 'px), calc(-50% + ' + ky.toFixed(1) + 'px))';

            var normDist = clampedDist / this.maxRadius;
            if (normDist < this.deadzone) {
                this.lookVec.x = 0;
                this.lookVec.y = 0;
            } else {
                var remapped = (normDist - this.deadzone) / (1 - this.deadzone);
                this.lookVec.x = Math.cos(angle) * remapped;
                this.lookVec.y = Math.sin(angle) * remapped;
            }
        },

        // Engine Hook: Called by CL.BaseMove in CL.js
        getMoveVector: function () {
            return this.moveVec;
        },

        // Engine Hook: Called by IN.Move in IN.js
        getLookDelta: function () {
            if (this.lookVec.x === 0 && this.lookVec.y === 0) {
                return null;
            }
            // Proportional continuous turning rate
            // X is horizontal turning (yaw): negative turns left, positive turns right
            // Invert sign to match IN.mouse_x convention (mouse_x positive turns right)
            var yawDelta = this.lookVec.x * this.sensitivityX * 9.0;
            // Y is pitch: look up/down
            var pitchDelta = (this.invertY ? -1 : 1) * this.lookVec.y * this.sensitivityY * 7.5;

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
            if (this.leftLatch) {
                if (this.sprintActive) {
                    this.leftLatch.classList.add('latched');
                    this.leftKnob.classList.add('latched');
                } else {
                    this.leftLatch.classList.remove('latched');
                    this.leftKnob.classList.remove('latched');
                }
            }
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
