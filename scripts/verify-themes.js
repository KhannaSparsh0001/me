const fs = require('fs');
const path = require('path');
const vm = require('vm');

let errors = 0;

// 1. Validate data/profile.json
try {
    const d = JSON.parse(fs.readFileSync('data/profile.json', 'utf8'));
    if (!d.profile || typeof d.profile !== 'object') throw new Error('Missing top-level profile object');
    console.log('✓ data/profile.json valid');
} catch (err) {
    console.error('✗ data/profile.json:', err.message);
    errors++;
}

// 2. Validate every root & theme HTML file
const htmlFiles = [
    'index.html',
    'resume.html',
    'newspaper.html',
    ...(fs.existsSync('theme') ? fs.readdirSync('theme').filter(f => f.endsWith('.html')).sort().map(f => `theme/${f}`) : [])
];

for (const f of htmlFiles) {
    if (!fs.existsSync(f)) continue;
    const html = fs.readFileSync(f, 'utf8');

    // Never allow <section> or <div> injected inside <head>
    const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || '';
    if (/<section\b|<div\b|theme-section-block/i.test(head)) {
        console.error(`✗ ${f}: forbidden <section>/<div>/theme-section-block found inside <head>`);
        errors++;
    }

    // Check inline <script> syntax
    const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)];
    for (const m of scripts) {
        if (!m[1].trim()) continue;
        try {
            new vm.Script(m[1], { filename: f });
        } catch (err) {
            console.error(`✗ ${f}: inline script syntax error: ${err.message}`);
            errors++;
        }
    }

    // Check data-theme & hydrator.js (resume.html is baked static HTML)
    if (f !== 'resume.html') {
        if (!/data-theme=["'][^"']+["']/i.test(html)) {
            console.error(`✗ ${f}: missing <html data-theme="...">`);
            errors++;
        }
        if (!/hydrator\.js/i.test(html)) {
            console.error(`✗ ${f}: missing shared/hydrator.js`);
            errors++;
        }
    }
}

if (errors > 0) {
    console.error(`\nVerification failed with ${errors} error(s).`);
    process.exit(1);
}
console.log(`✓ Verified ${htmlFiles.length} theme HTML files (clean <head>, valid scripts, hydrator contract).`);
