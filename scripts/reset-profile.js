const fs = require('fs');
const path = require('path');

const PROFILE_PATH = path.join(__dirname, '..', 'data', 'profile.json');
const BACKUP_PATH = path.join(__dirname, '..', 'data', 'profile.backup.json');

if (!fs.existsSync(PROFILE_PATH)) {
    console.error('data/profile.json not found.');
    process.exit(1);
}

const current = JSON.parse(fs.readFileSync(PROFILE_PATH, 'utf8'));
fs.writeFileSync(BACKUP_PATH, JSON.stringify(current, null, 2) + '\n', 'utf8');
console.log('Backed up data/profile.json -> data/profile.backup.json');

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
        contact: currProfile.contact || {
            email: '',
            github: '',
            linkedin: '',
            lor: '',
            extraLinks: []
        },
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
console.log('Reset data/profile.json to clean baseline (realmSwitcher + contact preserved).');
