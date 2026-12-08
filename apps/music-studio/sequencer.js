/**
 * SPARSH OS Music Studio — Lookahead Web Audio Sequencer
 * Decouples audio scheduling from requestAnimationFrame/DOM rendering.
 */
(function (global) {
    'use strict';

    var TIME_SIGNATURES = {
        '4/4': { beatsPerBar: 4, stepsPerBeat: 4, totalSteps: 16 },
        '3/4': { beatsPerBar: 3, stepsPerBeat: 4, totalSteps: 12 },
        '6/8': { beatsPerBar: 6, stepsPerBeat: 2, totalSteps: 12 }
    };

    function getStepDurationSec(bpm, stepsPerBeat) {
        var safeBpm = Math.max(40, Math.min(240, Number(bpm) || 120));
        var spb = stepsPerBeat || 4;
        return 60 / safeBpm / spb;
    }

    function MusicSequencer(audioEngine, onScheduleStep, onStepChange, onBarWrap) {
        this.audioEngine = audioEngine;
        this.onScheduleStep = onScheduleStep || function () {};
        this.onStepChange = onStepChange || function () {};
        this.onBarWrap = onBarWrap || function () {};

        this.bpm = 124;
        this.timeSig = '4/4';
        this.loop = true;
        this.isPlaying = false;

        this.currentStep = 0;
        this.nextNoteTime = 0;
        this.timerId = null;
        this.lookaheadMs = 25;
        this.scheduleAheadSec = 0.1;
    }

    MusicSequencer.prototype.getTotalSteps = function () {
        return (TIME_SIGNATURES[this.timeSig] || TIME_SIGNATURES['4/4']).totalSteps;
    };

    MusicSequencer.prototype.getStepDuration = function () {
        var cfg = TIME_SIGNATURES[this.timeSig] || TIME_SIGNATURES['4/4'];
        return getStepDurationSec(this.bpm, cfg.stepsPerBeat);
    };

    MusicSequencer.prototype.play = function () {
        if (this.isPlaying) return;
        var ctx = this.audioEngine.ensureContext();
        this.isPlaying = true;
        this.nextNoteTime = ctx.currentTime + 0.03;
        var self = this;
        this.timerId = setInterval(function () { self._scheduler(); }, this.lookaheadMs);
    };

    MusicSequencer.prototype.pause = function () {
        if (!this.isPlaying) return;
        this.isPlaying = false;
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    };

    MusicSequencer.prototype.stop = function () {
        this.pause();
        this.currentStep = 0;
        this.onStepChange(-1);
    };

    MusicSequencer.prototype._scheduler = function () {
        var ctx = this.audioEngine.ctx;
        if (!ctx) return;
        var total = this.getTotalSteps();
        var stepDur = this.getStepDuration();

        while (this.nextNoteTime < ctx.currentTime + this.scheduleAheadSec) {
            var stepToPlay = this.currentStep;
            this.onScheduleStep(stepToPlay, this.nextNoteTime, stepDur);

            var delayMs = Math.max(0, (this.nextNoteTime - ctx.currentTime) * 1000);
            (function (seq, s) {
                setTimeout(function () {
                    if (seq.isPlaying) seq.onStepChange(s);
                }, delayMs);
            })(this, stepToPlay);

            this.nextNoteTime += stepDur;
            this.currentStep += 1;
            if (this.currentStep >= total) {
                if (this.loop) {
                    this.currentStep = 0;
                    this.onBarWrap();
                } else {
                    this.stop();
                    break;
                }
            }
        }
    };

    global.MusicSequencer = MusicSequencer;
    global.MusicSequencerUtils = {
        TIME_SIGNATURES: TIME_SIGNATURES,
        getStepDurationSec: getStepDurationSec
    };
})(typeof window !== 'undefined' ? window : globalThis);
