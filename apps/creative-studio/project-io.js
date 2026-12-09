/**
 * SPARSH OS Creative Studio — Project Serialization, Autosave & Image Import/Export
 */
(function (global) {
    'use strict';

    var AUTOSAVE_KEY = 'sparsh_creative_studio_autosave_v1';

    function serializeProject(lm) {
        return {
            format: 'sparsh-creative-v1',
            width: lm.width,
            height: lm.height,
            backgroundColor: lm.backgroundColor || null,
            activeIndex: lm.activeIndex || 0,
            savedAt: Date.now(),
            layers: lm.layers.map(function (l) {
                return {
                    id: l.id,
                    name: l.name,
                    visible: l.visible !== false,
                    opacity: l.opacity !== undefined ? l.opacity : 1,
                    dataUrl: l.canvas && l.canvas.toDataURL ? l.canvas.toDataURL('image/png') : ''
                };
            })
        };
    }

    function deserializeProject(lm, proj, onDone) {
        if (!proj || proj.format !== 'sparsh-creative-v1' || !Array.isArray(proj.layers) || !proj.layers.length) {
            if (onDone) onDone(new Error('Invalid Creative Studio project file'));
            return false;
        }
        var w = Math.max(1, Math.min(2048, parseInt(proj.width, 10) || 64));
        var h = Math.max(1, Math.min(2048, parseInt(proj.height, 10) || 64));
        lm.width = w;
        lm.height = h;
        lm.backgroundColor = proj.backgroundColor || null;
        lm.layers = [];
        lm.nextId = 1;

        var pending = 0;
        var finished = false;
        function checkDone() {
            if (finished || pending > 0) return;
            finished = true;
            lm.activeIndex = Math.max(0, Math.min(proj.activeIndex || 0, lm.layers.length - 1));
            lm.history = [];
            lm.historyIndex = -1;
            lm.pushHistory();
            if (onDone) onDone(null, lm);
        }

        proj.layers.forEach(function (sl, idx) {
            var layer = lm.addLayer(sl.name || ('Layer ' + (idx + 1)));
            layer.visible = sl.visible !== false;
            layer.opacity = sl.opacity !== undefined ? Math.max(0, Math.min(1, Number(sl.opacity))) : 1;
            if (sl.dataUrl && typeof Image !== 'undefined') {
                pending++;
                var img = new Image();
                img.onload = function () {
                    if (layer.ctx) {
                        layer.ctx.clearRect(0, 0, w, h);
                        layer.ctx.imageSmoothingEnabled = false;
                        layer.ctx.drawImage(img, 0, 0);
                    }
                    pending--;
                    checkDone();
                };
                img.onerror = function () {
                    pending--;
                    checkDone();
                };
                img.src = sl.dataUrl;
            }
        });

        checkDone();
        return true;
    }

    function saveAutosave(lm) {
        try {
            if (typeof localStorage === 'undefined') return false;
            localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(serializeProject(lm)));
            return true;
        } catch (_) {
            return false;
        }
    }

    function loadAutosave(lm, onDone) {
        try {
            if (typeof localStorage === 'undefined') return false;
            var raw = localStorage.getItem(AUTOSAVE_KEY);
            if (!raw) return false;
            return deserializeProject(lm, JSON.parse(raw), onDone);
        } catch (_) {
            return false;
        }
    }

    function exportFlattenedPngDataUrl(lm, scale, canvasFactory) {
        var s = Math.max(1, Math.min(16, parseInt(scale, 10) || 1));
        var make = canvasFactory || function (w, h) {
            var c = document.createElement('canvas');
            c.width = w; c.height = h;
            return c;
        };
        var base = make(lm.width, lm.height);
        var bctx = base.getContext('2d');
        lm.composite(bctx);
        if (s === 1) return base.toDataURL('image/png');

        var out = make(lm.width * s, lm.height * s);
        var octx = out.getContext('2d');
        octx.imageSmoothingEnabled = false;
        octx.drawImage(base, 0, 0, lm.width * s, lm.height * s);
        return out.toDataURL('image/png');
    }

    function exportLayerPngDataUrl(layer) {
        if (!layer || !layer.canvas || !layer.canvas.toDataURL) return '';
        return layer.canvas.toDataURL('image/png');
    }

    function importImageToLayer(lm, srcUrl, layerName, onDone) {
        if (!srcUrl || typeof Image === 'undefined') {
            if (onDone) onDone(new Error('Image import unavailable'));
            return;
        }
        var img = new Image();
        img.onload = function () {
            var layer = lm.addLayer(layerName || 'Imported');
            if (layer.ctx) {
                layer.ctx.imageSmoothingEnabled = false;
                var drawW = Math.min(img.width, lm.width);
                var drawH = Math.min(img.height, lm.height);
                layer.ctx.drawImage(img, 0, 0, drawW, drawH);
            }
            lm.pushHistory();
            if (onDone) onDone(null, layer);
        };
        img.onerror = function () {
            if (onDone) onDone(new Error('Failed to load image'));
        };
        img.src = srcUrl;
    }

    global.CreativeProjectIO = {
        AUTOSAVE_KEY: AUTOSAVE_KEY,
        serializeProject: serializeProject,
        deserializeProject: deserializeProject,
        saveAutosave: saveAutosave,
        loadAutosave: loadAutosave,
        exportFlattenedPngDataUrl: exportFlattenedPngDataUrl,
        exportLayerPngDataUrl: exportLayerPngDataUrl,
        importImageToLayer: importImageToLayer
    };
})(typeof window !== 'undefined' ? window : globalThis);
