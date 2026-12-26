// Kleiner Server für die Fassung der App, mit GENAU den Kopfzeilen der App (public/_headers, Block „/*“).
//   node server.mjs <port> <ordner-oeffentlich> <_headers>
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const [,, port, ordner, kopf] = process.argv;
const H = {}; let drin = false;
for (const z of fs.readFileSync(kopf, 'utf8').split('\n')) { if (/^\s*#/.test(z) || !z.trim()) continue; if (!/^\s/.test(z)) { drin = z.trim() === '/*'; continue; } if (drin) { const i = z.indexOf(':'); H[z.slice(0, i).trim()] = z.slice(i + 1).trim(); } }
const ART = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webp': 'image/webp' };
http.createServer((q, a) => {
  const u = new URL(q.url, 'http://x'); let p = u.pathname;
  if (p === '/planspiel-fassung-laden') { a.writeHead(200, { ...H, 'content-type': ART['.html'] }); return a.end('<!DOCTYPE html><title>Laden</title><p id="laden-ersatz">LADEN-ERSATZ ' + (u.searchParams.get('code') || '') + '</p>'); }
  if (p === '/planspiel-fassung' || p === '/planspiel-fassung/') p = '/planspiel-fassung/index.html';
  const f = p.startsWith('/planspiel-fassung/') ? path.join(ordner, path.basename(p)) : '';
  if (!f || !fs.existsSync(f)) { a.writeHead(404, H); return a.end('nicht da'); }
  a.writeHead(200, { ...H, 'content-type': ART[path.extname(f)] || 'application/octet-stream' }); a.end(fs.readFileSync(f));
}).listen(+port, '127.0.0.1', () => console.log('bereit', port, Object.keys(H).length, 'Kopfzeilen'));
