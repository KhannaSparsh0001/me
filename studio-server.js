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

function escapeHtml(str) {
    return (str || '').replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function generateTargetedResumeHtml(data) {
    const candidateName = data.name || "Sparsh Khanna";
    const roleTitle = data.roleTitle || "Software Developer";
    const roleMeta = data.roleMeta || "Systems & AI Engineer • Agentic Workflows • Edge Computing • Amritsar, Punjab, India";
    const summary = data.summary || "Software & Systems Developer specializing in high-performance architectures, autonomous AI workflows, and edge computing.";
    const contact = data.contact || {
        email: "khannasparsh0001@gmail.com",
        github: "https://github.com/KhannaSparsh0001",
        linkedin: "https://www.linkedin.com/in/khannasparsh/",
        lor: "https://drive.google.com/drive/folders/1dt9hjfUmlBzcIeVf16jTz26QtQQYuks-?usp=sharing"
    };

    const projects = data.projects || [];
    const skills = data.skills || [];

    const projectArticles = projects.map(p => `
                <article class="project-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">${escapeHtml(p.title)}</h3>
                            <span class="item-tech">${escapeHtml(p.tech || '')}</span>
                        </div>
                        <span class="item-date">${escapeHtml(p.year || '')}</span>
                    </div>
                    <ul class="bullet-list">
                        <li>${escapeHtml(p.description || '')}</li>
                        ${p.metrics ? `<li><strong>Benchmark / Metrics:</strong> ${escapeHtml(p.metrics)}</li>` : ''}
                        ${p.github ? `<li><strong>Repository:</strong> <a href="${escapeHtml(p.github)}" target="_blank" rel="noopener">GitHub Link</a></li>` : ''}
                    </ul>
                </article>
    `).join('\n');

    const skillsItems = skills.map(s => escapeHtml(s)).join(' &bull; ');

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${escapeHtml(candidateName)} | ${escapeHtml(roleTitle)}</title>
    <meta name="description" content="Technical resume of ${escapeHtml(candidateName)} targeting ${escapeHtml(roleTitle)}.">
    <link rel="icon" type="image/svg+xml" href="favicon.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="resume.css">
</head>
<body>

    <aside class="action-bar" aria-label="Resume Actions">
        <a href="docs/Sparsh_khanna_Resume_gndu-18.pdf" download="${escapeHtml(candidateName.replace(/\s+/g, '_'))}_Resume.pdf" class="btn-primary" title="Download Resume">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                <polyline points="7 10 12 15 17 10"/>
                <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            <span class="btn-text">Download</span>
        </a>
        <button type="button" onclick="window.print()" class="btn-secondary" title="Print this document">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 6 2 18 2 18 9"/>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
                <rect x="6" y="14" width="12" height="8"/>
            </svg>
            <span class="btn-text">Print</span>
        </button>
        <button type="button" id="theme-toggle" class="btn-ghost" aria-label="Toggle dark mode" onclick="document.body.classList.toggle('dark-mode')">
            <span id="theme-icon">◐</span>
        </button>
        <a href="index.html" class="btn-ghost" title="Back to Win95 Desktop">⊞ Desktop</a>
        <a href="studio.html" class="btn-ghost" title="Back to Studio">🛠 Studio</a>
    </aside>

    <div class="resume-wrapper">

        <header class="resume-header">
            <div class="header-main">
                <h1 class="candidate-name">${escapeHtml(candidateName)}</h1>
                <p class="candidate-title" style="color:var(--accent,#2563eb); font-weight:700;">${escapeHtml(roleTitle)}</p>
                <p class="candidate-meta">${escapeHtml(roleMeta)}</p>
            </div>
            <nav class="contact-links" aria-label="Candidate Contact Links">
                <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a>
                <span class="sep">&bull;</span>
                <a href="${escapeHtml(contact.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
                <span class="sep">&bull;</span>
                <a href="${escapeHtml(contact.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            </nav>
        </header>

        <main id="resume-content">

            <section class="resume-section" aria-labelledby="sec-summary">
                <h2 id="sec-summary" class="section-title">Targeted Role Summary</h2>
                <div class="section-body">
                    <p class="summary-text">${escapeHtml(summary)}</p>
                </div>
            </section>

            <section class="resume-section" aria-labelledby="sec-skills">
                <h2 id="sec-skills" class="section-title">Core Competencies &amp; Technical Skills</h2>
                <div class="section-body">
                    <p style="line-height:1.8; font-size:14px;">${skillsItems}</p>
                </div>
            </section>

            <section class="resume-section" aria-labelledby="sec-projects">
                <h2 id="sec-projects" class="section-title">Targeted Projects &amp; Case Studies (${projects.length})</h2>
                ${projectArticles}
            </section>

            <section class="resume-section" aria-labelledby="sec-experience">
                <h2 id="sec-experience" class="section-title">Experience &amp; Leadership</h2>
                <article class="experience-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">Generative AI Intern</h3>
                            <span class="item-org">PG Tech Solutions</span>
                        </div>
                        <span class="item-date">Nov 2025 &ndash; Present</span>
                    </div>
                    <ul class="bullet-list">
                        <li>Architecting production-grade Generative AI workflows with LangGraph and stateful RAG pipelines.</li>
                        <li>Integrating pgvector with Supabase and FastAPI backends for vector similarity search.</li>
                    </ul>
                </article>

                <article class="experience-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">Placement Head</h3>
                            <span class="item-org">Electronics Forum, Guru Nanak Dev University</span>
                        </div>
                        <span class="item-date">Apr 2024 &ndash; Present</span>
                    </div>
                    <ul class="bullet-list">
                        <li>Boosted placement drive throughput by <strong>200%</strong> across 10+ recruitment drives (TCS, KPMG, Nagarro).</li>
                        <li>Awarded an official <a href="${escapeHtml(contact.lor)}" target="_blank" rel="noopener"><strong>Letter of Recommendation (LOR)</strong></a> from the University Placement Office.</li>
                    </ul>
                </article>
            </section>

        </main>
    </div>

    <script src="shared/hydrator.js"></script>
</body>
</html>`;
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

    // API: POST /api/create-resume-page (Targeted Role Resume Generator)
    if (pathname === '/api/create-resume-page' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const reqData = JSON.parse(body);
                let rawName = (reqData.filename || 'resume-targeted.html').trim().toLowerCase();
                if (!rawName.endsWith('.html')) rawName += '.html';
                
                // Sanitize filename to avoid path traversal
                let safeName = path.basename(rawName).replace(/[^a-z0-9\-_.]/g, '');
                if (!safeName.startsWith('resume')) safeName = 'resume-' + safeName;

                const targetPath = path.join(ROOT_DIR, safeName);
                const generatedHTML = generateTargetedResumeHtml(reqData);
                fs.writeFileSync(targetPath, generatedHTML, 'utf8');

                console.log(`[SPARSH Studio] Successfully generated targeted resume: ${safeName}`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    status: 'success',
                    filename: safeName,
                    url: safeName
                }));
            } catch (err) {
                console.error('[SPARSH Studio] Error generating targeted resume:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // API: GET /api/resume-pages (Lists all generated resume pages in project root)
    if (pathname === '/api/resume-pages' && req.method === 'GET') {
        try {
            const files = fs.readdirSync(ROOT_DIR)
                .filter(f => f.startsWith('resume') && f.endsWith('.html'))
                .map(f => {
                    const stats = fs.statSync(path.join(ROOT_DIR, f));
                    return {
                        filename: f,
                        url: f,
                        size: stats.size,
                        modified: stats.mtime
                    };
                });
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(files));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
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
