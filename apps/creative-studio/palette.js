/**
 * SPARSH OS Creative Studio — Color & Retro Palette System
 */
(function (global) {
    'use strict';

    var PALETTES = {
        pico8: {
            label: 'PICO-8 (16)',
            colors: [
                '#000000', '#1d2b53', '#7e2553', '#008751',
                '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
                '#ff004d', '#ffa300', '#ffec27', '#00e436',
                '#29adff', '#83769c', '#ff77a8', '#ffccaa'
            ]
        },
        gameboy: {
            label: 'Game Boy (4)',
            colors: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f']
        },
        mspaint16: {
            label: 'Classic Paint (16)',
            colors: [
                '#000000', '#808080', '#800000', '#808000',
                '#008000', '#008080', '#000080', '#800080',
                '#ffffff', '#c0c0c0', '#ff0000', '#ffff00',
                '#00ff00', '#00ffff', '#0000ff', '#ff00ff'
            ]
        },
        endesga32: {
            label: 'Endesga 32',
            colors: [
                '#be4a2f', '#d77643', '#ead4aa', '#e4a672',
                '#b86f50', '#733e39', '#3e2731', '#a22633',
                '#e43b44', '#f77622', '#feae34', '#fee761',
                '#63c74d', '#3e8948', '#265c42', '#193c3e',
                '#124e89', '#0099db', '#2ce8f5', '#ffffff',
                '#c0cbdc', '#8b9bb4', '#5a6988', '#3a4466',
                '#262b44', '#181425', '#ff0044', '#68386c',
                '#b55088', '#f6757a', '#e8b796', '#c28569'
            ]
        }
    };

    var CUSTOM_KEY = 'sparsh_creative_custom_palette_v1';

    function normalizeHex(hex) {
        var s = String(hex || '#000000').trim().toLowerCase();
        if (s[0] !== '#') s = '#' + s;
        if (/^#[0-9a-f]{3}$/.test(s)) {
            s = '#' + s[1] + s[1] + s[2] + s[2] + s[3] + s[3];
        }
        return /^#[0-9a-f]{6}$/.test(s) ? s : '#000000';
    }

    function hexToRgb(hex) {
        var clean = normalizeHex(hex).slice(1);
        var n = parseInt(clean, 16);
        return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
    }

    function rgbToHex(r, g, b) {
        return '#' + [r, g, b].map(function (v) {
            var h = Math.max(0, Math.min(255, Math.round(v))).toString(16);
            return h.length < 2 ? '0' + h : h;
        }).join('');
    }

    function CreativePalette() {
        this.activeKey = 'pico8';
        this.recent = [];
        this.custom = this._loadCustom();
    }

    CreativePalette.prototype._loadCustom = function () {
        try {
            if (typeof localStorage !== 'undefined') {
                var raw = localStorage.getItem(CUSTOM_KEY);
                if (raw) {
                    var parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length) return parsed.map(normalizeHex);
                }
            }
        } catch (_) {}
        return ['#ffffff', '#000000', '#38bdf8', '#f59e0b'];
    };

    CreativePalette.prototype._saveCustom = function () {
        try {
            if (typeof localStorage !== 'undefined') {
                localStorage.setItem(CUSTOM_KEY, JSON.stringify(this.custom));
            }
        } catch (_) {}
    };

    CreativePalette.prototype.getPaletteKeys = function () {
        return Object.keys(PALETTES).concat(['custom']);
    };

    CreativePalette.prototype.getPaletteLabel = function (key) {
        if (key === 'custom') return 'Custom (' + this.custom.length + ')';
        return PALETTES[key] ? PALETTES[key].label : key;
    };

    CreativePalette.prototype.getColors = function (key) {
        var k = key || this.activeKey;
        if (k === 'custom') return this.custom.slice();
        return PALETTES[k] ? PALETTES[k].colors.slice() : PALETTES.pico8.colors.slice();
    };

    CreativePalette.prototype.addCustomColor = function (hex) {
        var norm = normalizeHex(hex);
        if (this.custom.indexOf(norm) === -1) {
            this.custom.push(norm);
            if (this.custom.length > 32) this.custom.shift();
            this._saveCustom();
        }
        return this.custom.slice();
    };

    CreativePalette.prototype.removeCustomColor = function (hex) {
        var norm = normalizeHex(hex);
        this.custom = this.custom.filter(function (c) { return c !== norm; });
        this._saveCustom();
        return this.custom.slice();
    };

    CreativePalette.prototype.pushRecent = function (hex) {
        var norm = normalizeHex(hex);
        this.recent = [norm].concat(this.recent.filter(function (c) { return c !== norm; })).slice(0, 8);
        return this.recent.slice();
    };

    global.CreativePalette = CreativePalette;
    global.CreativeColor = {
        PALETTES: PALETTES,
        normalizeHex: normalizeHex,
        hexToRgb: hexToRgb,
        rgbToHex: rgbToHex
    };
})(typeof window !== 'undefined' ? window : globalThis);
