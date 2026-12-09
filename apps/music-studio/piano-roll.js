/**
 * SPARSH OS Music Studio — Interactive Piano Roll Editor
 * Supports add/remove, pointer drag-move, right-edge duration resize, snap-to-grid, and keyboard shortcuts.
 */
(function (global) {
    'use strict';

    var NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];

    function isBlackKey(midi) {
        return [1, 3, 6, 8, 10].indexOf(midi % 12) !== -1;
    }

    function midiToName(midi) {
        return NOTE_NAMES[midi % 12] + (Math.floor(midi / 12) - 1);
    }

    function snapStep(rawStep, snapSize, maxSteps) {
        var s = Math.round(rawStep / snapSize) * snapSize;
        return Math.max(0, Math.min(maxSteps - 1, s));
    }

    function MusicPianoRoll(container, opts) {
        this.container = container;
        this.opts = opts || {};
        this.selectedId = null;
        this.snap = 1; // 1 = 1/16, 2 = 1/8, 4 = 1/4
        this.cellW = 28;
        this.rowH = 20;
        this.minMidi = 48; // C3
        this.maxMidi = 83; // B5
    }

    MusicPianoRoll.prototype.getRows = function (channel) {
        if (channel && channel.waveform === 'noise') {
            return [
                { midi: 46, label: 'HAT', black: false },
                { midi: 42, label: 'SNR', black: true },
                { midi: 36, label: 'KCK', black: false }
            ];
        }
        var rows = [];
        for (var m = this.maxMidi; m >= this.minMidi; m--) {
            rows.push({ midi: m, label: midiToName(m), black: isBlackKey(m) });
        }
        return rows;
    };

    MusicPianoRoll.prototype.render = function (channel, notes, totalSteps, playStep) {
        var self = this;
        var rows = this.getRows(channel);
        var color = (channel && channel.color) || '#38bdf8';

        var html = '<div class="pr-wrap">' +
            '<div class="pr-keys">';
        rows.forEach(function (r) {
            html += '<button type="button" class="pr-key ' + (r.black ? 'black' : 'white') + '" data-midi="' + r.midi + '">' + r.label + '</button>';
        });
        html += '</div><div class="pr-canvas" id="pr-canvas" style="width:' + (totalSteps * this.cellW) + 'px; height:' + (rows.length * this.rowH) + 'px;">';

        // Background grid cells
        for (var rIdx = 0; rIdx < rows.length; rIdx++) {
            for (var s = 0; s < totalSteps; s++) {
                var beatCls = (s % 4 === 0) ? ' beat' : '';
                var rowCls = rows[rIdx].black ? ' dark-row' : '';
                html += '<div class="pr-cell' + beatCls + rowCls + '" data-midi="' + rows[rIdx].midi + '" data-step="' + s + '" style="left:' + (s * this.cellW) + 'px; top:' + (rIdx * this.rowH) + 'px; width:' + this.cellW + 'px; height:' + this.rowH + 'px;"></div>';
            }
        }

        // Playhead bar
        if (playStep >= 0 && playStep < totalSteps) {
            html += '<div class="pr-playhead" style="left:' + (playStep * this.cellW) + 'px; width:' + this.cellW + 'px;"></div>';
        }

        // Note blocks
        (notes || []).forEach(function (n) {
            var rIdx = rows.findIndex(function (r) { return r.midi === n.midi; });
            if (rIdx === -1) return;
            var left = n.step * self.cellW + 1;
            var top = rIdx * self.rowH + 1;
            var width = Math.max(self.cellW - 2, (n.duration || 1) * self.cellW - 2);
            var isSel = n.id === self.selectedId;
            html += '<div class="pr-note' + (isSel ? ' selected' : '') + '" data-id="' + n.id + '" style="left:' + left + 'px; top:' + top + 'px; width:' + width + 'px; height:' + (self.rowH - 2) + 'px; background:' + color + ';">' +
                '<span class="pr-note-lbl">' + (channel.waveform === 'noise' ? rows[rIdx].label : midiToName(n.midi)) + '</span>' +
                '<span class="pr-resize" data-resize="' + n.id + '"></span>' +
            '</div>';
        });

        html += '</div></div>';
        this.container.innerHTML = html;

        // Bind piano key audition
        this.container.querySelectorAll('.pr-key').forEach(function (btn) {
            btn.onclick = function () {
                if (self.opts.onAudition) self.opts.onAudition(parseInt(btn.dataset.midi, 10));
            };
        });

        // Bind empty cell click -> add note
        this.container.querySelectorAll('.pr-cell').forEach(function (cell) {
            cell.onclick = function () {
                var midi = parseInt(cell.dataset.midi, 10);
                var rawStep = parseInt(cell.dataset.step, 10);
                var snapped = snapStep(rawStep, self.snap, totalSteps);
                if (self.opts.onAddNote) {
                    var created = self.opts.onAddNote(midi, snapped, self.snap);
                    if (created) self.selectedId = created.id;
                }
            };
        });

        // Bind note select, delete (dblclick/contextmenu), drag move, and right-edge resize
        this.container.querySelectorAll('.pr-note').forEach(function (el) {
            var id = el.dataset.id;
            el.ondblclick = function (e) {
                e.stopPropagation();
                if (self.opts.onDeleteNote) self.opts.onDeleteNote(id);
            };
            el.oncontextmenu = function (e) {
                e.preventDefault();
                if (self.opts.onDeleteNote) self.opts.onDeleteNote(id);
            };
            el.onpointerdown = function (e) {
                e.stopPropagation();
                self.selectedId = id;
                var noteObj = (notes || []).find(function (x) { return x.id === id; });
                if (!noteObj) return;
                if (self.opts.onAudition) self.opts.onAudition(noteObj.midi);

                var isResize = e.target && e.target.dataset && e.target.dataset.resize === id;
                var startX = e.clientX, startY = e.clientY;
                var origStep = noteObj.step, origMidi = noteObj.midi, origDur = noteObj.duration || 1;
                var origRowIdx = rows.findIndex(function (r) { return r.midi === origMidi; });
                var moved = false;

                var onMove = function (mv) {
                    var dx = mv.clientX - startX;
                    var dy = mv.clientY - startY;
                    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
                    if (!moved) return;

                    if (isResize) {
                        var deltaSteps = Math.round(dx / self.cellW / self.snap) * self.snap;
                        var nextDur = Math.max(self.snap, Math.min(totalSteps - origStep, origDur + deltaSteps));
                        if (nextDur !== noteObj.duration && self.opts.onUpdateNote) {
                            self.opts.onUpdateNote(id, { duration: nextDur });
                        }
                    } else {
                        var stepDelta = Math.round(dx / self.cellW / self.snap) * self.snap;
                        var rowDelta = Math.round(dy / self.rowH);
                        var nextStep = Math.max(0, Math.min(totalSteps - 1, origStep + stepDelta));
                        var nextRowIdx = Math.max(0, Math.min(rows.length - 1, origRowIdx + rowDelta));
                        var nextMidi = rows[nextRowIdx].midi;
                        if ((nextStep !== noteObj.step || nextMidi !== noteObj.midi) && self.opts.onUpdateNote) {
                            self.opts.onUpdateNote(id, { step: nextStep, midi: nextMidi });
                        }
                    }
                };
                var onUp = function () {
                    global.removeEventListener('pointermove', onMove);
                    global.removeEventListener('pointerup', onUp);
                    if (!moved && self.opts.onSelectChange) self.opts.onSelectChange(id);
                };
                global.addEventListener('pointermove', onMove);
                global.addEventListener('pointerup', onUp);
            };
        });
    };

    global.MusicPianoRoll = MusicPianoRoll;
    global.MusicPianoRollUtils = {
        midiToName: midiToName,
        snapStep: snapStep
    };
})(typeof window !== 'undefined' ? window : globalThis);
