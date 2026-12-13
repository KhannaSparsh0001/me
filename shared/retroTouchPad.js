/**
 * Shared Retro Touch Controller (DOOM & Wolfenstein 3D / JS-DOS)
 * COD Mobile Ultra-Minimal Translucent Style
 *
 * Self-contained mobile touch overlay with:
 * - Ghost-like dual joysticks (left=move, right=aim)
 * - 90% transparent buttons with thin white outlines
 * - Smooth analog aiming with anchored right joystick
 */
(function (global) {
    'use strict';

    var KEY_MAP = {
        ArrowUp:    { key: 'ArrowUp',    code: 'ArrowUp',     keyCode: 38, location: 0 },
        ArrowDown:  { key: 'ArrowDown',  code: 'ArrowDown',   keyCode: 40, location: 0 },
        ArrowLeft:  { key: 'ArrowLeft',  code: 'ArrowLeft',   keyCode: 37, location: 0 },
        ArrowRight: { key: 'ArrowRight', code: 'ArrowRight',  keyCode: 39, location: 0 },
        Escape:     { key: 'Escape',     code: 'Escape',      keyCode: 27, location: 0 },
        Enter:      { key: 'Enter',      code: 'Enter',       keyCode: 13, location: 0 },
        KeyY:       { key: 'y',          code: 'KeyY',        keyCode: 89, location: 0 },
        Control:    { key: 'Control',    code: 'ControlLeft', keyCode: 17, location: 1 },
        Space:      { key: ' ',          code: 'Space',       keyCode: 32, location: 0 },
        Alt:        { key: 'Alt',        code: 'AltLeft',     keyCode: 18, location: 1 },
        Shift:      { key: 'Shift',      code: 'ShiftLeft',   keyCode: 16, location: 1 }
    };

    function isMobileDevice() {
        try {
            if (global.parent && global.parent.AppRegistry && typeof global.parent.AppRegistry.isMobile === 'function') {
                return global.parent.AppRegistry.isMobile();
            }
        } catch (e) { }
        var ua = (global.navigator && global.navigator.userAgent) || '';
        if (/Mobi|Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua)) return true;
        var hasCoarse = typeof global.matchMedia === 'function' && global.matchMedia('(pointer: coarse)').matches;
        var hasFine = typeof global.matchMedia === 'function' && global.matchMedia('(any-pointer: fine)').matches;
        return hasCoarse && !hasFine;
    }

    function haptic(ms) {
        try {
            if (global.navigator && typeof global.navigator.vibrate === 'function') {
                global.navigator.vibrate(ms || 10);
            }
        } catch (e) { }
    }

    function injectStyles() {
        if (document.getElementById('retro-touch-pad-styles')) return;
        var style = document.createElement('style');
        style.id = 'retro-touch-pad-styles';
        style.textContent = [
            /* COD Mobile Ultra-Minimal Translucent Style */
            '.rtp-look-zone { position: fixed; top: 0; right: 0; bottom: 0; left: 48%; z-index: 899; touch-action: none; background: transparent; }',
            '.rtp-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 901; display: flex; justify-content: space-between; align-items: flex-end; padding: max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); user-select: none; -webkit-user-select: none; touch-action: none; }',
            
            /* Movement Joystick - Ghost-like, ultra-minimal */
            '.rtp-pad { pointer-events: auto; position: relative; width: 130px; height: 130px; border-radius: 50%; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.22); box-shadow: none; touch-action: none; flex-shrink: 0; opacity: 0; transition: opacity 0.2s ease; }',
            '.rtp-pad.active { opacity: 0.85; }',
            
            /* Directional arrows - subtle */
            '.rtp-pad-cross { position: absolute; inset: 12px; pointer-events: none; opacity: 0.3; }',
            '.rtp-pad-arrow { position: absolute; color: rgba(255,255,255,0.6); font-size: 10px; font-weight: 400; }',
            '.rtp-pad-arrow.up { top: 0; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.down { bottom: 0; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.left { left: 2px; top: 50%; transform: translateY(-50%); }',
            '.rtp-pad-arrow.right { right: 2px; top: 50%; transform: translateY(-50%); }',
            
            /* Joystick knob - minimal white dot */
            '.rtp-puck { position: absolute; top: 50%; left: 50%; width: 42px; height: 42px; border-radius: 50%; transform: translate(-50%, -50%); background: rgba(255,255,255,0.15); border: 1.5px solid rgba(255,255,255,0.45); box-shadow: none; pointer-events: none; transition: transform 0.06s ease-out; }',
            '.rtp-pad.active .rtp-puck { border-color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.22); transition: none; }',
            
            /* Right joystick for aiming - appears on touch */
            '.rtp-aim-stick { position: fixed; width: 130px; height: 130px; border-radius: 50%; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.22); pointer-events: none; z-index: 900; opacity: 0; transition: opacity 0.15s ease; transform: translate(-50%, -50%); }',
            '.rtp-aim-stick.active { opacity: 0.8; }',
            '.rtp-aim-puck { position: absolute; top: 50%; left: 50%; width: 42px; height: 42px; border-radius: 50%; transform: translate(-50%, -50%); background: rgba(255,255,255,0.15); border: 1.5px solid rgba(255,255,255,0.45); pointer-events: none; transition: transform 0.06s ease-out; }',
            '.rtp-aim-stick.active .rtp-aim-puck { border-color: rgba(255,255,255,0.75); background: rgba(255,255,255,0.22); }',
            
            /* Action buttons - minimal icons only */
            '.rtp-actions { pointer-events: none; display: flex; flex-direction: column; align-items: flex-end; gap: 8px; }',
            '.rtp-row { display: flex; gap: 8px; align-items: center; pointer-events: none; }',
            
            /* Button base style - ultra-transparent COD style */
            '.rtp-btn { pointer-events: auto; border: 1px solid rgba(255,255,255,0.28); background: rgba(255, 255, 255, 0.08); color: rgba(255,255,255,0.85); font-family: "MS Sans Serif", Tahoma, sans-serif; font-weight: 600; border-radius: 50%; padding: 0; width: 48px; height: 48px; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; touch-action: none; box-shadow: none; transition: transform 0.08s ease, background 0.1s, border-color 0.1s; }',
            '.rtp-btn.sm { width: 38px; height: 38px; font-size: 13px; }',
            '.rtp-btn.fire { width: 76px; height: 76px; font-size: 24px; border-width: 1.5px; }',
            '.rtp-btn.use { width: 58px; height: 58px; font-size: 18px; }',
            '.rtp-btn.active { transform: scale(0.88); background: rgba(255,255,255,0.25); border-color: rgba(255,255,255,0.65); }',
            '.rtp-btn.toggled { background: rgba(255,255,255,0.18); border-color: rgba(255,255,255,0.5); }',
            
            /* Pill buttons for utility */
            '.rtp-btn.pill { border-radius: 20px; width: auto; height: 34px; padding: 0 12px; font-size: 10px; letter-spacing: 0.5px; }',
            
            '@media (max-width: 480px) { .rtp-pad, .rtp-aim-stick { width: 115px; height: 115px; } .rtp-puck, .rtp-aim-puck { width: 38px; height: 38px; } .rtp-btn { width: 44px; height: 44px; font-size: 14px; } .rtp-btn.sm { width: 34px; height: 34px; font-size: 11px; } .rtp-btn.fire { width: 68px; height: 68px; font-size: 20px; } .rtp-btn.use { width: 52px; height: 52px; font-size: 16px; } .rtp-btn.pill { height: 30px; padding: 0 10px; font-size: 9px; } }'
        ].join('\n');
        document.head.appendChild(style);
    }

    function init(options) {
        if (!isMobileDevice()) return;
        if (document.getElementById('rtp-overlay')) return;

        options = options || {};
        var maxWeapons = options.maxWeapons || 7;
        var currentWeapon = 1;
        var runToggled = false;
        var heldKeys = {};

        function getCanvas() {
            var c = (options.canvasId && document.getElementById(options.canvasId)) || document.querySelector('canvas');
            if (c && c.tabIndex < 0) {
                try { c.tabIndex = -1; } catch (e) { }
            }
            return c;
        }

        function dispatchKey(keyName, type) {
            var spec = KEY_MAP[keyName];
            if (!spec) {
                var ch = String(keyName);
                var codeNum = ch.charCodeAt(0);
                spec = { key: ch, code: 'Digit' + ch, keyCode: codeNum, location: 0 };
            }

            if (type === 'keydown') {
                heldKeys[keyName] = true;
            } else {
                delete heldKeys[keyName];
            }

            var canvas = getCanvas();
            if (type === 'keydown') {
                try {
                    global.focus();
                    if (canvas) canvas.focus({ preventScroll: true });
                } catch (e) { }
            }

            var evt = new KeyboardEvent(type, {
                key: spec.key,
                code: spec.code,
                location: spec.location || 0,
                keyCode: spec.keyCode,
                which: spec.keyCode,
                bubbles: true,
                cancelable: true
            });
            Object.defineProperty(evt, 'keyCode', { get: function () { return spec.keyCode; } });
            Object.defineProperty(evt, 'which', { get: function () { return spec.keyCode; } });

            if (canvas) canvas.dispatchEvent(evt);
            document.dispatchEvent(evt);
            global.dispatchEvent(evt);
        }

        injectStyles();

        // Right-half look zone for COD-style aim joystick
        var lookZone = document.createElement('div');
        lookZone.className = 'rtp-look-zone';
        lookZone.id = 'rtp-look-zone';
        document.body.appendChild(lookZone);

        // COD-style aim joystick (spawns on touch, invisible by default)
        var aimStick = document.createElement('div');
        aimStick.className = 'rtp-aim-stick';
        aimStick.id = 'rtp-aim-stick';
        aimStick.innerHTML = '<div class="rtp-aim-puck" id="rtp-aim-puck"></div>';
        document.body.appendChild(aimStick);

        var overlay = document.createElement('div');
        overlay.className = 'rtp-overlay';
        overlay.id = 'rtp-overlay';
        overlay.innerHTML = [
            '<div class="rtp-pad" id="rtp-dpad">',
            '  <div class="rtp-pad-cross">',
            '    <span class="rtp-pad-arrow up">▲</span>',
            '    <span class="rtp-pad-arrow down">▼</span>',
            '    <span class="rtp-pad-arrow left">◀</span>',
            '    <span class="rtp-pad-arrow right">▶</span>',
            '  </div>',
            '  <div class="rtp-puck" id="rtp-puck"></div>',
            '</div>',
            '<div class="rtp-actions">',
            '  <div class="rtp-row">',
            '    <button class="rtp-btn sm pill" data-key="Escape">ESC</button>',
            '    <button class="rtp-btn sm pill" id="rtp-run">RUN</button>',
            '    <button class="rtp-btn sm pill" id="rtp-wpn">WPN</button>',
            '  </div>',
            '  <div class="rtp-row">',
            '    <button class="rtp-btn sm" id="rtp-strafe-l">◀</button>',
            '    <button class="rtp-btn sm" id="rtp-strafe-r">▶</button>',
            '    <button class="rtp-btn use" data-key="Space">✋</button>',
            '    <button class="rtp-btn fire" data-key="Control">⌖</button>',
            '  </div>',
            '</div>'
        ].join('');

        document.body.appendChild(overlay);

        // 8-Way Touch-Slide Virtual D-Pad (Left Side - Movement)
        var pad = document.getElementById('rtp-dpad');
        var puck = document.getElementById('rtp-puck');
        var padTouchId = null;
        var activeDirs = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };

        function setDirState(nextDirs) {
            ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].forEach(function (k) {
                if (nextDirs[k] !== activeDirs[k]) {
                    activeDirs[k] = nextDirs[k];
                    dispatchKey(k, nextDirs[k] ? 'keydown' : 'keyup');
                }
            });
        }

        function updatePadFromTouch(clientX, clientY) {
            var rect = pad.getBoundingClientRect();
            var cx = rect.left + rect.width / 2;
            var cy = rect.top + rect.height / 2;
            var maxR = rect.width * 0.36;
            var dx = clientX - cx;
            var dy = clientY - cy;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var clamped = Math.min(dist, maxR);
            var angle = Math.atan2(dy, dx);
            var px = Math.cos(angle) * clamped;
            var py = Math.sin(angle) * clamped;

            puck.style.transform = 'translate(calc(-50% + ' + px.toFixed(1) + 'px), calc(-50% + ' + py.toFixed(1) + 'px))';

            var dead = rect.width * 0.14;
            setDirState({
                ArrowUp:    dy < -dead,
                ArrowDown:  dy > dead,
                ArrowLeft:  dx < -dead,
                ArrowRight: dx > dead
            });
        }

        pad.addEventListener('touchstart', function (e) {
            e.preventDefault();
            if (padTouchId === null && e.changedTouches.length > 0) {
                var t = e.changedTouches[0];
                padTouchId = t.identifier;
                pad.classList.add('active');
                haptic(8);
                updatePadFromTouch(t.clientX, t.clientY);
            }
        }, { passive: false });

        pad.addEventListener('touchmove', function (e) {
            e.preventDefault();
            for (var i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === padTouchId) {
                    updatePadFromTouch(e.changedTouches[i].clientX, e.changedTouches[i].clientY);
                }
            }
        }, { passive: false });

        function resetPad(e) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === padTouchId) {
                    padTouchId = null;
                    pad.classList.remove('active');
                    puck.style.transform = 'translate(-50%, -50%)';
                    setDirState({ ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false });
                }
            }
        }
        pad.addEventListener('touchend', resetPad, { passive: false });
        pad.addEventListener('touchcancel', resetPad, { passive: false });

        // ========================================================================
        // COD-STYLE RIGHT JOYSTICK - Anchored Aim Control (Smooth Analog Turning)
        // ========================================================================
        var aimPuck = document.getElementById('rtp-aim-puck');
        var aimTouchId = null;
        var aimCenter = { x: 0, y: 0 };
        var aimMaxRadius = 55;
        var aimSensitivity = 4.5;
        var aimTurnInterval = null;
        var aimCurrentSpeed = 0;

        function startAimTurn(speed) {
            if (aimTurnInterval) return;
            if (Math.abs(speed) < 0.08) return;
            
            var dir = speed < 0 ? 'ArrowLeft' : 'ArrowRight';
            var repeatDelay = Math.max(18, 80 * (1 - Math.abs(speed)));
            
            dispatchKey(dir, 'keydown');
            aimTurnInterval = setInterval(function() {
                dispatchKey(dir, 'keyup');
                setTimeout(function() {
                    dispatchKey(dir, 'keydown');
                }, 5);
            }, repeatDelay);
        }

        function stopAimTurn() {
            if (aimTurnInterval) {
                clearInterval(aimTurnInterval);
                aimTurnInterval = null;
            }
            dispatchKey('ArrowLeft', 'keyup');
            dispatchKey('ArrowRight', 'keyup');
            aimCurrentSpeed = 0;
        }

        function updateAimFromTouch(clientX, clientY) {
            var dx = clientX - aimCenter.x;
            var dy = clientY - aimCenter.y;
            var dist = Math.sqrt(dx * dx + dy * dy);
            var clamped = Math.min(dist, aimMaxRadius);
            var angle = Math.atan2(dy, dx);
            var px = Math.cos(angle) * clamped;
            var py = Math.sin(angle) * clamped;

            aimPuck.style.transform = 'translate(calc(-50% + ' + px.toFixed(1) + 'px), calc(-50% + ' + py.toFixed(1) + 'px))';

            // Calculate turn speed from X-axis displacement
            var speed = (px / aimMaxRadius) * aimSensitivity;
            var newSpeed = Math.max(-1, Math.min(1, speed));
            
            if (Math.abs(newSpeed) > 0.08) {
                if (Math.abs(newSpeed - aimCurrentSpeed) > 0.15) {
                    stopAimTurn();
                    aimCurrentSpeed = newSpeed;
                    startAimTurn(newSpeed);
                }
            } else {
                stopAimTurn();
            }
        }

        lookZone.addEventListener('touchstart', function (e) {
            if (aimTouchId === null && e.changedTouches.length > 0) {
                var t = e.changedTouches[0];
                aimTouchId = t.identifier;
                aimCenter.x = t.clientX;
                aimCenter.y = t.clientY;
                aimStick.style.left = t.clientX + 'px';
                aimStick.style.top = t.clientY + 'px';
                aimStick.classList.add('active');
                haptic(6);
            }
        }, { passive: true });

        lookZone.addEventListener('touchmove', function (e) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                var t = e.changedTouches[i];
                if (t.identifier === aimTouchId) {
                    updateAimFromTouch(t.clientX, t.clientY);
                }
            }
        }, { passive: true });

        function endAim(e) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === aimTouchId) {
                    aimTouchId = null;
                    aimStick.classList.remove('active');
                    aimPuck.style.transform = 'translate(-50%, -50%)';
                    stopAimTurn();
                }
            }
        }
        lookZone.addEventListener('touchend', endAim, { passive: true });
        lookZone.addEventListener('touchcancel', endAim, { passive: true });

        // Standard hold buttons
        overlay.querySelectorAll('.rtp-btn[data-key]').forEach(function (btn) {
            var key = btn.getAttribute('data-key');
            var down = function (e) { e.preventDefault(); haptic(10); btn.classList.add('active'); dispatchKey(key, 'keydown'); };
            var up = function (e) { e.preventDefault(); btn.classList.remove('active'); dispatchKey(key, 'keyup'); };
            btn.addEventListener('touchstart', down, { passive: false });
            btn.addEventListener('touchend', up, { passive: false });
            btn.addEventListener('touchcancel', up, { passive: false });
        });

        // One-tap Strafe Left / Right (Alt + ArrowLeft / ArrowRight)
        function bindStrafe(btnId, arrowKey) {
            var btn = document.getElementById(btnId);
            if (!btn) return;
            var down = function (e) {
                e.preventDefault();
                haptic(10);
                btn.classList.add('active');
                dispatchKey('Alt', 'keydown');
                dispatchKey(arrowKey, 'keydown');
            };
            var up = function (e) {
                e.preventDefault();
                btn.classList.remove('active');
                dispatchKey(arrowKey, 'keyup');
                dispatchKey('Alt', 'keyup');
            };
            btn.addEventListener('touchstart', down, { passive: false });
            btn.addEventListener('touchend', up, { passive: false });
            btn.addEventListener('touchcancel', up, { passive: false });
        }
        bindStrafe('rtp-strafe-l', 'ArrowLeft');
        bindStrafe('rtp-strafe-r', 'ArrowRight');

        // Toggleable RUN (Shift)
        var runBtn = document.getElementById('rtp-run');
        if (runBtn) {
            runBtn.addEventListener('touchstart', function (e) {
                e.preventDefault();
                haptic(12);
                runToggled = !runToggled;
                runBtn.classList.toggle('toggled', runToggled);
                dispatchKey('Shift', runToggled ? 'keydown' : 'keyup');
            }, { passive: false });
        }

        // Weapon Cycle (1..maxWeapons) with visual active feedback
        var wpnBtn = document.getElementById('rtp-wpn');
        if (wpnBtn) {
            wpnBtn.addEventListener('touchstart', function (e) {
                e.preventDefault();
                haptic(12);
                wpnBtn.classList.add('active');
                currentWeapon = (currentWeapon % maxWeapons) + 1;
                var digit = String(currentWeapon);
                dispatchKey(digit, 'keydown');
                setTimeout(function () { dispatchKey(digit, 'keyup'); }, 60);
            }, { passive: false });
            var wpnUp = function (e) { e.preventDefault(); wpnBtn.classList.remove('active'); };
            wpnBtn.addEventListener('touchend', wpnUp, { passive: false });
            wpnBtn.addEventListener('touchcancel', wpnUp, { passive: false });
        }

        // Stuck-key safety: release all held keys on blur or tab switch
        function releaseAllKeys() {
            padTouchId = null;
            aimTouchId = null;
            stopAimTurn();
            pad.classList.remove('active');
            aimStick.classList.remove('active');
            puck.style.transform = 'translate(-50%, -50%)';
            aimPuck.style.transform = 'translate(-50%, -50%)';
            activeDirs = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
            if (runToggled && runBtn) {
                runToggled = false;
                runBtn.classList.remove('toggled');
            }
            overlay.querySelectorAll('.rtp-btn.active').forEach(function (b) {
                b.classList.remove('active');
            });
            Object.keys(heldKeys).forEach(function (k) {
                dispatchKey(k, 'keyup');
            });
        }

        global.addEventListener('blur', releaseAllKeys);
        global.addEventListener('pagehide', releaseAllKeys);
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) releaseAllKeys();
        });
    }

    global.RetroTouchPad = { init: init };
})(typeof window !== 'undefined' ? window : globalThis);
