/**
 * SPARSH STUDIO // LOCAL DESKTOP ADMIN SERVER
 * Lightweight, zero-dependency local Node.js server.
 * Allows you to update resume fields, projects, skills, and theme sync settings
 * without writing code or prompting an AI.
 *
 * Usage: node studio-server.js
 * Access: http://localhost:3333/studio.html
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3333;
const ROOT_DIR = __dirname;
const PROFILE_PATH = path.join(ROOT_DIR, 'data', 'profile.json');

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.pdf': 'application/pdf'
};

const server = http.createServer((req, res) => {
    // Enable CORS for local convenience
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const parsedUrl = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = parsedUrl.pathname;

    // API: GET /api/profile
    if (pathname === '/api/profile' && req.method === 'GET') {
        if (!fs.existsSync(PROFILE_PATH)) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'data/profile.json not found' }));
            return;
        }
        const data = fs.readFileSync(PROFILE_PATH, 'utf8');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(data);
        return;
    }

    // API: POST /api/profile
    if (pathname === '/api/profile' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const parsed = JSON.parse(body);
                // Ensure directory exists
                const dir = path.dirname(PROFILE_PATH);
                if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

                fs.writeFileSync(PROFILE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
                console.log(`[SPARSH Studio] profile.json updated successfully at ${new Date().toLocaleTimeString()}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ status: 'success', timestamp: new Date().toISOString() }));
            } catch (err) {
                console.error('[SPARSH Studio] Save error:', err);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // Static File Serving
    let filePath = path.join(ROOT_DIR, pathname === '/' ? 'studio.html' : pathname);
    
    // Normalize and prevent directory traversal
    filePath = path.normalize(filePath);
    if (!filePath.startsWith(ROOT_DIR)) {
        res.writeHead(403);
        res.end('Access denied');
        return;
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end(`404 Not Found: ${pathname}`);
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, { 'Content-Type': contentType });
        const stream = fs.createReadStream(filePath);
        stream.pipe(res);
    });
});

server.listen(PORT, () => {
    console.log('====================================================');
    console.log(' 🚀 SPARSH STUDIO LOCAL SERVER RUNNING');
    console.log(` 🌐 URL: http://localhost:${PORT}/studio.html`);
    console.log(' 💾 Single Source of Truth: data/profile.json');
    console.log(' Press Ctrl+C in terminal to stop.');
    console.log('====================================================');
});
