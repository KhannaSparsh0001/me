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
        ArrowUp:    { key: 'ArrowUp',    code: 'ArrowUp',     keyCode: 38 },
        ArrowDown:  { key: 'ArrowDown',  code: 'ArrowDown',   keyCode: 40 },
        ArrowLeft:  { key: 'ArrowLeft',  code: 'ArrowLeft',   keyCode: 37 },
        ArrowRight: { key: 'ArrowRight', code: 'ArrowRight',  keyCode: 39 },
        Escape:     { key: 'Escape',     code: 'Escape',      keyCode: 27 },
        Enter:      { key: 'Enter',      code: 'Enter',       keyCode: 13 },
        KeyY:       { key: 'y',          code: 'KeyY',        keyCode: 89 },
        Control:    { key: 'Control',    code: 'ControlLeft', keyCode: 17 },
        Space:      { key: ' ',          code: 'Space',       keyCode: 32 },
        Alt:        { key: 'Alt',        code: 'AltLeft',     keyCode: 18 },
        Shift:      { key: 'Shift',      code: 'ShiftLeft',   keyCode: 16 }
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

    function dispatchKey(canvas, keyName, type) {
        var spec = KEY_MAP[keyName];
        if (!spec) {
            // Numeric weapon keys ('1'..'7')
            var ch = String(keyName);
            var codeNum = ch.charCodeAt(0);
            spec = { key: ch, code: 'Digit' + ch, keyCode: codeNum };
        }

        if (type === 'keydown') {
            try {
                global.focus();
                if (canvas) canvas.focus();
            } catch (e) { }
        }

        var evt = new KeyboardEvent(type, {
            key: spec.key,
            code: spec.code,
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

    function injectStyles() {
        if (document.getElementById('retro-touch-pad-styles')) return;
        var style = document.createElement('style');
        style.id = 'retro-touch-pad-styles';
        style.textContent = [
            '.rtp-overlay { position: fixed; inset: 0; pointer-events: none; z-index: 900; display: flex; justify-content: space-between; align-items: flex-end; padding: max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-right)) max(12px, env(safe-area-inset-bottom)) max(12px, env(safe-area-inset-left)); user-select: none; -webkit-user-select: none; touch-action: none; }',
            '.rtp-pad { pointer-events: auto; position: relative; width: 122px; height: 122px; border-radius: 50%; background: radial-gradient(circle, rgba(15, 23, 42, 0.38) 0%, rgba(15, 23, 42, 0.65) 100%); border: 1.5px solid rgba(255, 255, 255, 0.35); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); box-shadow: 0 6px 18px rgba(0,0,0,0.4); touch-action: none; flex-shrink: 0; }',
            '.rtp-pad-cross { position: absolute; inset: 10px; pointer-events: none; opacity: 0.45; }',
            '.rtp-pad-arrow { position: absolute; color: #fff; font-size: 11px; font-weight: 700; }',
            '.rtp-pad-arrow.up { top: 2px; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.down { bottom: 2px; left: 50%; transform: translateX(-50%); }',
            '.rtp-pad-arrow.left { left: 4px; top: 50%; transform: translateY(-50%); }',
            '.rtp-pad-arrow.right { right: 4px; top: 50%; transform: translateY(-50%); }',
            '.rtp-puck { position: absolute; top: 50%; left: 50%; width: 46px; height: 46px; border-radius: 50%; transform: translate(-50%, -50%); background: radial-gradient(circle at 35% 35%, rgba(255,255,255,0.45), rgba(148,163,184,0.28)); border: 1.5px solid rgba(255,255,255,0.7); box-shadow: 0 4px 10px rgba(0,0,0,0.45); pointer-events: none; transition: transform 0.08s ease-out; }',
            '.rtp-pad.active .rtp-puck { transition: none; border-color: #38bdf8; box-shadow: 0 0 14px rgba(56, 189, 248, 0.65); }',
            '.rtp-actions { pointer-events: auto; display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }',
            '.rtp-row { display: flex; gap: 6px; align-items: center; }',
            '.rtp-btn { pointer-events: auto; border: 1px solid rgba(255,255,255,0.38); background: rgba(15, 23, 42, 0.58); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); color: #f8fafc; font-family: "MS Sans Serif", Tahoma, sans-serif; font-weight: 700; border-radius: 10px; padding: 0 10px; height: 36px; min-width: 54px; font-size: 11px; display: inline-flex; align-items: center; justify-content: center; touch-action: none; box-shadow: 0 3px 8px rgba(0,0,0,0.35); transition: transform 0.08s, background 0.1s; }',
            '.rtp-btn.sm { height: 28px; min-width: 42px; padding: 0 8px; font-size: 10px; border-radius: 8px; }',
            '.rtp-btn.fire { background: rgba(220, 38, 38, 0.55); border-color: rgba(248, 113, 113, 0.8); min-width: 72px; height: 44px; font-size: 12px; }',
            '.rtp-btn.use { background: rgba(2, 132, 199, 0.45); border-color: rgba(56, 189, 248, 0.75); min-width: 64px; height: 44px; }',
            '.rtp-btn.active { transform: scale(0.93); background: rgba(255,255,255,0.38); border-color: #fbbf24; }',
            '.rtp-btn.toggled { background: rgba(245, 158, 11, 0.55); border-color: #fbbf24; color: #fff; }',
            '@media (max-width: 480px) { .rtp-pad { width: 104px; height: 104px; } .rtp-puck { width: 40px; height: 40px; } .rtp-btn { min-width: 46px; padding: 0 7px; height: 32px; font-size: 10px; } .rtp-btn.sm { min-width: 36px; height: 26px; font-size: 9px; } .rtp-btn.fire { min-width: 62px; height: 40px; } .rtp-btn.use { min-width: 56px; height: 40px; } }'
        ].join('\n');
        document.head.appendChild(style);
    }

    function init(options) {
        if (!isMobileDevice()) return;
        if (document.getElementById('rtp-overlay')) return;

        options = options || {};
        var canvas = document.getElementById(options.canvasId) || document.querySelector('canvas');
        var maxWeapons = options.maxWeapons || 7;
        var currentWeapon = 1;
        var runToggled = false;

        injectStyles();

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
            '    <button class="rtp-btn sm" data-key="Alt">ALT</button>',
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
                    dispatchKey(canvas, k, nextDirs[k] ? 'keydown' : 'keyup');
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

        // Standard hold buttons
        overlay.querySelectorAll('.rtp-btn[data-key]').forEach(function (btn) {
            var key = btn.getAttribute('data-key');
            var down = function (e) { e.preventDefault(); btn.classList.add('active'); dispatchKey(canvas, key, 'keydown'); };
            var up = function (e) { e.preventDefault(); btn.classList.remove('active'); dispatchKey(canvas, key, 'keyup'); };
            btn.addEventListener('touchstart', down, { passive: false });
            btn.addEventListener('touchend', up, { passive: false });
            btn.addEventListener('touchcancel', up, { passive: false });
        });

        // Toggleable RUN (Shift)
        var runBtn = document.getElementById('rtp-run');
        if (runBtn) {
            runBtn.addEventListener('touchstart', function (e) {
                e.preventDefault();
                runToggled = !runToggled;
                runBtn.classList.toggle('toggled', runToggled);
                dispatchKey(canvas, 'Shift', runToggled ? 'keydown' : 'keyup');
            }, { passive: false });
        }

        // Weapon Cycle (1..maxWeapons)
        var wpnBtn = document.getElementById('rtp-wpn');
        if (wpnBtn) {
            wpnBtn.addEventListener('touchstart', function (e) {
                e.preventDefault();
                currentWeapon = (currentWeapon % maxWeapons) + 1;
                var digit = String(currentWeapon);
                dispatchKey(canvas, digit, 'keydown');
                setTimeout(function () { dispatchKey(canvas, digit, 'keyup'); }, 60);
            }, { passive: false });
        }
    }

    global.RetroTouchPad = { init: init };
})(typeof window !== 'undefined' ? window : globalThis);
