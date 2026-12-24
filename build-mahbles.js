// Bundles every mahbles-data/*.json file into a single mahbles-all.json.
//
// Netlify runs this at deploy time (see netlify.toml), so the Mahbles page
// makes one request for its data instead of ~60 to the GitHub API.
// For a local preview run:  node build-mahbles.js
//
// It then copies the public files into dist/, the only folder Netlify publishes,
// so repo files such as AUDIT.md stay off the live site.

const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'mahbles-data');
const outFile = path.join(__dirname, 'mahbles-all.json');
const distDir = path.join(__dirname, 'dist');

// Everything the live site serves. HTML pages in the repo root are picked up
// automatically; add any other new asset here.
const SITE_FILES = [
    ...fs.readdirSync(__dirname).filter(f => f.endsWith('.html')),
    'script.js',
    'style.css',
    'mahbles-all.json',
    'player-colors.json',
    'game-colors.json',
    'images',
    'admin'
];

const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json')).sort();

const games = files.map(file => {
    try {
        return JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'));
    } catch (err) {
        throw new Error(`mahbles-data/${file} is not valid JSON: ${err.message}`);
    }
});

fs.writeFileSync(outFile, JSON.stringify(games));
console.log(`Wrote mahbles-all.json (${games.length} games from ${files.length} files)`);

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir);
for (const file of SITE_FILES) {
    fs.cpSync(path.join(__dirname, file), path.join(distDir, file), { recursive: true });
}
console.log(`Copied ${SITE_FILES.length} site files and folders to dist/`);
