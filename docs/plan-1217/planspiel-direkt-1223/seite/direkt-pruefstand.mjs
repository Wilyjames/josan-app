// Prüfstand der direkten Seite: ein kleiner Server unter den Regeln der App und eine nachgestellte App, die Lesungen schickt. Nur erfundene Daten (muster/).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export const REGELN = "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; worker-src 'self' blob:; child-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'";
const APP = `<!DOCTYPE html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>html,body{margin:0;height:100%}iframe{border:0;width:100%;height:100%;display:block}</style><iframe id="r" title="Planspiel" allow="fullscreen; clipboard-write" src="/planspiel-fassung/direkt.html"></iframe><script src="/app.js"></script></html>`;
const APPJS = `window.POST=[];addEventListener('message',e=>{if(e.origin===location.origin)POST.push(e.data)});window.schick=m=>document.getElementById('r').contentWindow.postMessage({von:'josan-app',...m},location.origin);`;
export function start(ordner, port = 0) {
  const art = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.json': 'application/json' };
  const s = http.createServer((q, a) => { const u = new URL(q.url, 'http://x').pathname; const h = (t, b, rahmen) => { a.writeHead(200, { 'content-type': t, 'content-security-policy': REGELN + '; frame-ancestors ' + rahmen, 'cache-control': 'public, max-age=3600' }); a.end(b); };
    if (u === '/') return h('text/html; charset=utf-8', APP, "'none'"); if (u === '/app.js') return h(art['.js'], APPJS, "'none'"); const f = path.join(ordner, path.basename(u)); if (u.startsWith('/planspiel-fassung/') && fs.existsSync(f)) return h(art[path.extname(f)] || 'application/octet-stream', fs.readFileSync(f), "'self'"); a.writeHead(404); a.end(); });
  return new Promise(r => s.listen(port, '127.0.0.1', () => r({ url: 'http://127.0.0.1:' + s.address().port + '/', zu: () => s.close() })));
}
