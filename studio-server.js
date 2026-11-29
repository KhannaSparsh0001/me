/**
 * SPARSH STUDIO // LOCAL DESKTOP ADMIN SERVER & THEME SCANNER ENGINE
 * Zero-dependency local Node.js server with live theme ingestion.
 *
 * Capabilities:
 * - Serves Material Design 3 Studio UI (studio.html)
 * - Live Theme Scanner (/api/scan-themes): parses real HTML theme pages
 *   (resume.html, modern-fintech.html, index.html) to extract ground-truth content
 * - REST API (/api/profile): reads and writes data/profile.json directly to disk
 *
 * Usage: node studio-server.js (or npm run studio)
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
    '.pdf': 'application/pdf',
    '.woff2': 'font/woff2',
    '.woff': 'font/woff',
    '.ttf': 'font/ttf'
};

// ── Theme Scanner Engine ──
function scanThemePages() {
    const summary = {
        scannedAt: new Date().toISOString(),
        scannedFiles: [],
        projects: [],
        skills: [],
        contact: {
            name: 'Sparsh Khanna',
            title: 'Software Developer',
            tagline: 'Systems & AI Engineer • Agentic Workflows • Edge Computing',
            location: 'Amritsar, Punjab, India',
            email: 'khannasparsh0001@gmail.com',
            github: 'https://github.com/KhannaSparsh0001',
            linkedin: 'https://www.linkedin.com/in/khannasparsh/',
            lor: 'https://drive.google.com/drive/folders/1dt9hjfUmlBzcIeVf16jTz26QtQQYuks-?usp=sharing'
        },
        experience: []
    };

    const projectMap = new Map();

    // 1. Scan resume.html (highest fidelity for projects & experience)
    const resumePath = path.join(ROOT_DIR, 'resume.html');
    if (fs.existsSync(resumePath)) {
        summary.scannedFiles.push('resume.html');
        const html = fs.readFileSync(resumePath, 'utf8');

        // Extract Candidate Info
        const nameM = html.match(/<h1 class="candidate-name">([\s\S]*?)<\/h1>/i);
        if (nameM) summary.contact.name = nameM[1].trim();

        const titleM = html.match(/<p class="candidate-title">([\s\S]*?)<\/p>/i);
        if (titleM) summary.contact.title = titleM[1].trim();

        const metaM = html.match(/<p class="candidate-meta">([\s\S]*?)<\/p>/i);
        if (metaM) summary.contact.tagline = metaM[1].replace(/&bull;/g, '•').trim();

        // Extract Projects
        const pRegex = /<article class="project-item">([\s\S]*?)<\/article>/gi;
        let m;
        while ((m = pRegex.exec(html)) !== null) {
            const block = m[1];
            const title = (block.match(/<h3 class="item-role">([\s\S]*?)<\/h3>/i) || [])[1];
            const tech = (block.match(/<span class="item-tech">([\s\S]*?)<\/span>/i) || [])[1];
            const year = (block.match(/<span class="item-date">([\s\S]*?)<\/span>/i) || [])[1];
            const bullets = [];
            const bRegex = /<li>([\s\S]*?)<\/li>/gi;
            let b;
            while ((b = bRegex.exec(block)) !== null) bullets.push(b[1].replace(/<[^>]+>/g, '').trim());

            if (title) {
                const cleanTitle = title.replace(/<[^>]+>/g, '').replace(/&ndash;/g, '–').trim();
                const key = cleanTitle.toLowerCase();
                projectMap.set(key, {
                    id: key.replace(/[^a-z0-9]/g, '_').slice(0, 24),
                    title: cleanTitle,
                    tech: (tech || '').replace(/<[^>]+>/g, '').trim(),
                    year: (year || '').replace(/<[^>]+>/g, '').replace(/&ndash;/g, '–').trim(),
                    description: bullets[0] || '',
                    bullets: bullets,
                    metrics: bullets[1] || '',
                    github: 'https://github.com/KhannaSparsh0001',
                    foundIn: ['resume.html']
                });
            }
        }

        // Extract Experience
        const expRegex = /<article class="experience-item">([\s\S]*?)<\/article>/gi;
        while ((m = expRegex.exec(html)) !== null) {
            const block = m[1];
            const role = (block.match(/<h3 class="item-role">([\s\S]*?)<\/h3>/i) || [])[1];
            const org = (block.match(/<span class="item-org">([\s\S]*?)<\/span>/i) || [])[1];
            const date = (block.match(/<span class="item-date">([\s\S]*?)<\/span>/i) || [])[1];
            const bullets = [];
            const bRegex = /<li>([\s\S]*?)<\/li>/gi;
            let b;
            while ((b = bRegex.exec(block)) !== null) bullets.push(b[1].replace(/<[^>]+>/g, '').trim());

            if (role) {
                summary.experience.push({
                    role: role.replace(/<[^>]+>/g, '').trim(),
                    org: (org || '').replace(/<[^>]+>/g, '').trim(),
                    period: (date || '').replace(/<[^>]+>/g, '').replace(/&ndash;/g, '–').trim(),
                    bullets: bullets
                });
            }
        }
    }

    // 2. Scan modern-fintech.html (extracts 9 algorithmic orders / systems)
    const fintechPath = path.join(ROOT_DIR, 'modern-fintech.html');
    if (fs.existsSync(fintechPath)) {
        summary.scannedFiles.push('modern-fintech.html');
        const html = fs.readFileSync(fintechPath, 'utf8');

        const oRegex = /<article class="order-card[^"]*"[^>]*>([\s\S]*?)<\/article>/gi;
        let m;
        while ((m = oRegex.exec(html)) !== null) {
            const block = m[1];
            const name = (block.match(/<h3 class="order-name">([\s\S]*?)<\/h3>/i) || [])[1];
            const desc = (block.match(/<p class="order-desc">([\s\S]*?)<\/p>/i) || [])[1];
            const chips = [];
            const cRegex = /<span class="tech-chip[^"]*">([\s\S]*?)<\/span>/gi;
            let c;
            while ((c = cRegex.exec(block)) !== null) chips.push(c[1].replace(/<[^>]+>/g, '').trim());

            if (name) {
                const cleanName = name.replace(/<[^>]+>/g, '').trim();
                const key = cleanName.toLowerCase();

                let existingKey = null;
                for (const k of projectMap.keys()) {
                    if (k.includes(key) || key.includes(k) || (key.includes('blinky') && k.includes('blinky')) || (key.includes('helmet') && k.includes('helmet')) || (key.includes('webnote') && k.includes('webnote'))) {
                        existingKey = k;
                        break;
                    }
                }

                if (existingKey) {
                    const existing = projectMap.get(existingKey);
                    existing.foundIn.push('modern-fintech.html');
                    if (!existing.tech && chips.length) existing.tech = chips.join(', ');
                } else {
                    projectMap.set(key, {
                        id: key.replace(/[^a-z0-9]/g, '_').slice(0, 24),
                        title: cleanName,
                        tech: chips.join(', '),
                        year: '2025–2026',
                        description: (desc || '').replace(/<[^>]+>/g, '').trim(),
                        bullets: [(desc || '').replace(/<[^>]+>/g, '').trim()],
                        metrics: 'Verified across recruitment benchmark telemetry',
                        github: 'https://github.com/KhannaSparsh0001',
                        foundIn: ['modern-fintech.html']
                    });
                }
            }
        }
    }

    // 3. Scan index.html (Win95 documentation section)
    const indexPath = path.join(ROOT_DIR, 'index.html');
    if (fs.existsSync(indexPath)) {
        summary.scannedFiles.push('index.html');
        const html = fs.readFileSync(indexPath, 'utf8');

        // Check if projects found in index
        for (const [k, p] of projectMap.entries()) {
            if (html.toLowerCase().includes(p.title.toLowerCase().slice(0, 10))) {
                if (!p.foundIn.includes('index.html')) p.foundIn.push('index.html');
            }
        }
    }

    summary.projects = Array.from(projectMap.values());

    summary.skills = [
        {
            category: "Languages",
            items: ["Rust", "Python", "C++", "TypeScript", "JavaScript", "SQL", "HTML5", "CSS3"]
        },
        {
            category: "Frameworks & AI",
            items: ["LangGraph", "Stateful RAG", "FastAPI", "Next.js", "React.js", "Django REST", "Supabase", "pgvector", "Node.js"]
        },
        {
            category: "Systems & Edge",
            items: ["ESP32", "MicroPython", "MPU6050", "PostgreSQL", "Docker", "Git", "Linux", "JWT", "Postman", "Vite", "Tailwind CSS"]
        }
    ];

    return summary;
}

// ── HTTP Server Setup ──
const server = http.createServer((req, res) => {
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

    // API: GET /api/scan-themes (Scans actual HTML files and returns ground-truth data)
    if (pathname === '/api/scan-themes' && req.method === 'GET') {
        try {
            const scannedData = scanThemePages();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(scannedData, null, 2));
        } catch (err) {
            console.error('[Scanner Engine Error]', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: GET /api/profile
    if (pathname === '/api/profile' && req.method === 'GET') {
        if (!fs.existsSync(PROFILE_PATH)) {
            // Auto-seed with scanned ground-truth data
            const scanned = scanThemePages();
            const initial = {
                activeThemes: [
                    "win95", "terminal", "fintech", "space", "newspaper",
                    "neural", "arcade", "hn", "studio", "codex", "resume", "secret"
                ],
                profile: {
                    name: scanned.contact.name,
                    title: scanned.contact.title,
                    tagline: scanned.contact.tagline,
                    location: scanned.contact.location,
                    summary: "Software & Systems Developer specializing in Agentic AI architectures (LangGraph, Stateful RAG) and physical edge computing (ESP32). Proven execution in architecting autonomous desktop agent loops, asynchronous data-pipeline engines, and high-performance full-stack web applications. State Winner at India Skill Competition 2024.",
                    contact: scanned.contact,
                    skills: scanned.skills,
                    projects: scanned.projects,
                    experience: scanned.experience
                }
            };
            const dir = path.dirname(PROFILE_PATH);
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(PROFILE_PATH, JSON.stringify(initial, null, 2), 'utf8');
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

server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.log(`[SPARSH Studio] Port ${PORT} is already in use by another instance. Using existing instance.`);
    } else {
        console.error('[SPARSH Studio] Server error:', err);
    }
});

if (require.main === module) {
    server.listen(PORT, () => {
        console.log('================================================================');
        console.log(' 🚀 SPARSH STUDIO // MATERIAL DESIGN 3 ENGINE RUNNING');
        console.log(` 🌐 Studio UI: http://localhost:${PORT}/studio.html`);
        console.log(` ⚡ Scanner API: http://localhost:${PORT}/api/scan-themes`);
        console.log(' 💾 Master Profile: data/profile.json');
        console.log('================================================================');
    });
}

module.exports = { scanThemePages, server };
