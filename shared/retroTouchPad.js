/**
 * Shared Retro Touch Controller (DOOM & Wolfenstein 3D / JS-DOS)
 *
 * Self-contained mobile touch overlay injected directly inside the game frame so
 * controls work uniformly across Win95 (index.html), Arcade, and Terminal, while
 * keeping the DOSBox <canvas> focused and dispatching valid SDL KeyboardEvents.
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
            '.rtp-look-zone { position: fixed; top: 0; right: 0; bottom: 0; left: 42%; z-index: 899; touch-action: none; background: transparent; }',
            '.rtp-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 901; display: flex; justify-content: space-between; align-items: flex-end; padding: max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); user-select: none; -webkit-user-select: none; touch-action: none; }',
            '.rtp-pad { pointer-events: auto; position: relative; width: 124px; height: 124px; border-radius: 50%; background: radial-gradient(circle, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.68) 100%); border: 1.5px solid rgba(255, 255, 255, 0.35); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); box-shadow: 0 6px 18px rgba(0,0,0,0.4); touch-action: none; flex-shrink: 0; }',
            '.rtp-pad-cross { position: absolute; inset: 10px; pointer-events: none; opacity: 0.45; }',
            '.rtp-pad-arrow { position: absolute; color: #fff; font-size: 11px; font-weight: 700; }',
            '.rtp-pad-arrow.up { top: 2px; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.down { bottom: 2px; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.left { left: 4px; top: 50%; transform: translateY(-50%); }',
            '.rtp-pad-arrow.right { right: 4px; top: 50%; transform: translateY(-50%); }',
            '.rtp-puck { position: absolute; top: 50%; left: 50%; width: 46px; height: 46px; border-radius: 50%; transform: translate(-50%, -50%); background: radial-gradient(circle at 35% 35%, rgba(255,255,255,0.45), rgba(148,163,184,0.28)); border: 1.5px solid rgba(255,255,255,0.75); box-shadow: 0 4px 10px rgba(0,0,0,0.45); pointer-events: none; transition: transform 0.08s ease-out; }',
            '.rtp-pad.active .rtp-puck { transition: none; border-color: #38bdf8; box-shadow: 0 0 14px rgba(56, 189, 248, 0.65); }',
            '.rtp-actions { pointer-events: none; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }',
            '.rtp-row { display: flex; gap: 6px; align-items: center; pointer-events: none; }',
            '.rtp-btn { pointer-events: auto; border: 1px solid rgba(255,255,255,0.38); background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); color: #f8fafc; font-family: "MS Sans Serif", Tahoma, sans-serif; font-weight: 700; border-radius: 10px; padding: 0 10px; height: 36px; min-width: 52px; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; touch-action: none; box-shadow: 0 3px 8px rgba(0,0,0,0.35); transition: transform 0.06s, background 0.1s; }',
            '.rtp-btn.sm { height: 28px; min-width: 40px; padding: 0 8px; font-size: 10px; border-radius: 8px; }',
            '.rtp-btn.fire { background: rgba(220, 38, 38, 0.62); border-color: rgba(248, 113, 113, 0.85); min-width: 78px; height: 48px; font-size: 12px; }',
            '.rtp-btn.use { background: rgba(2, 132, 199, 0.5); border-color: rgba(56, 189, 248, 0.8); min-width: 66px; height: 48px; }',
            '.rtp-btn.active { transform: scale(0.92); background: rgba(255,255,255,0.38); border-color: #fbbf24; }',
            '.rtp-btn.toggled { background: rgba(245, 158, 11, 0.6); border-color: #fbbf24; color: #fff; }',
            '@media (max-width: 480px) { .rtp-pad { width: 108px; height: 108px; } .rtp-puck { width: 40px; height: 40px; } .rtp-btn { min-width: 44px; padding: 0 7px; height: 32px; font-size: 10px; } .rtp-btn.sm { min-width: 36px; height: 26px; font-size: 9px; } .rtp-btn.fire { min-width: 68px; height: 44px; } .rtp-btn.use { min-width: 58px; height: 44px; } }'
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

        // Right-half swipe-to-turn look zone (sits behind buttons)
        var lookZone = document.createElement('div');
        lookZone.className = 'rtp-look-zone';
        lookZone.id = 'rtp-look-zone';
        document.body.appendChild(lookZone);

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
            '    <button class="rtp-btn sm" data-key="Escape">ESC</button>',
            '    <button class="rtp-btn sm" data-key="Enter">ENTER</button>',
            '    <button class="rtp-btn sm" data-key="KeyY">Y</button>',
            '  </div>',
            '  <div class="rtp-row">',
            '    <button class="rtp-btn sm" id="rtp-run">RUN</button>',
            '    <button class="rtp-btn sm" id="rtp-wpn">WPN</button>',
            '    <button class="rtp-btn sm" id="rtp-strafe-l">◀ S</button>',
            '    <button class="rtp-btn sm" id="rtp-strafe-r">S ▶</button>',
            '  </div>',
            '  <div class="rtp-row">',
            '    <button class="rtp-btn use" data-key="Space">USE</button>',
            '    <button class="rtp-btn fire" data-key="Control">FIRE</button>',
            '  </div>',
            '</div>'
        ].join('');

        document.body.appendChild(overlay);

        // 8-Way Touch-Slide Virtual D-Pad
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

        // Right-half Swipe-to-Turn (Aiming)
        var lookTouchId = null;
        var lookLastX = 0;
        var lookTurnDir = null;
        var lookStopTimer = null;

        function stopLookTurn() {
            if (lookStopTimer) { clearTimeout(lookStopTimer); lookStopTimer = null; }
            if (lookTurnDir) {
                dispatchKey(lookTurnDir, 'keyup');
                lookTurnDir = null;
            }
        }

        lookZone.addEventListener('touchstart', function (e) {
            if (lookTouchId === null && e.changedTouches.length > 0) {
                var t = e.changedTouches[0];
                lookTouchId = t.identifier;
                lookLastX = t.clientX;
            }
        }, { passive: true });

        lookZone.addEventListener('touchmove', function (e) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                var t = e.changedTouches[i];
                if (t.identifier === lookTouchId) {
                    var dx = t.clientX - lookLastX;
                    lookLastX = t.clientX;
                    if (Math.abs(dx) > 2.5) {
                        var dir = dx < 0 ? 'ArrowLeft' : 'ArrowRight';
                        if (lookTurnDir !== dir) {
                            stopLookTurn();
                            lookTurnDir = dir;
                            dispatchKey(dir, 'keydown');
                        }
                        if (lookStopTimer) clearTimeout(lookStopTimer);
                        lookStopTimer = setTimeout(stopLookTurn, 90);
                    }
                }
            }
        }, { passive: true });

        function endLook(e) {
            for (var i = 0; i < e.changedTouches.length; i++) {
                if (e.changedTouches[i].identifier === lookTouchId) {
                    lookTouchId = null;
                    stopLookTurn();
                }
            }
        }
        lookZone.addEventListener('touchend', endLook, { passive: true });
        lookZone.addEventListener('touchcancel', endLook, { passive: true });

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
            lookTouchId = null;
            stopLookTurn();
            pad.classList.remove('active');
            puck.style.transform = 'translate(-50%, -50%)';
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
