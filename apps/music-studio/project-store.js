/**
 * SPARSH OS Music Studio — Project Store, Autosave, JSON, WAV & MIDI Export
 */
(function (global) {
    'use strict';

    var AUTOSAVE_KEY = 'sparsh_music_studio_autosave_v1';
    var LIBRARY_KEY = 'sparsh_music_studio_library_v1';

    function createDefaultProject() {
        var id = 1;
        var mk = function (map) {
            return Object.keys(map).map(function (st) {
                return { id: 'n' + (id++), midi: map[st], step: Number(st), duration: 1 };
            });
        };
        return {
            version: 1,
            name: 'Neon Chiptune',
            bpm: 124,
            timeSig: '4/4',
            channels: [
                { id: 'lead', name: 'Lead Synth', color: '#38bdf8', waveform: 'square', volume: 0.55, attack: 0.01, decay: 0.14, sustain: 0.45, release: 0.08, delaySend: 0.25, reverbSend: 0.2, mute: false, solo: false, defaultNote: 72 },
                { id: 'bass', name: 'Bassline', color: '#10b981', waveform: 'sawtooth', volume: 0.6, attack: 0.01, decay: 0.12, sustain: 0.5, release: 0.06, delaySend: 0.0, reverbSend: 0.08, mute: false, solo: false, defaultNote: 48 },
                { id: 'arp',  name: 'Arp / Pad', color: '#f59e0b', waveform: 'triangle', volume: 0.5, attack: 0.02, decay: 0.18, sustain: 0.4, release: 0.12, delaySend: 0.35, reverbSend: 0.35, mute: false, solo: false, defaultNote: 67 },
                { id: 'drm',  name: 'Noise Drums', color: '#f43f5e', waveform: 'noise', volume: 0.75, attack: 0.005, decay: 0.1, sustain: 0.1, release: 0.05, delaySend: 0.0, reverbSend: 0.12, mute: false, solo: false, defaultNote: 36 }
            ],
            patterns: [
                {
                    id: 'pat-1',
                    name: 'Pattern A',
                    tracks: {
                        lead: mk({ 0: 72, 2: 75, 4: 79, 7: 75, 8: 72, 10: 74, 12: 75, 14: 79 }),
                        bass: mk({ 0: 48, 3: 48, 4: 51, 7: 51, 8: 46, 11: 46, 12: 43, 14: 46 }),
                        arp:  mk({ 0: 60, 4: 63, 8: 67, 12: 70 }),
                        drm:  mk({ 0: 36, 2: 46, 4: 42, 6: 46, 8: 36, 10: 46, 12: 42, 14: 46 })
                    }
                },
                {
                    id: 'pat-2',
                    name: 'Pattern B (Bridge)',
                    tracks: {
                        lead: mk({ 0: 79, 2: 77, 4: 75, 6: 74, 8: 75, 10: 79, 12: 82, 14: 79 }),
                        bass: mk({ 0: 43, 3: 43, 4: 46, 7: 46, 8: 48, 11: 48, 12: 50, 14: 55 }),
                        arp:  mk({ 0: 67, 4: 70, 8: 72, 12: 74 }),
                        drm:  mk({ 0: 36, 2: 46, 4: 42, 6: 36, 8: 36, 10: 46, 12: 42, 14: 42 })
                    }
                }
            ],
            arrangement: ['pat-1', 'pat-1', 'pat-2', 'pat-1'],
            nextNoteId: id
        };
    }

    function autosave(proj) {
        try {
            global.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(proj));
        } catch (e) { /* ignore quota */ }
    }

    function loadAutosave() {
        try {
            var raw = global.localStorage.getItem(AUTOSAVE_KEY);
            if (!raw) return null;
            var p = JSON.parse(raw);
            return (p && Array.isArray(p.patterns) && Array.isArray(p.channels)) ? p : null;
        } catch (e) { return null; }
    }

    function listSaved() {
        try {
            var raw = global.localStorage.getItem(LIBRARY_KEY);
            return raw ? JSON.parse(raw) : {};
        } catch (e) { return {}; }
    }

    function saveNamed(name, proj) {
        var lib = listSaved();
        var cleanName = String(name || 'Untitled').trim() || 'Untitled';
        proj.name = cleanName;
        lib[cleanName] = JSON.parse(JSON.stringify(proj));
        try {
            global.localStorage.setItem(LIBRARY_KEY, JSON.stringify(lib));
        } catch (e) { /* ignore */ }
        return cleanName;
    }

    function loadNamed(name) {
        var lib = listSaved();
        return lib[name] ? JSON.parse(JSON.stringify(lib[name])) : null;
    }

    // ── Pure 16-bit PCM RIFF/WAV Encoder ──
    function encodeWavFromChannels(channelDataList, sampleRate) {
        var numChannels = channelDataList.length;
        var length = channelDataList[0].length;
        var bytesPerSample = 2;
        var blockAlign = numChannels * bytesPerSample;
        var dataSize = length * blockAlign;
        var buffer = new ArrayBuffer(44 + dataSize);
        var view = new DataView(buffer);

        function writeStr(offset, str) {
            for (var i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
        }

        writeStr(0, 'RIFF');
        view.setUint32(4, 36 + dataSize, true);
        writeStr(8, 'WAVE');
        writeStr(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true); // PCM
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * blockAlign, true);
        view.setUint16(32, blockAlign, true);
        view.setUint16(34, 16, true);
        writeStr(36, 'data');
        view.setUint32(40, dataSize, true);

        var offset = 44;
        for (var i = 0; i < length; i++) {
            for (var ch = 0; ch < numChannels; ch++) {
                var sample = Math.max(-1, Math.min(1, channelDataList[ch][i] || 0));
                view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
                offset += 2;
            }
        }
        return new Uint8Array(buffer);
    }

    // ── Pure Standard MIDI File (SMF Type 1) Binary Writer ──
    function writeVarLen(val) {
        var bytes = [val & 0x7F];
        val >>= 7;
        while (val > 0) {
            bytes.unshift((val & 0x7F) | 0x80);
            val >>= 7;
        }
        return bytes;
    }

    function exportMidiBytes(proj, stepsPerBar, stepsPerBeat) {
        var TPQ = 480;
        var ticksPerStep = Math.round(TPQ / (stepsPerBeat || 4));
        var usPerBeat = Math.round(60000000 / Math.max(40, Math.min(240, proj.bpm || 120)));
        var barIds = (proj.arrangement && proj.arrangement.length) ? proj.arrangement : [proj.patterns[0].id];

        var tracks = [];
        // Track 0: Tempo track
        var t0 = [
            0x00, 0xFF, 0x51, 0x03,
            (usPerBeat >> 16) & 0xFF, (usPerBeat >> 8) & 0xFF, usPerBeat & 0xFF,
            0x00, 0xFF, 0x2F, 0x00
        ];
        tracks.push(t0);

        // Channel tracks
        (proj.channels || []).forEach(function (ch, chIdx) {
            var midiCh = ch.waveform === 'noise' ? 9 : (chIdx % 9);
            var events = [];
            barIds.forEach(function (patId, barIdx) {
                var pat = (proj.patterns || []).find(function (p) { return p.id === patId; });
                if (!pat || !pat.tracks || !pat.tracks[ch.id]) return;
                var barOffsetTicks = barIdx * (stepsPerBar || 16) * ticksPerStep;
                pat.tracks[ch.id].forEach(function (n) {
                    var onTick = barOffsetTicks + n.step * ticksPerStep;
                    var offTick = onTick + Math.max(1, n.duration || 1) * ticksPerStep;
                    events.push({ tick: onTick, status: 0x90 | midiCh, d1: n.midi & 0x7F, d2: 96 });
                    events.push({ tick: offTick, status: 0x80 | midiCh, d1: n.midi & 0x7F, d2: 0 });
                });
            });
            events.sort(function (a, b) { return a.tick - b.tick || a.status - b.status; });

            var bytes = [];
            var lastTick = 0;
            events.forEach(function (ev) {
                var delta = Math.max(0, ev.tick - lastTick);
                lastTick = ev.tick;
                bytes.push.apply(bytes, writeVarLen(delta));
                bytes.push(ev.status, ev.d1, ev.d2);
            });
            bytes.push(0x00, 0xFF, 0x2F, 0x00);
            tracks.push(bytes);
        });

        var totalBytes = 14;
        tracks.forEach(function (tr) { totalBytes += 8 + tr.length; });
        var out = new Uint8Array(totalBytes);
        var dv = new DataView(out.buffer);
        // MThd
        out.set([0x4D, 0x54, 0x68, 0x64], 0);
        dv.setUint32(4, 6, false);
        dv.setUint16(8, 1, false);
        dv.setUint16(10, tracks.length, false);
        dv.setUint16(12, TPQ, false);

        var pos = 14;
        tracks.forEach(function (tr) {
            out.set([0x4D, 0x54, 0x72, 0x6B], pos);
            dv.setUint32(pos + 4, tr.length, false);
            out.set(tr, pos + 8);
            pos += 8 + tr.length;
        });
        return out;
    }

    async function renderProjectToWav(proj, totalStepsPerBar, stepDurSec) {
        var OfflineAC = global.OfflineAudioContext || global.webkitOfflineAudioContext;
        if (!OfflineAC) throw new Error('OfflineAudioContext not supported.');
        var barIds = (proj.arrangement && proj.arrangement.length) ? proj.arrangement : [proj.patterns[0].id];
        var totalSec = barIds.length * totalStepsPerBar * stepDurSec + 0.6;
        var sampleRate = 44100;
        var offCtx = new OfflineAC(2, Math.ceil(totalSec * sampleRate), sampleRate);
        var master = offCtx.createGain();
        master.gain.value = 0.75;
        master.connect(offCtx.destination);

        // Minimal offline voice scheduler
        var soloAny = proj.channels.some(function (c) { return c.solo; });
        barIds.forEach(function (patId, barIdx) {
            var pat = proj.patterns.find(function (p) { return p.id === patId; });
            if (!pat) return;
            proj.channels.forEach(function (ch) {
                if (ch.mute || (soloAny && !ch.solo)) return;
                (pat.tracks[ch.id] || []).forEach(function (n) {
                    var t0 = (barIdx * totalStepsPerBar + n.step) * stepDurSec;
                    var dur = Math.max(0.05, (n.duration || 1) * stepDurSec * 0.9);
                    var vol = ch.volume !== undefined ? ch.volume : 0.6;
                    if (ch.waveform === 'noise') {
                        var oscD = offCtx.createOscillator();
                        var gD = offCtx.createGain();
                        oscD.type = 'sine';
                        oscD.frequency.setValueAtTime(n.midi <= 40 ? 140 : 280, t0);
                        oscD.frequency.exponentialRampToValueAtTime(42, t0 + 0.12);
                        gD.gain.setValueAtTime(vol * 0.6, t0);
                        gD.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
                        oscD.connect(gD); gD.connect(master);
                        oscD.start(t0); oscD.stop(t0 + 0.16);
                    } else {
                        var osc = offCtx.createOscillator();
                        var env = offCtx.createGain();
                        osc.type = ch.waveform || 'square';
                        osc.frequency.setValueAtTime(440 * Math.pow(2, (n.midi + (ch.pitchOffset || 0) - 69) / 12), t0);
                        env.gain.setValueAtTime(0.0001, t0);
                        env.gain.linearRampToValueAtTime(vol * 0.45, t0 + Math.max(0.004, ch.attack || 0.01));
                        env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + (ch.release || 0.06));
                        osc.connect(env); env.connect(master);
                        osc.start(t0); osc.stop(t0 + dur + (ch.release || 0.06) + 0.02);
                    }
                });
            });
        });

        var rendered = await offCtx.startRendering();
        return encodeWavFromChannels([rendered.getChannelData(0), rendered.getChannelData(1)], sampleRate);
    }

    global.MusicProjectStore = {
        createDefaultProject: createDefaultProject,
        autosave: autosave,
        loadAutosave: loadAutosave,
        listSaved: listSaved,
        saveNamed: saveNamed,
        loadNamed: loadNamed,
        encodeWavFromChannels: encodeWavFromChannels,
        exportMidiBytes: exportMidiBytes,
        renderProjectToWav: renderProjectToWav
    };
})(typeof window !== 'undefined' ? window : globalThis);
