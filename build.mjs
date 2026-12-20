import { build } from 'esbuild'; import fs from 'node:fs';
const js = (await build({ entryPoints: ['src/main.tsx'], bundle: true, minify: true, write: false, define: { 'process.env.NODE_ENV': '"production"' } })).outputFiles[0].text;
const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"><title>麻雀計算機</title>
<meta name="claude:search" content="4人麻雀の点数計算の試作アプリ。名前を入れて対局を始め、立直・和了・流局を入力すると点数が自動で動く。緑の卓を囲む画面。">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><meta name="apple-mobile-web-app-title" content="麻雀"><meta name="apple-mobile-web-app-status-bar-style" content="default"><meta name="mobile-web-app-capable" content="yes"><meta name="theme-color" content="#2f8a35"><style>${fs.readFileSync('src/style.css', 'utf8')}</style></head><body><div id="root"></div><script>${js.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
fs.mkdirSync('dist', { recursive: true }); fs.cpSync('public', 'dist', { recursive: true }); fs.writeFileSync('dist/index.html', html);

const ver = new Date().toISOString().slice(0, 16), files = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
fs.writeFileSync('dist/sw.js', `const C='mj-${ver}',F=${JSON.stringify(files)};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(fetch(e.request).then(r=>{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./'))))});
`);
