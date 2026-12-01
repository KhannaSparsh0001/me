/**
 * Fetches public GitHub activity for KhannaSparsh0001 and writes data/github-activity.json.
 * Zero external dependencies (uses Node 18+ built-in fetch).
 * Used both locally (`node scripts/fetch-github-activity.js`) and by GitHub Actions.
 */

const fs = require('fs');
const path = require('path');

const USERNAME = process.env.GITHUB_USERNAME || 'KhannaSparsh0001';
const OUT_PATH = path.join(__dirname, '..', 'data', 'github-activity.json');

function buildHeaders() {
    const headers = {
        'User-Agent': 'The-Daily-Khanna-Newspaper-Bot',
        'Accept': 'application/vnd.github+json'
    };
    if (process.env.GITHUB_TOKEN) {
        headers['Authorization'] = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    return headers;
}

async function fetchJson(url, headers) {
    const res = await fetch(url, { headers });
    if (!res.ok) {
        throw new Error(`GitHub API ${res.status} for ${url}: ${await res.text()}`);
    }
    return res.json();
}

function summarizeEvent(ev) {
    const repo = ev.repo ? ev.repo.name.replace(`${USERNAME}/`, '') : 'unknown-repo';
    const repoUrl = ev.repo ? `https://github.com/${ev.repo.name}` : `https://github.com/${USERNAME}`;
    const createdAt = ev.created_at;

    if (ev.type === 'PushEvent') {
        const commits = (ev.payload && Array.isArray(ev.payload.commits)) ? ev.payload.commits : [];
        const branch = (ev.payload && ev.payload.ref) ? ev.payload.ref.replace('refs/heads/', '') : 'main';
        const latestMsg = commits.length ? commits[commits.length - 1].message.split('\n')[0] : `Pushed updates to ${branch}`;
        const commitSha = commits.length ? commits[commits.length - 1].sha.slice(0, 7) : '';
        return {
            id: ev.id,
            type: 'PUSH',
            repo,
            repoUrl,
            branch,
            headline: latestMsg,
            commitCount: commits.length || (ev.payload && ev.payload.size) || 1,
            sha: commitSha,
            createdAt
        };
    }

    if (ev.type === 'CreateEvent') {
        const refType = (ev.payload && ev.payload.ref_type) || 'repository';
        const ref = (ev.payload && ev.payload.ref) || '';
        return {
            id: ev.id,
            type: 'CREATE',
            repo,
            repoUrl,
            headline: ref ? `Created ${refType} "${ref}" in ${repo}` : `Initialized repository ${repo}`,
            commitCount: 0,
            sha: '',
            createdAt
        };
    }

    if (ev.type === 'PullRequestEvent') {
        const action = (ev.payload && ev.payload.action) || 'updated';
        const prTitle = (ev.payload && ev.payload.pull_request && ev.payload.pull_request.title) || 'Pull request';
        return {
            id: ev.id,
            type: 'PR',
            repo,
            repoUrl,
            headline: `PR ${action}: ${prTitle}`,
            commitCount: 0,
            sha: '',
            createdAt
        };
    }

    if (ev.type === 'ReleaseEvent') {
        const tag = (ev.payload && ev.payload.release && ev.payload.release.tag_name) || 'release';
        return {
            id: ev.id,
            type: 'RELEASE',
            repo,
            repoUrl,
            headline: `Published release ${tag} for ${repo}`,
            commitCount: 0,
            sha: '',
            createdAt
        };
    }

    return {
        id: ev.id,
        type: ev.type.replace('Event', '').toUpperCase(),
        repo,
        repoUrl,
        headline: `${ev.type.replace('Event', '')} activity on ${repo}`,
        commitCount: 0,
        sha: '',
        createdAt
    };
}

async function main() {
    const headers = buildHeaders();
    const [user, events, repos] = await Promise.all([
        fetchJson(`https://api.github.com/users/${USERNAME}`, headers),
        fetchJson(`https://api.github.com/users/${USERNAME}/events/public?per_page=30`, headers),
        fetchJson(`https://api.github.com/users/${USERNAME}/repos?sort=pushed&per_page=10`, headers)
    ]);

    const dispatches = (Array.isArray(events) ? events : []).slice(0, 15).map(summarizeEvent);

    const activeDays = new Set(
        (Array.isArray(events) ? events : [])
            .map(e => e.created_at && e.created_at.slice(0, 10))
            .filter(Boolean)
    ).size;

    const totalCommitsInFeed = dispatches.reduce((sum, d) => sum + (d.commitCount || 0), 0);

    const langCounts = {};
    const topRepos = (Array.isArray(repos) ? repos : [])
        .filter(r => !r.fork)
        .slice(0, 6)
        .map(r => {
            if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1;
            return {
                name: r.name,
                url: r.html_url,
                description: r.description || 'Systems & software engineering repository.',
                language: r.language || 'Code',
                stars: r.stargazers_count || 0,
                pushedAt: r.pushed_at
            };
        });

    const topLanguage = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Python / JS';

    const wireItems = dispatches.slice(0, 6).map(d => `[${d.repo}] ${d.headline}`);

    const snapshot = {
        generatedAt: new Date().toISOString(),
        username: USERNAME,
        user: {
            name: user.name || 'Sparsh Khanna',
            login: user.login || USERNAME,
            bio: user.bio || '',
            publicRepos: user.public_repos || 0,
            followers: user.followers || 0,
            htmlUrl: user.html_url || `https://github.com/${USERNAME}`
        },
        stats: {
            recentEventsCount: dispatches.length,
            activeDaysInWindow: activeDays,
            totalCommitsInFeed,
            topLanguage
        },
        wireItems,
        dispatches,
        topRepos
    };

    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
    console.log(`Wrote GitHub activity snapshot to ${OUT_PATH} (${dispatches.length} dispatches, ${topRepos.length} repos).`);
}

main().catch(err => {
    console.error('Failed to fetch GitHub activity:', err.message);
    process.exit(1);
});
