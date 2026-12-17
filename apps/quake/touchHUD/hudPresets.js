/**
 * LibreQuake — Cyberpunk Touchscreen HUD Layout Presets
 * Phase 3 Subsystem
 * 
 * Presets:
 * 1. two_finger (Standard Mobile Thumbs)
 * 2. three_finger_claw (Top-Left Fire Index Trigger)
 * 3. four_finger_claw (Top-Left Fire + Top-Right Jump Pro Claw)
 * 4. left_handed (Mirrored Layout for Southpaws)
 */

(function (window) {
    'use strict';

    var DEFAULT_GLOBAL = {
        sensitivityX: 4.5,
        sensitivityY: 3.5,
        invertY: false,
        haptics: true,
        autoSprint: true,
        aimCurveEnabled: true,
        edgeTurnEnabled: true,
        dynamicStickEnabled: true,
        gyroEnabled: false,
        gyroSensitivity: 1.0
    };

    var PRESETS = {
        two_finger: {
            id: 'two_finger',
            name: '2-Finger (Standard)',
            description: 'Classic thumbs layout. Movement on left, aim & combat cluster on right.',
            elements: {
                moveStick:     { left: 15, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                directionStick:{ left: 68, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                btnFire:       { left: 92, top: 80, scale: 1.0, opacity: 0.90, visible: true },
                btnClawFire:   { left: 5,  top: 8,  scale: 1.0, opacity: 0.70, visible: false },
                btnJump:       { left: 92, top: 54, scale: 1.0, opacity: 0.85, visible: true },
                btnUse:        { left: 82, top: 56, scale: 1.0, opacity: 0.85, visible: true },
                btnRun:        { left: 5,  top: 91, scale: 1.0, opacity: 0.80, visible: true },
                weapCluster:   { left: 95, top: 28, scale: 1.0, opacity: 0.85, visible: true }
            }
        },

        three_finger_claw: {
            id: 'three_finger_claw',
            name: '3-Finger Claw',
            description: 'Left index finger trigger for instant firing while moving and aiming.',
            elements: {
                moveStick:     { left: 15, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                directionStick:{ left: 68, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                btnFire:       { left: 92, top: 80, scale: 0.85, opacity: 0.65, visible: true },
                btnClawFire:   { left: 5,  top: 8,  scale: 1.3,  opacity: 0.95, visible: true },
                btnJump:       { left: 92, top: 54, scale: 1.1,  opacity: 0.90, visible: true },
                btnUse:        { left: 82, top: 56, scale: 1.0,  opacity: 0.85, visible: true },
                btnRun:        { left: 5,  top: 91, scale: 1.0,  opacity: 0.80, visible: true },
                weapCluster:   { left: 95, top: 28, scale: 1.0,  opacity: 0.85, visible: true }
            }
        },

        four_finger_claw: {
            id: 'four_finger_claw',
            name: '4-Finger Claw (Pro)',
            description: 'Top-left index fires, top-right index jumps, bottom thumbs move & aim.',
            elements: {
                moveStick:     { left: 15, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                directionStick:{ left: 68, top: 74, scale: 1.1, opacity: 0.90, visible: true },
                btnFire:       { left: 92, top: 80, scale: 0.85, opacity: 0.60, visible: true },
                btnClawFire:   { left: 5,  top: 8,  scale: 1.35, opacity: 0.95, visible: true },
                btnJump:       { left: 92, top: 9,  scale: 1.25, opacity: 0.95, visible: true },
                btnUse:        { left: 82, top: 54, scale: 1.0,  opacity: 0.85, visible: true },
                btnRun:        { left: 5,  top: 91, scale: 1.0,  opacity: 0.80, visible: true },
                weapCluster:   { left: 77, top: 9,  scale: 1.0,  opacity: 0.85, visible: true }
            }
        },

        left_handed: {
            id: 'left_handed',
            name: 'Left-Handed Mirror',
            description: 'Complete horizontal inversion. Aim on left, movement on right.',
            elements: {
                moveStick:     { left: 85, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                directionStick:{ left: 32, top: 74, scale: 1.0, opacity: 0.85, visible: true },
                btnFire:       { left: 8,  top: 80, scale: 1.0, opacity: 0.90, visible: true },
                btnClawFire:   { left: 95, top: 8,  scale: 1.0, opacity: 0.70, visible: false },
                btnJump:       { left: 8,  top: 54, scale: 1.0, opacity: 0.85, visible: true },
                btnUse:        { left: 18, top: 56, scale: 1.0, opacity: 0.85, visible: true },
                btnRun:        { left: 95, top: 91, scale: 1.0, opacity: 0.80, visible: true },
                weapCluster:   { left: 5,  top: 28, scale: 1.0, opacity: 0.85, visible: true }
            }
        }
    };

    var HUDPresets = {
        DEFAULT_GLOBAL: DEFAULT_GLOBAL,
        PRESETS: PRESETS,

        getPreset: function (presetId) {
            return PRESETS[presetId] || PRESETS.two_finger;
        },

        getAllPresets: function () {
            return Object.keys(PRESETS).map(function (k) { return PRESETS[k]; });
        },

        clonePreset: function (presetId) {
            var p = this.getPreset(presetId);
            return JSON.parse(JSON.stringify(p));
        }
    };

    window.HUDPresets = HUDPresets;

})(window);
