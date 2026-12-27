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

    // 2. Scan theme/modern-fintech.html (extracts 9 algorithmic orders / systems)
    const fintechPath = path.join(ROOT_DIR, 'theme', 'modern-fintech.html');
    if (fs.existsSync(fintechPath)) {
        summary.scannedFiles.push('theme/modern-fintech.html');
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

function renderRichMarkdown(text, inlineOnly = false) {
    if (!text) return '';
    const renderInline = (raw) => {
        const codeTokens = [];
        let safe = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
            const idx = codeTokens.length;
            codeTokens.push(`<code>${code}</code>`);
            return `\u0000CODE${idx}\u0000`;
        });
        safe = safe.replace(/(?<!!)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        safe = safe.replace(/&lt;u&gt;([\s\S]*?)&lt;\/u&gt;/gi, '<u>$1</u>');
        safe = safe.replace(/(?<!\*)\*([^*]+?)\*(?!\*)/g, '<em>$1</em>');
        safe = safe.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)]);
        return safe;
    };

    if (inlineOnly) return renderInline(text);

    const lines = String(text).replace(/\r\n/g, '\n').split('\n');
    const blocks = [];
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];
        if (!line.trim()) {
            i++;
            continue;
        }
        if (/^\s*[-*]\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
                items.push(`<li>${renderInline(lines[i].replace(/^\s*[-*]\s+/, ''))}</li>`);
                i++;
            }
            blocks.push(`<ul>${items.join('')}</ul>`);
            continue;
        }
        if (/^\s*\d+\.\s+/.test(line)) {
            const items = [];
            while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
                items.push(`<li>${renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>`);
                i++;
            }
            blocks.push(`<ol>${items.join('')}</ol>`);
            continue;
        }
        const paraLines = [];
        while (i < lines.length && lines[i].trim() && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) {
            paraLines.push(renderInline(lines[i]));
            i++;
        }
        blocks.push(`<p style="margin:0 0 6px 0;">${paraLines.join('<br>')}</p>`);
    }

    return blocks.join('');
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
                        <li>${renderRichMarkdown(p.description || '', true)}</li>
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
    <link rel="stylesheet" href="css/resume.css">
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
                ${(() => {
                    let profileJson = {};
                    try {
                        if (fs.existsSync(PROFILE_PATH)) {
                            profileJson = (JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8')) || {}).profile || {};
                        }
                    } catch (_) { }
                    const expList = Array.isArray(data.experience) ? data.experience : (Array.isArray(profileJson.experience) ? profileJson.experience : []);
                    const eduList = Array.isArray(data.education) ? data.education : (Array.isArray(profileJson.education) ? profileJson.education : []);
                    const achList = Array.isArray(data.achievements) ? data.achievements : (Array.isArray(profileJson.achievements) ? profileJson.achievements : []);
                    const expHtml = expList.map(ex => {
                        const org = ex.org || ex.company || '';
                        const bullets = Array.isArray(ex.bullets) && ex.bullets.length ? ex.bullets : (ex.summary ? [ex.summary] : []);
                        const linksLine = Array.isArray(ex.links) && ex.links.length
                            ? `<li><strong>Links:</strong> ${ex.links.filter(l => l && l.url).map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label || 'Document')}</a>`).join(' &bull; ')}</li>`
                            : '';
                        return `<article class="experience-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">${escapeHtml(ex.role || '')}</h3>
                            ${org ? `<span class="item-org">${escapeHtml(org)}</span>` : ''}
                        </div>
                        <span class="item-date">${escapeHtml(ex.period || '')}</span>
                    </div>
                    <ul class="bullet-list">
                        ${bullets.map(b => `<li>${renderRichMarkdown(b, true)}</li>`).join('\n                        ')}
                        ${linksLine}
                    </ul>
                </article>`;
                    }).join('\n');
                    return expHtml;
                })()}
            </section>
            ${(() => {
                let profileJson = {};
                try {
                    if (fs.existsSync(PROFILE_PATH)) {
                        profileJson = (JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8')) || {}).profile || {};
                    }
                } catch (_) { }
                const eduList = Array.isArray(data.education) ? data.education : (Array.isArray(profileJson.education) ? profileJson.education : []);
                const achList = Array.isArray(data.achievements) ? data.achievements : (Array.isArray(profileJson.achievements) ? profileJson.achievements : []);
                if (!eduList.length && !achList.length) return '';
                return `<section class="resume-section" aria-labelledby="sec-education"><h2 id="sec-education" class="section-title">Education &amp; Honors</h2>${eduList.map(ed => `<article class="education-item"><div class="item-header"><div class="item-role-org"><h3 class="item-role">${escapeHtml(ed.degree || '')}</h3><span class="item-org">${escapeHtml(ed.institution || '')}</span></div><span class="item-date">${escapeHtml(ed.period || '')}</span></div>${ed.score ? `<p class="edu-details">${escapeHtml(ed.score)}</p>` : ''}</article>`).join('')}${achList.length ? `<div class="honors-block"><h4 class="honors-subtitle">Honors &amp; Certifications</h4><ul class="bullet-list">${achList.map(ac => `<li><strong>${escapeHtml(ac.title || '')}:</strong> ${renderRichMarkdown(ac.detail || '', true)}</li>`).join('')}</ul></div>` : ''}</section>`;
            })()}

        </main>
    </div>

    <script src="shared/hydrator.js"></script>
</body>
</html>`;
}

const THEME_MAP = {
    win95: { name: '⊞ Win95 OS', file: 'index.html' },
    terminal: { name: '$ Linux Shell', file: 'theme/terminal.html' },
    fintech: { name: '▲ HFT Fintech', file: 'theme/modern-fintech.html' },
    space: { name: '✦ Space HUD', file: 'theme/space-theme.html' },
    newspaper: { name: '📰 Daily Commit', file: 'newspaper.html' },
    neural: { name: '🧠 Neural Brain', file: 'theme/neural.html' },
    arcade: { name: '🕹 1986 Arcade', file: 'theme/arcade.html' },
    hn: { name: 'Y Ask HN', file: 'theme/hacker-news.html' },
    studio: { name: '⬡ Isometric Studio', file: 'theme/isometric-studio.html' },
    codex: { name: '⚔ 16-Bit Obsidian RPG', file: 'theme/obsidian-codex.html' },
    resume: { name: '≡ Normal Resume', file: 'resume.html' },
    secret: { name: '*** BSOD Recovery', file: 'secret.html' },
    jyotish: { name: '♈ Jyotish / Astrology', file: 'theme/jyotish-ephemeris.html' },
    false_test: { name: '🧪 False Test Realm', file: 'theme/false-theme.html' }
};

function discoverThemeFiles() {
    const themeDir = path.join(ROOT_DIR, 'theme');
    const knownByFile = new Map();
    Object.keys(THEME_MAP).forEach(id => {
        knownByFile.set(THEME_MAP[id].file, { id, ...THEME_MAP[id] });
    });

    const discovered = [];
    Object.keys(THEME_MAP).forEach(id => {
        const info = THEME_MAP[id];
        if (fs.existsSync(path.join(ROOT_DIR, info.file))) {
            discovered.push({ id, name: info.name, file: info.file, discovered: false });
        }
    });

    if (fs.existsSync(themeDir)) {
        const files = fs.readdirSync(themeDir).filter(f => f.toLowerCase().endsWith('.html')).sort();
        for (const f of files) {
            const relFile = `theme/${f}`;
            if (knownByFile.has(relFile)) continue;

            const fullPath = path.join(themeDir, f);
            let html = '';
            try { html = fs.readFileSync(fullPath, 'utf8'); } catch (e) {}

            const metaId = html.match(/<meta\s+name=["']realm-id["']\s+content=["']([^"']+)["']/i)?.[1]?.trim();
            const metaName = html.match(/<meta\s+name=["']realm-name["']\s+content=["']([^"']+)["']/i)?.[1]?.trim();
            const metaIcon = html.match(/<meta\s+name=["']realm-icon["']\s+content=["']([^"']+)["']/i)?.[1]?.trim();
            const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim();

            const baseSlug = f.replace(/\.html$/i, '');
            let id = (metaId || baseSlug).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'custom_theme';
            while (THEME_MAP[id]) {
                id = `${id}_theme`;
            }

            const fallbackTitle = baseSlug
                .replace(/[-_]+/g, ' ')
                .replace(/\b\w/g, c => c.toUpperCase());
            let cleanTitle = titleMatch || '';
            if (cleanTitle) {
                cleanTitle = cleanTitle
                    .replace(/^SPARSH\s+KHANNA\s*(?:\/\/|[|—-])\s*/i, '')
                    .replace(/\s*(?:\/\/|[|—-])\s*SPARSH\s+KHANNA.*$/i, '')
                    .trim();
                // If the title is ALL CAPS, convert to readable Title Case while preserving common acronyms
                if (cleanTitle && cleanTitle === cleanTitle.toUpperCase() && /[A-Z]/.test(cleanTitle)) {
                    const acronyms = new Set(['EDA', 'PCB', 'HUD', 'AI', 'OS', 'UI', 'API', 'RPG', 'HN', 'HFT', '3D', '2D']);
                    cleanTitle = cleanTitle
                        .split(/\s+/)
                        .map(w => {
                            const stripped = w.replace(/[^A-Z0-9]/g, '');
                            if (acronyms.has(stripped)) return w;
                            return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
                        })
                        .join(' ');
                }
            }
            const rawName = metaName || cleanTitle || fallbackTitle;
            const icon = metaIcon || '◈';
            const displayName = /^[^\w\s]/.test(rawName) ? rawName : `${icon} ${rawName}`;

            THEME_MAP[id] = { name: displayName, file: relFile };
            knownByFile.set(relFile, { id, name: displayName, file: relFile });
            discovered.push({ id, name: displayName, file: relFile, discovered: true });
        }
    }

    return discovered;
}

function scanThemeSections() {
    discoverThemeFiles();
    const results = {};
    const ALL_KNOWN = ['identity', 'experience', 'projects', 'skills'];

    Object.keys(THEME_MAP).forEach(themeId => {
        const info = THEME_MAP[themeId];
        const filePath = path.join(ROOT_DIR, info.file);
        if (!fs.existsSync(filePath)) return;

        const html = fs.readFileSync(filePath, 'utf8');
        let detected = [];

        if (html.includes('window.onProfileHydrated') && html.includes('hydrator.js')) {
            detected = ['identity', 'experience', 'projects', 'skills'];
        } else {
            if (html.includes('data-profile="name"') || html.includes('candidate-name') || html.includes('data-section="identity"')) {
                detected.push('identity');
            }
            if (html.includes('data-profile-container="experience"') || html.includes('id="sec-experience"') || html.includes('experience-item') || html.includes('data-section="experience"')) {
                detected.push('experience');
            }
            if (html.includes('data-profile-container="projects"') || html.includes('id="sec-projects"') || html.includes('project-item') || html.includes('data-section="projects"')) {
                detected.push('projects');
            }
            if (html.includes('data-profile-container="skills"') || html.includes('id="sec-skills"') || html.includes('skill-items') || html.includes('skill-category') || html.includes('data-section="skills"')) {
                detected.push('skills');
            }
        }

        const missing = ALL_KNOWN.filter(s => !detected.includes(s));
        const customDetected = [];
        const customRe = /data-profile-container=["']custom:([a-z0-9_-]+)["']/gi;
        let cm;
        while ((cm = customRe.exec(html)) !== null) {
            const cid = cm[1].toLowerCase();
            if (!customDetected.includes(cid)) customDetected.push(cid);
            if (!detected.includes(cid)) detected.push(cid);
        }
        results[themeId] = {
            id: themeId,
            name: info.name,
            file: info.file,
            sections: detected,
            missing: missing,
            customSections: customDetected
        };
    });

    return results;
}

function saveUploadedImage({ scope, slug, filename, dataUrl }) {
    const ALLOWED_SCOPES = new Set(['identity', 'projects', 'experience', 'sections', 'misc']);
    const ALLOWED_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
    const MAX_BYTES = 8 * 1024 * 1024;

    const cleanScope = String(scope || 'misc').trim().toLowerCase();
    if (!ALLOWED_SCOPES.has(cleanScope)) {
        throw new Error(`Invalid upload scope: ${cleanScope}`);
    }

    const rawName = path.basename(String(filename || 'image.png'));
    const origExt = path.extname(rawName).toLowerCase();
    const match = String(dataUrl || '').match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) {
        throw new Error('Invalid image dataUrl payload.');
    }

    const mimeExt = match[1].toLowerCase() === 'jpeg' ? '.jpg' : `.${match[1].toLowerCase()}`;
    const ext = ALLOWED_EXTS.has(origExt) ? origExt : mimeExt;
    if (!ALLOWED_EXTS.has(ext)) {
        throw new Error(`Unsupported image extension: ${ext}`);
    }

    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (!buffer.length || buffer.length > MAX_BYTES) {
        throw new Error(`Image size out of bounds (max ${Math.round(MAX_BYTES / (1024 * 1024))} MB).`);
    }

    const baseSlug = rawName.slice(0, rawName.length - path.extname(rawName).length)
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'img';
    const uniqueName = `${baseSlug}-${Date.now().toString(36)}${ext}`;

    const needsSubfolder = cleanScope === 'projects' || cleanScope === 'experience' || cleanScope === 'sections';
    const cleanSlug = String(slug || 'default')
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'default';

    const relParts = needsSubfolder
        ? ['assets', 'uploads', cleanScope, cleanSlug, uniqueName]
        : ['assets', 'uploads', cleanScope, uniqueName];
    const relPath = relParts.join('/');
    const fullPath = path.resolve(ROOT_DIR, ...relParts);
    if (!fullPath.startsWith(path.resolve(ROOT_DIR, 'assets', 'uploads') + path.sep)) {
        throw new Error('Invalid upload target path.');
    }

    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, buffer);
    return { ok: true, src: relPath, bytes: buffer.length };
}

function injectThemeSection(themeId, rawSection, customTitle = '', scrollable = false) {
    const info = THEME_MAP[themeId];
    if (!info) throw new Error(`Unknown theme: ${themeId}`);
    const filePath = path.join(ROOT_DIR, info.file);
    if (!fs.existsSync(filePath)) throw new Error(`Theme file not found: ${info.file}`);

    const section = String(rawSection || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_').replace(/^_+|_+$/g, '');
    if (!section) throw new Error('Invalid section ID.');

    const CORE_SECTIONS = new Set(['identity', 'experience', 'projects', 'skills']);
    const isCustom = !CORE_SECTIONS.has(section);
    const containerAttr = isCustom ? `custom:${section}` : section;

    let html = fs.readFileSync(filePath, 'utf8');
    if (html.includes(`data-profile-container="${containerAttr}"`) || html.includes(`data-section="${section}"`)) {
        return { status: 'already_exists', file: info.file, section };
    }

    const titleMap = {
        experience: 'WORK EXPERIENCE & LEADERSHIP',
        projects: 'PROJECTS & CASE STUDIES',
        skills: 'TECHNICAL SKILLS',
        identity: 'IDENTITY & SUMMARY'
    };
    const title = escapeHtml(customTitle || titleMap[section] || section.replace(/[-_]+/g, ' ').toUpperCase());

    const scrollAttrs = scrollable ? ' data-scrollable="true" class="sparsh-scroll-box"' : '';
    let sectionMarkup = '';
    if (info.file === 'theme/false-theme.html') {
        sectionMarkup = `\n        <!-- Section: ${title} -->\n        <div class="card" data-section="${section}" id="sec-${section}">\n            <h3 style="color:var(--accent); font-size:14px; margin-bottom:12px;">${title}</h3>\n            <div data-profile-container="${containerAttr}"${scrollAttrs}>\n                <div style="padding:10px; border:1px solid #374151; border-radius:6px; opacity:0.75;">\n                    <span style="font-size:11px; color:#9ca3af;">[Status: Ready for Dynamic Sync]</span>\n                </div>\n            </div>\n        </div>\n`;
    } else {
        sectionMarkup = `\n        <section class="theme-section-block" data-section="${section}" id="sec-${section}">\n            <h3 class="section-title">${title}</h3>\n            <div data-profile-container="${containerAttr}"${scrollAttrs}></div>\n        </section>\n`;
    }

    const STUDIO_MARKER = '<!-- STUDIO:SECTIONS -->';
    if (html.includes(STUDIO_MARKER)) {
        html = html.replace(STUDIO_MARKER, `${sectionMarkup}\n    ${STUDIO_MARKER}`);
    } else if (html.includes('<div class="nav-links">') && info.file === 'theme/false-theme.html') {
        html = html.replace('<div class="nav-links">', `${sectionMarkup}        <div class="nav-links">`);
    } else {
        throw new Error(`Theme '${info.file}' has no ${STUDIO_MARKER} marker. Refusing blind HTML injection to keep layout safe.`);
    }

    fs.writeFileSync(filePath, html, 'utf8');
    return { status: 'injected', file: info.file, section };
}

function replaceBalancedDivByAttr(html, attrSnippet, newInnerHtml) {
    const attrIdx = html.indexOf(attrSnippet);
    if (attrIdx === -1) return { html, changed: false };
    const openStart = html.lastIndexOf('<div', attrIdx);
    if (openStart === -1) return { html, changed: false };
    const openEnd = html.indexOf('>', attrIdx);
    if (openEnd === -1) return { html, changed: false };

    let depth = 1;
    let cursor = openEnd + 1;
    const tagRe = /<\/?div\b[^>]*>/gi;
    tagRe.lastIndex = cursor;
    let m;
    let closeStart = -1;
    while ((m = tagRe.exec(html)) !== null) {
        if (/^<\/div/i.test(m[0])) {
            depth--;
            if (depth === 0) {
                closeStart = m.index;
                break;
            }
        } else if (!/\/>$/.test(m[0])) {
            depth++;
        }
    }
    if (closeStart === -1) return { html, changed: false };

    const updated = html.slice(0, openEnd + 1) + newInnerHtml + html.slice(closeStart);
    return { html: updated, changed: updated !== html };
}

function bakeThemeHtmlFiles(profileData, targetThemes = [], passedThemeConfigs = null) {
    const altered = [];
    if (!profileData) return altered;
    const rawP = profileData;
    const matchesTheme = (item, themeId) => {
        if (!item || !Array.isArray(item.targetThemes) || !item.targetThemes.length || item.targetThemes.includes('all')) return true;
        return item.targetThemes.includes(themeId);
    };

    targetThemes.forEach(themeId => {
        const info = THEME_MAP[themeId];
        if (!info || !info.file) return;
        // Hydration-first architecture: only statically bake resume.html (ATS/print/PDF).
        // Interactive themes read data/profile.json live via shared/hydrator.js without rewriting their HTML on disk.
        if (info.file !== 'resume.html') return;
        const filePath = path.join(ROOT_DIR, info.file);
        if (!fs.existsSync(filePath)) return;

        const p = (rawP.themeOverrides && rawP.themeOverrides.resume)
            ? { ...rawP, ...rawP.themeOverrides.resume }
            : rawP;

        const beforeHtml = fs.readFileSync(filePath, 'utf8');
        let html = beforeHtml;

        if (info.file === 'resume.html') {
            // 1. Candidate Name
            if (p.name) {
                html = html.replace(/<h1 class="candidate-name">[\s\S]*?<\/h1>/i, `<h1 class="candidate-name">${escapeHtml(p.name)}</h1>`);
            }
            // 2. Candidate Title
            if (p.title) {
                html = html.replace(/<p class="candidate-title">[\s\S]*?<\/p>/i, `<p class="candidate-title">${escapeHtml(p.title)}</p>`);
            }
            // 3. Candidate Meta / Tagline
            if (p.tagline) {
                html = html.replace(/<p class="candidate-meta">[\s\S]*?<\/p>/i, `<p class="candidate-meta">${escapeHtml(p.tagline)}</p>`);
            }
            // 4. Contact links
            if (p.contact) {
                const links = [];
                if (p.contact.email) links.push(`<a href="mailto:${escapeHtml(p.contact.email)}">${escapeHtml(p.contact.email)}</a>`);
                if (p.contact.github) links.push(`<a href="${escapeHtml(p.contact.github)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.contact.github.replace(/^https?:\/\//, ''))}</a>`);
                if (p.contact.linkedin) links.push(`<a href="${escapeHtml(p.contact.linkedin)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.contact.linkedin.replace(/^https?:\/\//, ''))}</a>`);
                if (p.contact.extraLinks && Array.isArray(p.contact.extraLinks)) {
                    p.contact.extraLinks.filter(ex => ex && ex.label && ex.url && matchesTheme(ex, 'resume')).forEach(ex => {
                        links.push(`<a href="${escapeHtml(ex.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(ex.label)}</a>`);
                    });
                } else if (p.contact.lor) {
                    links.push(`<a href="${escapeHtml(p.contact.lor)}" target="_blank" rel="noopener noreferrer">Placement LOR</a>`);
                }
                const navLinksHtml = links.join('\n                <span class="sep">&bull;</span>\n                ');
                html = html.replace(/<nav class="contact-links"[^>]*>[\s\S]*?<\/nav>/i, `<nav class="contact-links" aria-label="Candidate Contact Links">\n                ${navLinksHtml}\n            </nav>`);
            }
            // 5. Projects in resume.html
            if (p.projects && p.projects.length) {
                const matchingProjects = p.projects.filter(proj => {
                    if (!proj.targetThemes || !proj.targetThemes.length || proj.targetThemes.includes('all')) return true;
                    return proj.targetThemes.includes('resume');
                });
                const projectArticles = matchingProjects.map(proj => {
                    const bullets = (proj.bullets && proj.bullets.length) ? proj.bullets : [proj.description];
                    const bulletItems = bullets.map(b => `<li>${renderRichMarkdown(b, true)}</li>`).join('\n                        ');
                    const extraLinks = Array.isArray(proj.links)
                        ? proj.links.filter(l => l && l.url && l.url !== proj.github)
                        : [];
                    const extraLinksHtml = extraLinks.length
                        ? `<li><strong>Links:</strong> ${extraLinks.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label || 'Link')}</a>`).join(' &bull; ')}</li>`
                        : '';
                    return `
                <article class="project-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">${escapeHtml(proj.title)}</h3>
                            <span class="item-tech">${escapeHtml(proj.tech || '')}</span>
                        </div>
                        <span class="item-date">${escapeHtml(proj.year || '')}</span>
                    </div>
                    <ul class="bullet-list">
                        ${bulletItems}
                        ${proj.metrics ? `<li><strong>Benchmark / Metrics:</strong> ${escapeHtml(proj.metrics)}</li>` : ''}
                        ${proj.github ? `<li><strong>Repository:</strong> <a href="${escapeHtml(proj.github)}" target="_blank" rel="noopener">GitHub Link</a></li>` : ''}
                        ${extraLinksHtml}
                    </ul>
                </article>`;
                }).join('\n');

                html = html.replace(
                    /(<section class="resume-section" aria-labelledby="sec-projects">[\s\S]*?<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*?)(<\/section>)/i,
                    `$1\n${projectArticles}\n            $3`
                );
            }
            // 6. Work Experience in resume.html
            if (Array.isArray(p.experience) && p.experience.length) {
                const matchingExp = p.experience.filter(exp => {
                    if (!exp.targetThemes || !exp.targetThemes.length || exp.targetThemes.includes('all')) return true;
                    return exp.targetThemes.includes('resume');
                });
                const expArticles = matchingExp.map(exp => {
                    const orgLabel = exp.org || exp.company || '';
                    const bullets = Array.isArray(exp.bullets) && exp.bullets.length ? exp.bullets : (exp.summary ? [exp.summary] : []);
                    const bulletItems = bullets.map(b => `<li>${renderRichMarkdown(b, true)}</li>`).join('\n                        ');
                    const extraLinks = Array.isArray(exp.links) ? exp.links.filter(l => l && l.url) : [];
                    const linksLine = extraLinks.length
                        ? `<li><strong>Links:</strong> ${extraLinks.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label || 'Document')}</a>`).join(' &bull; ')}</li>`
                        : '';
                    return `
                <article class="experience-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">${escapeHtml(exp.role || '')}</h3>
                            ${orgLabel ? `<span class="item-org">${escapeHtml(orgLabel)}</span>` : ''}
                        </div>
                        <span class="item-date">${escapeHtml(exp.period || '')}</span>
                    </div>
                    <ul class="bullet-list">
                        ${bulletItems}
                        ${linksLine}
                    </ul>
                </article>`;
                }).join('\n');

                html = html.replace(
                    /(<section class="resume-section" aria-labelledby="sec-experience">[\s\S]*?<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*?)(<\/section>)/i,
                    `$1\n${expArticles}\n            $3`
                );
            }
            // 7. Active Skills in resume.html (grouped by category headers, respecting stashedSkills)
            const stashedSet = new Set((Array.isArray(p.stashedSkills) ? p.stashedSkills : []).map(s => String(s).trim().toLowerCase()));
            let skillsBlock = '';
            if (Array.isArray(p.skills) && p.skills.length) {
                skillsBlock = p.skills.map(group => {
                    if (!group || !Array.isArray(group.items)) return '';
                    const visible = group.items.filter(s => s && !stashedSet.has(String(s).trim().toLowerCase()));
                    if (!visible.length) return '';
                    return `\n                    <div class="skill-category">\n                        <span class="skill-label">${escapeHtml(group.category || 'Core Stack')}</span>\n                        <p class="skill-items">${escapeHtml(visible.join(', '))}</p>\n                    </div>`;
                }).filter(Boolean).join('');
            }
            if (!skillsBlock && Array.isArray(p.skillsList) && p.skillsList.length) {
                const activeSkills = p.skillsList.filter(s => s && !stashedSet.has(String(s).trim().toLowerCase()));
                if (activeSkills.length) {
                    skillsBlock = `\n                    <div class="skill-category">\n                        <span class="skill-label">Core Stack</span>\n                        <p class="skill-items">${escapeHtml(activeSkills.join(', '))}</p>\n                    </div>\n                `;
                }
            }
            if (skillsBlock) {
                const skillsGridRep = replaceBalancedDivByAttr(html, 'class="skills-grid"', `${skillsBlock}\n                `);
                if (skillsGridRep.changed) html = skillsGridRep.html;
            }
            // 8. Education & Achievements in resume.html
            const matchingEdu = Array.isArray(p.education) ? p.education.filter(ed => matchesTheme(ed, 'resume')) : [];
            const matchingAch = Array.isArray(p.achievements) ? p.achievements.filter(ac => matchesTheme(ac, 'resume')) : [];
            if (matchingEdu.length || matchingAch.length) {
                const eduArticles = matchingEdu.map(ed => `
                <article class="education-item">
                    <div class="item-header">
                        <div class="item-role-org">
                            <h3 class="item-role">${escapeHtml(ed.degree || '')}</h3>
                            <span class="item-org">${escapeHtml(ed.institution || '')}</span>
                        </div>
                        <span class="item-date">${escapeHtml(ed.period || '')}</span>
                    </div>
                    ${ed.score ? `<p class="edu-details">${escapeHtml(ed.score)}</p>` : ''}
                </article>`).join('\n');

                const achBlock = matchingAch.length ? `
                <div class="honors-block">
                    <h4 class="honors-subtitle">Honors &amp; Certifications</h4>
                    <ul class="bullet-list">
                        ${matchingAch.map(ac => `<li><strong>${escapeHtml(ac.title || '')}:</strong> ${renderRichMarkdown(ac.detail || '', true)}</li>`).join('\n                        ')}
                    </ul>
                </div>` : '';

                html = html.replace(
                    /(<section class="resume-section" aria-labelledby="sec-education">[\s\S]*?<h2[^>]*>[\s\S]*?<\/h2>)([\s\S]*?)(<\/section>)/i,
                    `$1\n${eduArticles}\n${achBlock}\n            $3`
                );
            }
            // 9. Honor hiddenSections for resume.html
            const resumeHidden = (passedThemeConfigs && passedThemeConfigs.resume && Array.isArray(passedThemeConfigs.resume.hiddenSections))
                ? passedThemeConfigs.resume.hiddenSections
                : [];
            ['identity', 'skills', 'experience', 'projects', 'education'].forEach(secKey => {
                const secRe = new RegExp(`(<section\\s+class="resume-section"[^>]*aria-labelledby="sec-${secKey}")([^>]*)(>)`, 'i');
                if (resumeHidden.includes(secKey)) {
                    html = html.replace(secRe, (_, a, b, c) => b.includes('hidden') ? `${a}${b}${c}` : `${a}${b} hidden style="display:none;"${c}`);
                } else {
                    html = html.replace(secRe, (_, a, b, c) => `${a}${b.replace(/\s*hidden/gi, '').replace(/\s*style="display:none;"/gi, '')}${c}`);
                }
            });
        } else if (info.file === 'theme/false-theme.html') {
            // False theme testing realm (Card Dialect)
            if (p.name) {
                html = html.replace(/<h2 data-profile="name"[^>]*>[\s\S]*?<\/h2>/i, `<h2 data-profile="name" style="font-size:24px; color:#fff;">${escapeHtml(p.name)}</h2>`);
            }
            if (p.title) {
                html = html.replace(/<p data-profile="title"[^>]*>[\s\S]*?<\/p>/i, `<p data-profile="title" style="color:#9ca3af; font-size:14px; margin:4px 0 10px 0;">${escapeHtml(p.title)}</p>`);
            }
            if (p.summary) {
                html = html.replace(/<p data-profile="summary"[^>]*>[\s\S]*?<\/p>/i, `<p data-profile="summary" style="font-size:13px; line-height:1.5; color:#d1d5db;">${escapeHtml(p.summary)}</p>`);
            }
            if (p.contact && p.contact.email) {
                html = html.replace(/<span data-profile="email">[\s\S]*?<\/span>/i, `<span data-profile="email">${escapeHtml(p.contact.email)}</span>`);
            }
            if (p.location) {
                html = html.replace(/<span data-profile="location">[\s\S]*?<\/span>/i, `<span data-profile="location">${escapeHtml(p.location)}</span>`);
            }

            // Bake Experience Roles into false-theme.html
            if (p.experience && p.experience.length) {
                const matchingExp = p.experience.filter(exp => {
                    if (!exp.targetThemes || !exp.targetThemes.length || exp.targetThemes.includes('all')) return true;
                    return exp.targetThemes.includes('false_test');
                });
                const expCards = matchingExp.map(exp => `
                <div style="padding:12px; border:1px solid #374151; border-radius:6px; margin-bottom:10px; background:#1f2937;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
                        <h4 style="color:#f59e0b; margin:0; font-size:15px;">${escapeHtml(exp.role)} &bull; ${escapeHtml(exp.org)}</h4>
                        <span style="font-size:11px; color:#9ca3af;">${escapeHtml(exp.period || '')}</span>
                    </div>
                    <ul style="margin:6px 0 0 16px; padding:0; font-size:12px; color:#d1d5db; line-height:1.4;">
                        ${(exp.bullets || []).map(b => `<li>${renderRichMarkdown(b, true)}</li>`).join('\n                        ')}
                    </ul>
                    ${(exp.links && exp.links.length) ? `
                    <div style="margin-top:8px; display:flex; gap:10px; flex-wrap:wrap;">
                        ${exp.links.map(l => `<a href="${escapeHtml(l.url)}" target="_blank" style="color:#60a5fa; font-size:11px; text-decoration:underline;">🔗 ${escapeHtml(l.label || 'Document')}</a>`).join('')}
                    </div>` : ''}
                </div>`).join('\n');

                if (html.includes('data-profile-container="experience"')) {
                    const rep = replaceBalancedDivByAttr(html, 'data-profile-container="experience"', `\n${expCards}\n            `);
                    html = rep.html;
                }
            }

            // Bake Projects into false-theme.html
            if (p.projects && p.projects.length) {
                const matchingProjects = p.projects.filter(proj => {
                    if (!proj.targetThemes || !proj.targetThemes.length || proj.targetThemes.includes('all')) return true;
                    return proj.targetThemes.includes('false_test');
                });
                const projCards = matchingProjects.map(proj => `
                <div style="padding:12px; border:1px solid #374151; border-radius:6px; margin-bottom:10px; background:#1f2937;">
                    <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:4px;">
                        <h4 style="color:#f59e0b; margin:0; font-size:15px;">${escapeHtml(proj.title)}</h4>
                        <span style="font-size:11px; color:#9ca3af;">${escapeHtml(proj.year || '')}</span>
                    </div>
                    <div style="font-size:12px; color:#38bdf8; margin-bottom:6px;">${escapeHtml(proj.tech || '')}</div>
                    <div style="font-size:12px; margin:0 0 6px 0; color:#d1d5db; line-height:1.4;">${renderRichMarkdown(proj.description || '')}</div>
                    ${proj.metrics ? `<div style="font-size:11px; color:#34d399; margin-bottom:6px;">⚡ ${escapeHtml(proj.metrics)}</div>` : ''}
                    <div style="font-size:11px; display:flex; gap:10px;">
                        ${proj.github ? `<a href="${escapeHtml(proj.github)}" target="_blank" style="color:#60a5fa;">GitHub &rarr;</a>` : ''}
                        ${(proj.links || []).filter(l => l.label !== 'GitHub').map(l => `<a href="${escapeHtml(l.url)}" target="_blank" style="color:#34d399;">${escapeHtml(l.label)} &rarr;</a>`).join('')}
                    </div>
                </div>`).join('\n');

                if (html.includes('data-profile-container="projects"')) {
                    const rep = replaceBalancedDivByAttr(html, 'data-profile-container="projects"', `\n${projCards}\n            `);
                    html = rep.html;
                }
            }

            // Bake Skills into false-theme.html
            if (p.skillsList && p.skillsList.length) {
                const skillPills = p.skillsList.map(s => `<span class="info-pill">${escapeHtml(s)} ✓</span>`).join(' ');
                if (html.includes('data-profile-container="skills"')) {
                    const rep = replaceBalancedDivByAttr(html, 'data-profile-container="skills"', `\n                ${skillPills}\n            `);
                    html = rep.html;
                }
            }

            // Apply Section Order if configured (top-level state.themeConfigs with fallback to p.themeConfigs)
            const themeConfigs = passedThemeConfigs || p.themeConfigs || {};
            if (themeConfigs['false_test'] && Array.isArray(themeConfigs['false_test'].sectionOrder)) {
                const order = themeConfigs['false_test'].sectionOrder;
                const cards = {};
                const regex = /<!-- Section: ([^\n]+) -->\s*<div class="card" data-section="([^"]+)"[\s\S]*?(?=(?:<!-- Section:|<div class="nav-links">))/g;
                let m;
                let firstIndex = -1;
                let lastIndex = -1;
                while ((m = regex.exec(html)) !== null) {
                    cards[m[2]] = m[0].trim();
                    if (firstIndex === -1) firstIndex = m.index;
                    lastIndex = regex.lastIndex;
                }
                if (firstIndex !== -1 && lastIndex !== -1) {
                    const reordered = order.filter(s => cards[s]).map(s => cards[s]).join('\n\n        ');
                    html = html.slice(0, firstIndex) + reordered + '\n\n        ' + html.slice(lastIndex);
                }
            }
        } else {
            // General theme files with data-profile tags
            if (p.name) {
                html = html.replace(/(<[^>]+data-profile="name"[^>]*>)([\s\S]*?)(<\/[^>]+>)/gi, `$1${escapeHtml(p.name)}$3`);
            }
            if (p.title) {
                html = html.replace(/(<[^>]+data-profile="title"[^>]*>)([\s\S]*?)(<\/[^>]+>)/gi, `$1${escapeHtml(p.title)}$3`);
            }
            if (p.tagline) {
                html = html.replace(/(<[^>]+data-profile="tagline"[^>]*>)([\s\S]*?)(<\/[^>]+>)/gi, `$1${escapeHtml(p.tagline)}$3`);
            }
        }

        // Realm Switcher Non-destructive Comment-Out Baking
        if (p.realmSwitcher && Array.isArray(p.realmSwitcher.items) && info.file !== 'index.html' && info.file !== 'resume.html') {
            const switcherItems = p.realmSwitcher.items;
            const optionsHtml = switcherItems.map(it => {
                const isCurrent = info.file.toLowerCase() === it.file.toLowerCase();
                if (it.enabled !== false) {
                    return `    <option value="${escapeHtml(it.file)}"${isCurrent ? ' selected' : ''}>${escapeHtml(it.name)}${isCurrent ? ' (Current)' : ''}</option>`;
                } else {
                    return `    <!-- <option value="${escapeHtml(it.file)}" disabled>(Disabled in Studio) ${escapeHtml(it.name)}</option> -->`;
                }
            }).join('\n');

            if (html.includes('class="sparsh-realm-select"') || html.includes('id="sparsh-realm-select"')) {
                html = html.replace(
                    /(<select[^>]*(?:class="sparsh-realm-select"|id="sparsh-realm-select")[^>]*>)([\s\S]*?)(<\/select>)/i,
                    `$1\n${optionsHtml}\n</select>`
                );
            }
        }

        if (html !== beforeHtml) {
            fs.writeFileSync(filePath, html, 'utf8');
            altered.push(info.file);
            console.log(`[SPARSH Studio] Baked changes into theme file: ${info.file}`);
        }
    });

    return altered;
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

    // API: GET /api/scan-theme-sections (Inspects section presence across all themes)
    if (pathname === '/api/scan-theme-sections' && req.method === 'GET') {
        try {
            const sections = scanThemeSections();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(sections, null, 2));
        } catch (err) {
            console.error('[Section Scanner Error]', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: GET /api/discover-themes (Lists all themes including newly dropped theme/*.html files)
    if (pathname === '/api/discover-themes' && req.method === 'GET') {
        try {
            const themes = discoverThemeFiles();
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ themes }, null, 2));
        } catch (err) {
            console.error('[Theme Discovery Error]', err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: POST /api/inject-theme-section (Safely injects missing container into theme)
    if (pathname === '/api/inject-theme-section' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const { themeId, section, title, scrollable } = JSON.parse(body);
                const result = injectThemeSection(themeId, section, title || '', Boolean(scrollable));
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } catch (err) {
                console.error('[Section Inject Error]', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    function resolveThemeFilePath(reqFile) {
        const normalized = String(reqFile || '').replace(/\\/g, '/').trim();
        if (!/^([a-z0-9_-]+\.html|theme\/[a-z0-9_-]+\.html)$/i.test(normalized)) return null;
        const fullPath = path.resolve(ROOT_DIR, normalized);
        if (!fullPath.startsWith(path.resolve(ROOT_DIR) + path.sep)) return null;
        if (!fs.existsSync(fullPath)) return null;
        return { safeRel: normalized, fullPath };
    }

    // API: GET /api/theme-file?file=<name>.html (Read single theme file + extracted CSS tokens)
    if (pathname === '/api/theme-file' && req.method === 'GET') {
        try {
            const reqFile = parsedUrl.searchParams.get('file') || '';
            const resolved = resolveThemeFilePath(reqFile);
            if (!resolved) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid or missing theme HTML file.' }));
                return;
            }
            const html = fs.readFileSync(resolved.fullPath, 'utf8');
            const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
            const title = titleMatch ? titleMatch[1].trim() : '';

            const cssVars = [];
            const rootMatch = html.match(/:root\s*\{([\s\S]*?)\}/i);
            if (rootMatch) {
                const varRegex = /(--[a-zA-Z0-9_-]+)\s*:\s*([^;]+);/g;
                let m;
                while ((m = varRegex.exec(rootMatch[1])) !== null) {
                    cssVars.push({ name: m[1].trim(), value: m[2].trim() });
                }
            }

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ file: resolved.safeRel, title, html, cssVars }));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: POST /api/theme-file (Save single theme file edits to disk)
    if (pathname === '/api/theme-file' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const payload = JSON.parse(body || '{}');
                const resolved = resolveThemeFilePath(payload.file || '');
                if (!resolved) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid or missing target theme HTML file.' }));
                    return;
                }
                if (typeof payload.html !== 'string' || !payload.html.trim()) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Missing HTML content.' }));
                    return;
                }
                fs.writeFileSync(resolved.fullPath, payload.html, 'utf8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true, file: resolved.safeRel, bytes: Buffer.byteLength(payload.html, 'utf8') }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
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

    // API: POST /api/implement (Review and selectively bake changes into target themes)
    if (pathname === '/api/implement' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const reqData = JSON.parse(body);
                const profilePayload = reqData.state || reqData;
                const targetThemes = reqData.targetThemes || profilePayload.activeThemes || [];
                const shouldBake = reqData.bakeHtml !== false;

                // 1. Update data/profile.json
                profilePayload.activeThemes = targetThemes;
                const dir = path.dirname(PROFILE_PATH);
                if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
                fs.writeFileSync(PROFILE_PATH, JSON.stringify(profilePayload, null, 2), 'utf8');

                // 2. Selectively bake into the target theme HTML files directly on disk
                let alteredFiles = [];
                if (shouldBake) {
                    alteredFiles = bakeThemeHtmlFiles(profilePayload.profile, targetThemes, profilePayload.themeConfigs || {});
                }

                console.log(`[SPARSH Studio] Implemented changes. Altered ${alteredFiles.length} theme files.`);

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    status: 'success',
                    targetThemes: targetThemes,
                    alteredFiles: alteredFiles,
                    timestamp: new Date().toISOString()
                }));
            } catch (err) {
                console.error('[SPARSH Studio] Implement error:', err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // API: POST /api/profile
    if (pathname === '/api/profile' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const parsed = JSON.parse(body);
                const skipBake = parsedUrl.searchParams.get('bake') === '0' || parsed.skipBake === true;
                delete parsed.skipBake;
                const dir = path.dirname(PROFILE_PATH);
                if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

                fs.writeFileSync(PROFILE_PATH, JSON.stringify(parsed, null, 2), 'utf8');
                console.log(`[SPARSH Studio] profile.json updated successfully at ${new Date().toLocaleTimeString()}`);

                let alteredFiles = [];
                if (!skipBake && parsed.activeThemes && parsed.activeThemes.length) {
                    alteredFiles = bakeThemeHtmlFiles(parsed.profile, parsed.activeThemes, parsed.themeConfigs || {});
                }

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({
                    status: 'success',
                    alteredFiles: alteredFiles,
                    timestamp: new Date().toISOString()
                }));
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

    const SNAPSHOTS_DIR = path.join(ROOT_DIR, 'data', 'snapshots');
    const SNAPSHOTS_INDEX_PATH = path.join(SNAPSHOTS_DIR, 'index.json');

    function readSnapshotsIndex() {
        try {
            if (!fs.existsSync(SNAPSHOTS_INDEX_PATH)) return {};
            return JSON.parse(fs.readFileSync(SNAPSHOTS_INDEX_PATH, 'utf8')) || {};
        } catch (_) {
            return {};
        }
    }

    function writeSnapshotMeta(filename, meta) {
        fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
        const idx = readSnapshotsIndex();
        idx[filename] = meta;
        fs.writeFileSync(SNAPSHOTS_INDEX_PATH, JSON.stringify(idx, null, 2) + '\n', 'utf8');
    }

    function createProfileSnapshot(customName = '', description = '') {
        fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
        if (!fs.existsSync(PROFILE_PATH)) return null;
        const stamp = new Date().toISOString().replace(/[:.]/g, '-');
        const slug = String(customName || '').trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
        const filename = slug ? `${slug}-${stamp}.json` : `profile-${stamp}.json`;
        const dest = path.join(SNAPSHOTS_DIR, filename);
        fs.copyFileSync(PROFILE_PATH, dest);
        const st = fs.statSync(dest);
        writeSnapshotMeta(filename, {
            name: String(customName || '').trim() || filename.replace(/\.json$/, ''),
            description: String(description || '').trim(),
            createdAt: st.mtime
        });
        return { filename, createdAt: st.mtime, size: st.size };
    }

    // API: GET /api/snapshots (Lists saved profile snapshots in data/snapshots/)
    if (pathname === '/api/snapshots' && req.method === 'GET') {
        try {
            if (!fs.existsSync(SNAPSHOTS_DIR)) {
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify([]));
                return;
            }
            const metaIdx = readSnapshotsIndex();
            const files = fs.readdirSync(SNAPSHOTS_DIR)
                .filter(f => f.endsWith('.json') && f !== 'index.json')
                .map(f => {
                    const st = fs.statSync(path.join(SNAPSHOTS_DIR, f));
                    const meta = metaIdx[f] || {};
                    return {
                        filename: f,
                        name: meta.name || f.replace(/\.json$/, ''),
                        description: meta.description || '',
                        createdAt: st.mtime,
                        size: st.size
                    };
                })
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(files));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: POST /api/save-snapshot (Saves a named + described snapshot from Studio Quit/Beacon)
    if (pathname === '/api/save-snapshot' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const payload = JSON.parse(body || '{}');
                const snapState = payload.state;
                if (!snapState || !snapState.profile) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid state payload.' }));
                    return;
                }
                fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
                const stamp = new Date().toISOString().replace(/[:.]/g, '-');
                const rawName = String(payload.name || '').trim();
                const slug = rawName.toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
                const filename = slug ? `${slug}-${stamp}.json` : `profile-${stamp}.json`;
                const dest = path.join(SNAPSHOTS_DIR, filename);
                fs.writeFileSync(dest, JSON.stringify(snapState, null, 2) + '\n', 'utf8');
                const st = fs.statSync(dest);
                const meta = {
                    name: rawName || filename.replace(/\.json$/, ''),
                    description: String(payload.description || '').trim(),
                    createdAt: st.mtime
                };
                writeSnapshotMeta(filename, meta);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true, snapshot: { filename, ...meta, size: st.size } }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // API: POST /api/reset-profile (Saves snapshot, clears collections, and re-bakes resume.html)
    if (pathname === '/api/reset-profile' && req.method === 'POST') {
        try {
            const current = fs.existsSync(PROFILE_PATH)
                ? JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'))
                : {};
            const snapshot = createProfileSnapshot();
            const currProfile = current.profile || {};
            const cleanBaseline = {
                activeThemes: Array.isArray(current.activeThemes) ? current.activeThemes : [],
                profile: {
                    name: currProfile.name || 'Sparsh Khanna',
                    title: currProfile.title || 'Software Developer',
                    tagline: currProfile.tagline || '',
                    location: currProfile.location || '',
                    summary: '',
                    avatar: currProfile.avatar || 'pfp.png',
                    themeOverrides: {},
                    contact: currProfile.contact || { email: '', github: '', linkedin: '', lor: '', extraLinks: [] },
                    skills: [],
                    skillsList: [],
                    stashedSkills: [],
                    projects: [],
                    experience: [],
                    education: [],
                    achievements: [],
                    customSections: []
                },
                themeConfigs: current.themeConfigs || {},
                realmSwitcher: current.realmSwitcher || { enabled: true, items: [] }
            };
            fs.writeFileSync(PROFILE_PATH, JSON.stringify(cleanBaseline, null, 2) + '\n', 'utf8');
            try {
                bakeThemeHtmlFiles(cleanBaseline, cleanBaseline.activeThemes, cleanBaseline.themeConfigs);
            } catch (bakeErr) {
                console.warn('[SPARSH Studio] Reset bake warning:', bakeErr.message);
            }
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ ok: true, snapshot, state: cleanBaseline }));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: err.message }));
        }
        return;
    }

    // API: POST /api/restore-snapshot (Safely snapshots current state and restores selected snapshot)
    if (pathname === '/api/restore-snapshot' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => { body += chunk; });
        req.on('end', () => {
            try {
                const { filename } = JSON.parse(body || '{}');
                if (!filename || !/^[a-zA-Z0-9._-]+\.json$/.test(filename) || filename.includes('..')) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid snapshot filename.' }));
                    return;
                }
                const targetPath = path.join(SNAPSHOTS_DIR, filename);
                if (!fs.existsSync(targetPath)) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Snapshot not found.' }));
                    return;
                }
                createProfileSnapshot();
                const restored = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
                fs.writeFileSync(PROFILE_PATH, JSON.stringify(restored, null, 2) + '\n', 'utf8');
                try {
                    bakeThemeHtmlFiles(restored, restored.activeThemes || [], restored.themeConfigs || {});
                } catch (bakeErr) {
                    console.warn('[SPARSH Studio] Restore bake warning:', bakeErr.message);
                }
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ ok: true, state: restored }));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: err.message }));
            }
        });
        return;
    }

    // API: POST /api/upload-image (Stores uploaded images under assets/uploads/<scope>/...)
    if (pathname === '/api/upload-image' && req.method === 'POST') {
        let body = '';
        let aborted = false;
        req.on('data', chunk => {
            body += chunk;
            if (body.length > 12 * 1024 * 1024) {
                aborted = true;
                res.writeHead(413, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Upload payload too large (max 8 MB image).' }));
                req.destroy();
            }
        });
        req.on('end', () => {
            if (aborted) return;
            try {
                const payload = JSON.parse(body || '{}');
                const result = saveUploadedImage(payload);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(result));
            } catch (err) {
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

module.exports = { scanThemePages, bakeThemeHtmlFiles, scanThemeSections, injectThemeSection, saveUploadedImage, server };
