/**
 * SPARSH OS Creative Studio — Layer Stack & Undo/Redo Engine
 */
(function (global) {
    'use strict';

    function defaultCanvasFactory(w, h) {
        var c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        return c;
    }

    function LayerManager(width, height, canvasFactory) {
        this.width = width || 64;
        this.height = height || 64;
        this.backgroundColor = null; // null = transparent
        this.createCanvas = canvasFactory || defaultCanvasFactory;
        this.layers = [];
        this.activeIndex = 0;
        this.nextId = 1;
        this.history = [];
        this.historyIndex = -1;
        this.maxHistory = 30;

        this.addLayer('Background');
        this.pushHistory();
    }

    LayerManager.prototype.addLayer = function (name) {
        var c = this.createCanvas(this.width, this.height);
        var ctx = c.getContext('2d', { willReadFrequently: true });
        if (ctx) ctx.imageSmoothingEnabled = false;
        var layer = {
            id: 'L' + (this.nextId++),
            name: name || ('Layer ' + (this.layers.length + 1)),
            visible: true,
            opacity: 1,
            canvas: c,
            ctx: ctx
        };
        this.layers.push(layer);
        this.activeIndex = this.layers.length - 1;
        return layer;
    };

    LayerManager.prototype.getActiveLayer = function () {
        return this.layers[this.activeIndex] || this.layers[0];
    };

    LayerManager.prototype.deleteActiveLayer = function () {
        if (this.layers.length <= 1) return false;
        this.layers.splice(this.activeIndex, 1);
        this.activeIndex = Math.max(0, Math.min(this.activeIndex, this.layers.length - 1));
        this.pushHistory();
        return true;
    };

    LayerManager.prototype.clearActiveLayer = function () {
        var l = this.getActiveLayer();
        if (!l || !l.ctx) return;
        l.ctx.clearRect(0, 0, this.width, this.height);
        this.pushHistory();
    };

    LayerManager.prototype.resizeAll = function (newW, newH) {
        var self = this;
        this.width = newW;
        this.height = newH;
        this.layers.forEach(function (l) {
            var old = l.canvas;
            var nc = self.createCanvas(newW, newH);
            var nctx = nc.getContext('2d', { willReadFrequently: true });
            if (nctx) {
                nctx.imageSmoothingEnabled = false;
                nctx.drawImage(old, 0, 0);
            }
            l.canvas = nc;
            l.ctx = nctx;
        });
        this.history = [];
        this.historyIndex = -1;
        this.pushHistory();
    };

    LayerManager.prototype.composite = function (targetCtx) {
        if (!targetCtx) return;
        targetCtx.clearRect(0, 0, this.width, this.height);
        targetCtx.imageSmoothingEnabled = false;
        if (this.backgroundColor) {
            targetCtx.save();
            targetCtx.fillStyle = this.backgroundColor;
            targetCtx.fillRect(0, 0, this.width, this.height);
            targetCtx.restore();
        }
        for (var i = 0; i < this.layers.length; i++) {
            var l = this.layers[i];
            if (!l.visible || l.opacity <= 0) continue;
            targetCtx.save();
            targetCtx.globalAlpha = l.opacity;
            targetCtx.drawImage(l.canvas, 0, 0);
            targetCtx.restore();
        }
    };

    LayerManager.prototype.renameLayer = function (index, newName) {
        var l = this.layers[index];
        if (!l) return false;
        var clean = String(newName || '').trim();
        if (!clean) return false;
        l.name = clean.slice(0, 32);
        this.pushHistory();
        return true;
    };

    LayerManager.prototype.setLayerOpacity = function (index, opacity) {
        var l = this.layers[index];
        if (!l) return false;
        l.opacity = Math.max(0, Math.min(1, Number(opacity)));
        return true;
    };

    LayerManager.prototype.moveLayer = function (index, delta) {
        var target = index + delta;
        if (index < 0 || index >= this.layers.length || target < 0 || target >= this.layers.length) return false;
        var item = this.layers.splice(index, 1)[0];
        this.layers.splice(target, 0, item);
        if (this.activeIndex === index) this.activeIndex = target;
        else if (this.activeIndex === target) this.activeIndex = index;
        this.pushHistory();
        return true;
    };

    LayerManager.prototype.mergeDown = function (index) {
        var idx = index !== undefined ? index : this.activeIndex;
        if (idx <= 0 || idx >= this.layers.length) return false;
        var top = this.layers[idx];
        var bottom = this.layers[idx - 1];
        if (bottom.ctx && top.visible && top.opacity > 0) {
            bottom.ctx.save();
            bottom.ctx.globalAlpha = top.opacity;
            bottom.ctx.imageSmoothingEnabled = false;
            bottom.ctx.drawImage(top.canvas, 0, 0);
            bottom.ctx.restore();
        }
        this.layers.splice(idx, 1);
        this.activeIndex = idx - 1;
        this.pushHistory();
        return true;
    };

    LayerManager.prototype.cropTo = function (x, y, w, h) {
        var self = this;
        var cx = Math.max(0, Math.floor(x));
        var cy = Math.max(0, Math.floor(y));
        var cw = Math.max(1, Math.min(this.width - cx, Math.floor(w)));
        var ch = Math.max(1, Math.min(this.height - cy, Math.floor(h)));
        this.width = cw;
        this.height = ch;
        this.layers.forEach(function (l) {
            var old = l.canvas;
            var nc = self.createCanvas(cw, ch);
            var nctx = nc.getContext('2d', { willReadFrequently: true });
            if (nctx) {
                nctx.imageSmoothingEnabled = false;
                nctx.drawImage(old, cx, cy, cw, ch, 0, 0, cw, ch);
            }
            l.canvas = nc;
            l.ctx = nctx;
        });
        this.history = [];
        this.historyIndex = -1;
        this.pushHistory();
        return { width: cw, height: ch };
    };

    LayerManager.prototype.rotate90CW = function () {
        var self = this;
        var oldW = this.width;
        var oldH = this.height;
        var newW = oldH;
        var newH = oldW;
        this.width = newW;
        this.height = newH;
        this.layers.forEach(function (l) {
            var old = l.canvas;
            var nc = self.createCanvas(newW, newH);
            var nctx = nc.getContext('2d', { willReadFrequently: true });
            if (nctx) {
                nctx.imageSmoothingEnabled = false;
                nctx.save();
                nctx.translate(newW, 0);
                nctx.rotate(Math.PI / 2);
                nctx.drawImage(old, 0, 0);
                nctx.restore();
            }
            l.canvas = nc;
            l.ctx = nctx;
        });
        this.history = [];
        this.historyIndex = -1;
        this.pushHistory();
        return { width: newW, height: newH };
    };

    LayerManager.prototype.pushHistory = function () {
        var snap = {
            activeIndex: this.activeIndex,
            backgroundColor: this.backgroundColor,
            layers: this.layers.map(function (l) {
                return {
                    id: l.id,
                    name: l.name,
                    visible: l.visible,
                    opacity: l.opacity,
                    imageData: l.ctx ? l.ctx.getImageData(0, 0, l.canvas.width, l.canvas.height) : null
                };
            })
        };
        if (this.historyIndex < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyIndex + 1);
        }
        this.history.push(snap);
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
        this.historyIndex = this.history.length - 1;
    };

    LayerManager.prototype._restoreSnapshot = function (snap) {
        var self = this;
        if (!snap) return false;
        this.backgroundColor = snap.backgroundColor !== undefined ? snap.backgroundColor : null;
        this.layers = snap.layers.map(function (sl) {
            var c = self.createCanvas(self.width, self.height);
            var ctx = c.getContext('2d', { willReadFrequently: true });
            if (ctx) {
                ctx.imageSmoothingEnabled = false;
                if (sl.imageData) ctx.putImageData(sl.imageData, 0, 0);
            }
            return { id: sl.id, name: sl.name, visible: sl.visible, opacity: sl.opacity, canvas: c, ctx: ctx };
        });
        this.activeIndex = Math.max(0, Math.min(snap.activeIndex, this.layers.length - 1));
        return true;
    };

    LayerManager.prototype.undo = function () {
        if (this.historyIndex <= 0) return false;
        this.historyIndex -= 1;
        return this._restoreSnapshot(this.history[this.historyIndex]);
    };

    LayerManager.prototype.redo = function () {
        if (this.historyIndex >= this.history.length - 1) return false;
        this.historyIndex += 1;
        return this._restoreSnapshot(this.history[this.historyIndex]);
    };

    global.LayerManager = LayerManager;
})(typeof window !== 'undefined' ? window : globalThis);
