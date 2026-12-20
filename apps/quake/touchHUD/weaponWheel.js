/**
 * LibreQuake — Cyberpunk Touchscreen HUD (8-Slot Radial Weapon Wheel)
 * Phase 2 Subsystem
 * 
 * Slots:
 * 1: Axe
 * 2: Shotgun
 * 3: Super Shotgun
 * 4: Nailgun
 * 5: Super Nailgun
 * 6: Grenade Launcher
 * 7: Rocket Launcher
 * 8: Thunderbolt (Lightning Gun)
 */

(function (window) {
    'use strict';

    var SPRITE_BASE = '../../quake-weapon/no-bg/';
    var WEAPONS = [
        { id: 1, name: 'Axe', short: 'AXE', impulse: 1, bit: 4096, icon: '🪓', img: SPRITE_BASE + 'axe-onlu-bg.png' },
        { id: 2, name: 'Shotgun', short: 'SG', impulse: 2, bit: 1, icon: '🔫', img: SPRITE_BASE + 'double-barrel-shotgun-bg.png' },
        { id: 3, name: 'Super Shotgun', short: 'SSG', impulse: 3, bit: 2, icon: '💥', img: SPRITE_BASE + 'double-barrel-shotgun-bg.png' },
        { id: 4, name: 'Nailgun', short: 'NG', impulse: 4, bit: 4, icon: '⚙️', img: SPRITE_BASE + 'nailgun-bg.png' },
        { id: 5, name: 'Super Nailgun', short: 'SNG', impulse: 5, bit: 8, icon: '⚡', img: SPRITE_BASE + 'supernailgun-bg.png' },
        { id: 6, name: 'Grenade Launcher', short: 'GL', impulse: 6, bit: 16, icon: '💣', img: SPRITE_BASE + 'grenade-launcher-bg.png' },
        { id: 7, name: 'Rocket Launcher', short: 'RL', impulse: 7, bit: 32, icon: '🚀', img: SPRITE_BASE + 'rocket-launcher-bg.png' },
        { id: 8, name: 'Thunderbolt', short: 'LG', impulse: 8, bit: 64, icon: '⚡', img: SPRITE_BASE + 'thunderbolt-bg.png' }
    ];

    function setWeaponIconContent(el, weapon) {
        if (!el || !weapon) return;
        if (weapon.img) {
            el.innerHTML = '<img src="' + weapon.img + '" alt="' + weapon.short + '" style="width:26px;height:26px;object-fit:contain;display:block;pointer-events:none;">';
        } else {
            el.innerText = weapon.icon || '';
        }
    }

    var WeaponWheel = {
        active: false,
        visible: false,
        currentWeapon: WEAPONS[1], // Default shotgun
        lastWeapon: WEAPONS[0],
        selectedSlice: -1,
        touchId: null,
        center: { x: 0, y: 0 },
        radius: 120,
        innerRadius: 36,

        // DOM elements
        container: null,
        wheelEl: null,
        centerLabel: null,
        sliceEls: [],

        init: function (parentEl) {
            if (this.wheelEl) return;
            var target = parentEl || document.getElementById('touch-hud-overlay') || document.body;
            this.buildDOM(target);
            this.active = true;
        },

        buildDOM: function (parent) {
            var wheel = document.createElement('div');
            wheel.className = 'hud-weapon-wheel';
            wheel.id = 'hud-weapon-wheel';

            var centerHub = document.createElement('div');
            centerHub.className = 'hud-wheel-hub';

            var hubIcon = document.createElement('div');
            hubIcon.className = 'hud-wheel-hub-icon';
            setWeaponIconContent(hubIcon, this.currentWeapon);

            var hubText = document.createElement('div');
            hubText.className = 'hud-wheel-hub-text';
            hubText.innerText = this.currentWeapon.short;

            centerHub.appendChild(hubIcon);
            centerHub.appendChild(hubText);
            wheel.appendChild(centerHub);

            // 8 Slices arranged at 45 degree intervals starting from top (-90 deg)
            this.sliceEls = [];
            for (var i = 0; i < WEAPONS.length; i++) {
                var w = WEAPONS[i];
                var angleDeg = -90 + (i * 45); // 0 = Top (Axe), 1 = Top-Right, etc.
                var angleRad = (angleDeg * Math.PI) / 180;

                var dist = 82;
                var sx = Math.cos(angleRad) * dist;
                var sy = Math.sin(angleRad) * dist;

                var slice = document.createElement('div');
                slice.className = 'hud-wheel-slice';
                slice.dataset.index = i;
                slice.style.transform = 'translate(calc(-50% + ' + sx.toFixed(1) + 'px), calc(-50% + ' + sy.toFixed(1) + 'px))';

                var sliceNum = document.createElement('span');
                sliceNum.className = 'hud-slice-num';
                setWeaponIconContent(sliceNum, w);

                var sliceName = document.createElement('span');
                sliceName.className = 'hud-slice-name';
                sliceName.innerText = w.short;

                slice.appendChild(sliceNum);
                slice.appendChild(sliceName);
                wheel.appendChild(slice);
                this.sliceEls.push(slice);
            }

            parent.appendChild(wheel);
            this.wheelEl = wheel;
            this.centerLabel = hubText;
            this.centerIcon = hubIcon;
        },

        getOwnedWeapons: function () {
            var items = (window.CL && window.CL.state && typeof window.CL.state.items === 'number')
                ? window.CL.state.items
                : 0;
            if (items <= 0) {
                return WEAPONS.slice();
            }
            var owned = WEAPONS.filter(function (w) { return (items & w.bit) !== 0; });
            return owned.length ? owned : [WEAPONS[0], WEAPONS[1]];
        },

        open: function (x, y, touchId) {
            if (!this.wheelEl) return;
            var parentRect = (this.wheelEl.parentElement && typeof this.wheelEl.parentElement.getBoundingClientRect === 'function')
                ? this.wheelEl.parentElement.getBoundingClientRect()
                : { width: window.innerWidth || 800, height: window.innerHeight || 400 };

            // Clamp center so wheel doesn't overflow screen bounds
            var margin = this.radius + 16;
            this.center.x = Math.max(margin, Math.min(parentRect.width - margin, x));
            this.center.y = Math.max(margin, Math.min(parentRect.height - margin, y));

            var owned = this.getOwnedWeapons();
            this.activeWeapons = owned;
            var step = 360 / owned.length;
            for (var i = 0; i < WEAPONS.length; i++) {
                var slice = this.sliceEls[i];
                if (!slice) continue;
                var ownedIdx = owned.indexOf(WEAPONS[i]);
                if (ownedIdx === -1) {
                    slice.style.display = 'none';
                } else {
                    slice.style.display = 'flex';
                    var angleDeg = -90 + (ownedIdx * step);
                    var angleRad = (angleDeg * Math.PI) / 180;
                    var dist = 82;
                    var sx = Math.cos(angleRad) * dist;
                    var sy = Math.sin(angleRad) * dist;
                    slice.style.transform = 'translate(calc(-50% + ' + sx.toFixed(1) + 'px), calc(-50% + ' + sy.toFixed(1) + 'px))';
                }
            }

            this.wheelEl.style.left = this.center.x + 'px';
            this.wheelEl.style.top = this.center.y + 'px';
            this.wheelEl.classList.add('visible');

            this.visible = true;
            this.touchId = touchId;
            this.selectedSlice = -1;
            this.updateSelection(-1);

            this.vibrate(10);
        },

        updateTouch: function (x, y) {
            if (!this.visible) return;
            var list = (this.activeWeapons && this.activeWeapons.length) ? this.activeWeapons : WEAPONS;

            var dx = x - this.center.x;
            var dy = y - this.center.y;
            var dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < this.innerRadius) {
                this.updateSelection(-1);
                return;
            }

            var angle = Math.atan2(dy, dx) * (180 / Math.PI);
            var normAngle = angle + 90;
            if (normAngle < 0) normAngle += 360;

            var step = 360 / list.length;
            var ownedIdx = Math.floor((normAngle + step / 2) / step) % list.length;
            var globalIdx = WEAPONS.indexOf(list[ownedIdx]);

            if (globalIdx !== this.selectedSlice) {
                this.updateSelection(globalIdx);
                this.vibrate(6);
            }
        },

        updateSelection: function (index) {
            this.selectedSlice = index;
            for (var i = 0; i < this.sliceEls.length; i++) {
                if (i === index) {
                    this.sliceEls[i].classList.add('selected');
                } else {
                    this.sliceEls[i].classList.remove('selected');
                }
            }

            if (index >= 0 && index < WEAPONS.length) {
                var w = WEAPONS[index];
                if (this.centerLabel) this.centerLabel.innerText = w.name;
                if (this.centerIcon) setWeaponIconContent(this.centerIcon, w);
            } else {
                if (this.centerLabel) this.centerLabel.innerText = this.currentWeapon.name;
                if (this.centerIcon) setWeaponIconContent(this.centerIcon, this.currentWeapon);
            }
        },

        close: function (commit) {
            if (!this.visible) return;
            this.wheelEl.classList.remove('visible');
            this.visible = false;
            this.touchId = null;

            if (commit && this.selectedSlice >= 0 && this.selectedSlice < WEAPONS.length) {
                var w = WEAPONS[this.selectedSlice];
                this.equipWeapon(w);
            }
        },

        equipWeapon: function (weapon) {
            if (!weapon) return;
            this.lastWeapon = this.currentWeapon;
            this.currentWeapon = weapon;

            // Dispatch Quake impulse command
            if (window.Cmd) {
                window.Cmd.text += 'impulse ' + weapon.impulse + '\n';
            }
            console.log('[WeaponWheel] Equipped:', weapon.name, '(impulse ' + weapon.impulse + ')');

            // Notify UI listeners (e.g. badge update)
            if (window.TouchHUD && window.TouchHUD.updateWeaponBadge) {
                window.TouchHUD.updateWeaponBadge(weapon);
            }
            this.vibrate(15);
        },

        nextWeapon: function () {
            var owned = this.getOwnedWeapons();
            var idx = owned.findIndex(function (w) { return w.id === this.currentWeapon.id; }, this);
            var next = owned[(idx + 1) % owned.length];
            this.equipWeapon(next);
        },

        prevWeapon: function () {
            var owned = this.getOwnedWeapons();
            var idx = owned.findIndex(function (w) { return w.id === this.currentWeapon.id; }, this);
            var prev = owned[(idx - 1 + owned.length) % owned.length];
            this.equipWeapon(prev);
        },

        quickSwapLast: function () {
            if (this.lastWeapon && this.lastWeapon.id !== this.currentWeapon.id) {
                this.equipWeapon(this.lastWeapon);
            } else {
                this.nextWeapon();
            }
        },

        vibrate: function (ms) {
            try {
                if (navigator && typeof navigator.vibrate === 'function') {
                    navigator.vibrate(ms || 8);
                }
            } catch (e) { }
        }
    };

    window.WeaponWheel = WeaponWheel;

})(window);
