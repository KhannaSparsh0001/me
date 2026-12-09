/**
 * SPARSH OS Creative Studio — Pixel-Perfect Algorithms & Drawing Tools
 */
(function (global) {
    'use strict';

    function hexToRgba(hex, alpha) {
        var clean = String(hex || '#000000').replace('#', '');
        if (clean.length === 3) {
            clean = clean[0]+clean[0]+clean[1]+clean[1]+clean[2]+clean[2];
        }
        var num = parseInt(clean, 16) || 0;
        return [
            (num >> 16) & 255,
            (num >> 8) & 255,
            num & 255,
            Math.round((alpha !== undefined ? alpha : 1) * 255)
        ];
    }

    function rgbaToHex(r, g, b) {
        return '#' + [r, g, b].map(function (v) {
            var s = Math.max(0, Math.min(255, v)).toString(16);
            return s.length < 2 ? '0' + s : s;
        }).join('');
    }

    function bresenhamLine(x0, y0, x1, y1) {
        x0 = Math.floor(x0); y0 = Math.floor(y0);
        x1 = Math.floor(x1); y1 = Math.floor(y1);
        var pts = [];
        var dx = Math.abs(x1 - x0);
        var dy = Math.abs(y1 - y0);
        var sx = x0 < x1 ? 1 : -1;
        var sy = y0 < y1 ? 1 : -1;
        var err = dx - dy;

        while (true) {
            pts.push([x0, y0]);
            if (x0 === x1 && y0 === y1) break;
            var e2 = 2 * err;
            if (e2 > -dy) { err -= dy; x0 += sx; }
            if (e2 < dx) { err += dx; y0 += sy; }
        }
        return pts;
    }

    function scanlineFloodFill(data, width, height, startX, startY, fillRgba) {
        startX = Math.floor(startX);
        startY = Math.floor(startY);
        if (startX < 0 || startX >= width || startY < 0 || startY >= height) return false;

        var idx0 = (startY * width + startX) * 4;
        var sr = data[idx0], sg = data[idx0 + 1], sb = data[idx0 + 2], sa = data[idx0 + 3];
        var fr = fillRgba[0], fg = fillRgba[1], fb = fillRgba[2], fa = fillRgba[3];
        if (sr === fr && sg === fg && sb === fb && sa === fa) return false;

        var match = function (i) {
            return data[i] === sr && data[i + 1] === sg && data[i + 2] === sb && data[i + 3] === sa;
        };
        var color = function (i) {
            data[i] = fr; data[i + 1] = fg; data[i + 2] = fb; data[i + 3] = fa;
        };

        var stack = [[startX, startY]];
        var visited = new Uint8Array(width * height);

        while (stack.length) {
            var pt = stack.pop();
            var x = pt[0], y = pt[1];
            if (visited[y * width + x]) continue;

            while (x >= 0 && !visited[y * width + x] && match((y * width + x) * 4)) x--;
            x++;
            var spanAbove = false, spanBelow = false;
            while (x < width && !visited[y * width + x] && match((y * width + x) * 4)) {
                visited[y * width + x] = 1;
                color((y * width + x) * 4);
                if (y > 0) {
                    var aboveMatch = !visited[(y - 1) * width + x] && match(((y - 1) * width + x) * 4);
                    if (!spanAbove && aboveMatch) { stack.push([x, y - 1]); spanAbove = true; }
                    else if (spanAbove && !aboveMatch) spanAbove = false;
                }
                if (y < height - 1) {
                    var belowMatch = !visited[(y + 1) * width + x] && match(((y + 1) * width + x) * 4);
                    if (!spanBelow && belowMatch) { stack.push([x, y + 1]); spanBelow = true; }
                    else if (spanBelow && !belowMatch) spanBelow = false;
                }
                x++;
            }
        }
        return true;
    }

    function drawPixelStamp(ctx, x, y, size, colorHex, opacity, erase) {
        var half = Math.floor(size / 2);
        var px = Math.floor(x) - half;
        var py = Math.floor(y) - half;
        if (erase) {
            ctx.clearRect(px, py, size, size);
            return;
        }
        ctx.save();
        ctx.globalAlpha = opacity !== undefined ? opacity : 1;
        ctx.fillStyle = colorHex;
        ctx.fillRect(px, py, size, size);
        ctx.restore();
    }

    function drawBresenhamStroke(ctx, x0, y0, x1, y1, size, colorHex, opacity, erase) {
        var pts = bresenhamLine(x0, y0, x1, y1);
        for (var i = 0; i < pts.length; i++) {
            drawPixelStamp(ctx, pts[i][0], pts[i][1], size, colorHex, opacity, erase);
        }
    }

    function drawRectOutline(ctx, x0, y0, x1, y1, size, colorHex, opacity) {
        var minX = Math.min(x0, x1), maxX = Math.max(x0, x1);
        var minY = Math.min(y0, y1), maxY = Math.max(y0, y1);
        drawBresenhamStroke(ctx, minX, minY, maxX, minY, size, colorHex, opacity, false);
        drawBresenhamStroke(ctx, maxX, minY, maxX, maxY, size, colorHex, opacity, false);
        drawBresenhamStroke(ctx, maxX, maxY, minX, maxY, size, colorHex, opacity, false);
        drawBresenhamStroke(ctx, minX, maxY, minX, minY, size, colorHex, opacity, false);
    }

    function drawEllipseOutline(ctx, x0, y0, x1, y1, size, colorHex, opacity) {
        var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
        var rx = Math.max(1, Math.abs(x1 - x0) / 2);
        var ry = Math.max(1, Math.abs(y1 - y0) / 2);
        var steps = Math.max(24, Math.ceil(2 * Math.PI * Math.max(rx, ry)));
        var prevX = null, prevY = null;
        for (var i = 0; i <= steps; i++) {
            var a = (i / steps) * Math.PI * 2;
            var px = Math.round(cx + Math.cos(a) * rx);
            var py = Math.round(cy + Math.sin(a) * ry);
            if (prevX !== null) drawBresenhamStroke(ctx, prevX, prevY, px, py, size, colorHex, opacity, false);
            prevX = px; prevY = py;
        }
    }

    global.CreativeTools = {
        hexToRgba: hexToRgba,
        rgbaToHex: rgbaToHex,
        bresenhamLine: bresenhamLine,
        scanlineFloodFill: scanlineFloodFill,
        drawPixelStamp: drawPixelStamp,
        drawBresenhamStroke: drawBresenhamStroke,
        drawRectOutline: drawRectOutline,
        drawEllipseOutline: drawEllipseOutline
    };
})(typeof window !== 'undefined' ? window : globalThis);
