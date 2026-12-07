#!/usr/bin/env node
/* Baut aus den Web-Quellen eine einzelne self-contained Datei web-bundle/index.html,
 * die die App im Dev-Loop direkt aus dem Repo lädt (ohne neue APK).
 * Aufruf:  node tools/bundle.js  */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const web  = path.join(root, 'app/src/main/assets/web');
const out  = path.join(root, 'web-bundle');
fs.mkdirSync(out, { recursive: true });

const read = f => fs.readFileSync(path.join(web, f), 'utf8');
const css  = read('style.css');
const js   = ['i18n.js', 'native.js', 'ui2.js', 'ui.js'].map(read).join('\n');
const built = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

const html = `<!DOCTYPE html><html lang="de"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f1f1f2">
<title>Niko Detector+</title>
<style>@font-face{font-family:Inter;src:local('Inter'),local('Roboto'),local('system-ui')}
${css}</style>
</head><body>
<div id="app"></div>
<div id="toast" class="toast"></div>
<script>window.__BUNDLE__=${JSON.stringify(built)};</script>
<script>
${js}
</script>
</body></html>`;

fs.writeFileSync(path.join(out, 'index.html'), html);
console.log('web-bundle/index.html geschrieben  ·  Build', built, '·', html.length, 'Bytes');
