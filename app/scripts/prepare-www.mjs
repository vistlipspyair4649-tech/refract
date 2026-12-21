// Builds app/www (the files packed into the Android app) from the website at the repository root.
// The website itself is not changed. Run from app/: node scripts/prepare-www.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const app = join(dirname(fileURLToPath(import.meta.url)), '..');
const root = join(app, '..');
const www = join(app, 'www');

rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

let html = readFileSync(join(root, 'index.html'), 'utf8');

// The app ships its files inside the package, so the website's offline cache and install manifest are not needed.
const swLine = /if\('serviceWorker' in navigator[^\n]*?navigator\.serviceWorker\.register\('sw\.js'\)\.catch\(\(\)=>\{\}\);/;
if (swLine.test(html)) html = html.replace(swLine, '');
else console.warn('warning: service worker registration not found in index.html (nothing removed)');
html = html.replace(/<link rel="manifest"[^>]*>\s*/, '');

// Android-only helpers: Capacitor runtime, then native saving/sharing and the back button.
if (!html.includes('</body>')) throw new Error('index.html has no </body>');
html = html.replace('</body>', '<script src="capacitor.js"></script>\n<script src="native.js"></script>\n</body>');
writeFileSync(join(www, 'index.html'), html);

for (const dir of ['fonts', 'icons']) if (existsSync(join(root, dir))) cpSync(join(root, dir), join(www, dir), { recursive: true });
for (const f of ['privacy.html']) if (existsSync(join(root, f))) cpSync(join(root, f), join(www, f));
cpSync(join(app, 'node_modules/@capacitor/core/dist/capacitor.js'), join(www, 'capacitor.js'));
cpSync(join(app, 'native.js'), join(www, 'native.js'));
console.log('www ready:', www);
