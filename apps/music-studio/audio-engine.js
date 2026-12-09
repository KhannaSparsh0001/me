/**
 * SPARSH OS Music Studio — Web Audio Synthesizer & Effects Engine
 */
(function (global) {
    'use strict';

    function midiToFreq(midi) {
        return 440 * Math.pow(2, (midi - 69) / 12);
    }

    function createNoiseBuffer(ctx, durationSec) {
        var length = Math.floor(ctx.sampleRate * (durationSec || 0.5));
        var buffer = ctx.createBuffer(1, length, ctx.sampleRate);
        var data = buffer.getChannelData(0);
        for (var i = 0; i < length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        return buffer;
    }

    function createImpulseResponse(ctx, seconds, decay) {
        var rate = ctx.sampleRate;
        var length = Math.floor(rate * seconds);
        var impulse = ctx.createBuffer(2, length, rate);
        for (var ch = 0; ch < 2; ch++) {
            var data = impulse.getChannelData(ch);
            for (var i = 0; i < length; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
            }
        }
        return impulse;
    }

    function MusicAudioEngine() {
        this.ctx = null;
        this.masterGain = null;
        this.analyser = null;
        this.delayNode = null;
        this.delayFeedback = null;
        this.delaySendGain = null;
        this.reverbNode = null;
        this.reverbSendGain = null;
        this.noiseBuffer = null;
    }

    MusicAudioEngine.prototype.ensureContext = function () {
        if (!this.ctx) {
            var AC = global.AudioContext || global.webkitAudioContext;
            if (!AC) throw new Error('Web Audio API not supported in this browser.');
            this.ctx = new AC();
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.value = 0.75;

            this.analyser = this.ctx.createAnalyser();
            this.analyser.fftSize = 256;

            // Delay FX bus
            this.delayNode = this.ctx.createDelay(1.0);
            this.delayNode.delayTime.value = 0.24;
            this.delayFeedback = this.ctx.createGain();
            this.delayFeedback.gain.value = 0.32;
            this.delaySendGain = this.ctx.createGain();
            this.delaySendGain.gain.value = 0.25;
            this.delayNode.connect(this.delayFeedback);
            this.delayFeedback.connect(this.delayNode);
            this.delayNode.connect(this.delaySendGain);
            this.delaySendGain.connect(this.masterGain);

            // Reverb FX bus
            this.reverbNode = this.ctx.createConvolver();
            this.reverbNode.buffer = createImpulseResponse(this.ctx, 1.4, 2.6);
            this.reverbSendGain = this.ctx.createGain();
            this.reverbSendGain.gain.value = 0.28;
            this.reverbNode.connect(this.reverbSendGain);
            this.reverbSendGain.connect(this.masterGain);

            this.masterGain.connect(this.analyser);
            this.analyser.connect(this.ctx.destination);

            this.noiseBuffer = createNoiseBuffer(this.ctx, 0.6);
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
        return this.ctx;
    };

    MusicAudioEngine.prototype.getCurrentTime = function () {
        return this.ctx ? this.ctx.currentTime : 0;
    };

    MusicAudioEngine.prototype.setFxLevels = function (reverbLevel, delayLevel) {
        if (!this.ctx) return;
        if (typeof reverbLevel === 'number') this.reverbSendGain.gain.setTargetAtTime(reverbLevel, this.ctx.currentTime, 0.02);
        if (typeof delayLevel === 'number') this.delaySendGain.gain.setTargetAtTime(delayLevel, this.ctx.currentTime, 0.02);
    };

    MusicAudioEngine.prototype.triggerNote = function (channel, midiNote, durationSec, when) {
        var ctx = this.ensureContext();
        var t0 = typeof when === 'number' ? when : ctx.currentTime;
        var dur = Math.max(0.04, durationSec || 0.16);
        var vol = Math.max(0, Math.min(1, channel.volume !== undefined ? channel.volume : 0.6));
        if (vol <= 0.001) return;

        if (channel.waveform === 'noise') {
            this.triggerDrum(midiNote, vol, t0, channel);
            return;
        }

        var osc = ctx.createOscillator();
        var env = ctx.createGain();
        osc.type = channel.waveform || 'square';
        var freq = midiToFreq(midiNote + (channel.pitchOffset || 0));
        osc.frequency.setValueAtTime(freq, t0);

        var attack = Math.max(0.004, channel.attack || 0.01);
        var decay = Math.max(0.02, channel.decay || 0.12);
        var sustain = Math.max(0.05, Math.min(1, channel.sustain !== undefined ? channel.sustain : 0.45));
        var release = Math.max(0.02, channel.release || 0.08);

        env.gain.setValueAtTime(0.0001, t0);
        env.gain.linearRampToValueAtTime(vol * 0.45, t0 + attack);
        env.gain.linearRampToValueAtTime(vol * 0.45 * sustain, t0 + attack + decay);
        env.gain.setValueAtTime(vol * 0.45 * sustain, t0 + dur);
        env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + release);

        osc.connect(env);
        env.connect(this.masterGain);

        if (channel.delaySend) {
            var dSend = ctx.createGain();
            dSend.gain.value = channel.delaySend;
            env.connect(dSend);
            dSend.connect(this.delayNode);
        }
        if (channel.reverbSend) {
            var rSend = ctx.createGain();
            rSend.gain.value = channel.reverbSend;
            env.connect(rSend);
            rSend.connect(this.reverbNode);
        }

        osc.start(t0);
        osc.stop(t0 + dur + release + 0.02);
    };

    MusicAudioEngine.prototype.triggerDrum = function (midiNote, vol, t0, channel) {
        var ctx = this.ctx;
        // Map MIDI note to drum voice: <=40 Kick, 41..44 Snare, >=45 Hi-Hat
        if (midiNote <= 40) {
            var osc = ctx.createOscillator();
            var g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(140, t0);
            osc.frequency.exponentialRampToValueAtTime(38, t0 + 0.14);
            g.gain.setValueAtTime(vol * 0.85, t0);
            g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.18);
            osc.connect(g);
            g.connect(this.masterGain);
            osc.start(t0);
            osc.stop(t0 + 0.2);
        } else if (midiNote <= 44) {
            var src = ctx.createBufferSource();
            src.buffer = this.noiseBuffer;
            var filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1800, t0);
            var ng = ctx.createGain();
            ng.gain.setValueAtTime(vol * 0.55, t0);
            ng.gain.exponentialRampToValueAtTime(0.001, t0 + 0.14);
            src.connect(filter);
            filter.connect(ng);
            ng.connect(this.masterGain);
            if (channel.reverbSend) ng.connect(this.reverbNode);
            src.start(t0);
            src.stop(t0 + 0.16);
        } else {
            var hSrc = ctx.createBufferSource();
            hSrc.buffer = this.noiseBuffer;
            var hp = ctx.createBiquadFilter();
            hp.type = 'highpass';
            hp.frequency.setValueAtTime(6500, t0);
            var hg = ctx.createGain();
            hg.gain.setValueAtTime(vol * 0.35, t0);
            hg.gain.exponentialRampToValueAtTime(0.001, t0 + 0.06);
            hSrc.connect(hp);
            hp.connect(hg);
            hg.connect(this.masterGain);
            hSrc.start(t0);
            hSrc.stop(t0 + 0.07);
        }
    };

    global.MusicAudioEngine = MusicAudioEngine;
    global.MusicAudioUtils = { midiToFreq: midiToFreq };
})(typeof window !== 'undefined' ? window : globalThis);
