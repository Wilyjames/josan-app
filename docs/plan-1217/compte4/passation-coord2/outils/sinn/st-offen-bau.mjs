// Wie st-offen.mjs, aber die Seite des Planspiels bekommt im Browser den geänderten Teil in-app.js (nur in DIESEM Browser; auf dem Server ändert sich nichts).
//   node st-offen-neu.mjs <port> <breite> <hoehe> <bilderordner>
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oeffne, sql, APP } from './st-oeffnen.mjs';

const hier = path.dirname(fileURLToPath(import.meta.url));
const [, , PORT, W, H, ZIEL, DROLE = 'chefin'] = process.argv;
fs.mkdirSync(ZIEL, { recursive: true });
const alt = fs.readFileSync(path.join(hier, 'geste-seite/in-app.vorher.js'), 'utf8').trim();
const neu = fs.readFileSync(path.join(hier, 'geste-seite/in-app.js'), 'utf8').trim();
const sd = await sql("select value from app_state where key = 'app:stammdaten'");
const v = typeof sd[0].value === 'string' ? JSON.parse(sd[0].value) : sd[0].value;
const namen = v.mitarbeiter.map((m) => m.name).filter(Boolean).sort((a, b) => b.length - a.length);
const maske = (t) => { let s = String(t == null ? '' : t); namen.forEach((n) => { if (s.includes(n)) s = s.split(n).join('[Person]'); }); return s; };

let ersetzt = 0;
// Die App selbst kommt aus dem Probe-Bau (nur in DIESEM Browser): Dateien aus DIST, alles andere vom Server des Staging.
const DIST = path.join(hier, '../geste-dist');
const ART = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm', '.webp': 'image/webp' };
const datei = (f) => { try { return fs.statSync(f).isFile(); } catch { return false; } };
const vor = (c) => c.route(APP + '/**', async (r) => {
  const q = r.request(), u = new URL(q.url());
  if (q.method() !== 'GET') return r.continue();
  let f = path.join(DIST, decodeURIComponent(u.pathname));
  if (!datei(f)) { if (datei(f + '.html')) f += '.html'; else if (q.isNavigationRequest() && !u.pathname.startsWith('/planspiel-fassung') && !u.pathname.startsWith('/api')) f = path.join(DIST, 'index.html'); else return r.continue(); }
  let body = fs.readFileSync(f);
  if (/direkt-[^/]*\.js$/.test(f)) { const t = body.toString('utf8'), n = t.split(alt).length - 1; if (n === 1) { ersetzt += 1; body = Buffer.from(t.replace(alt, () => neu)); } else console.log('Teil nicht gefunden oder mehrmals:', n); }
  return r.fulfill({ status: 200, body, contentType: ART[path.extname(f)] || 'application/octet-stream' });
});
const { p, fehler, ende } = await oeffne({ drole: DROLE, W: +W, H: +H, sw: 'block', vor });
const start = Date.now();
let nr = 0;
const schreiben = [];
const antworten = [];
const STILL = /lesen|zahlen|stand|kopf|uebersicht|bilanz|verlauf|messung|rejeu|ziel|soll|meldungen/;
p.on('request', (r) => { const m = /\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(r.url()); if (m && r.method() !== 'GET' && !STILL.test(m[2])) schreiben.push({ t: Date.now(), was: r.method() + ' ' + m[2] }); });
const F = () => p.frames().find((f) => /\/planspiel-fassung\/stadt/.test(f.url()));
const bild = async (n) => { nr += 1; const d = `${ZIEL}/${W}-${String(nr).padStart(2, '0')}-${n}.png`; await p.screenshot({ path: d }); return d; };
const warte = async (f, ms = 60000) => { const b = Date.now() + ms; while (Date.now() < b) { const x = await f().catch(() => false); if (x) return x; await p.waitForTimeout(500); } return false; };
const planspiel = async () => {
  await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')); });
  const K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.waitForSelector(K, { timeout: 60000 }).catch(() => {});
  await p.evaluate((k) => { const e = document.querySelector(k); if (e) e.click(); }, K);
  return warte(async () => F() && F().evaluate(() => window.FERTIG === 1), 120000);
};
const uhr = () => ((Date.now() - start) / 1000).toFixed(1) + ' s';
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

http.createServer((req, res) => {
  let t = '';
  req.on('data', (d) => { t += d; });
  req.on('end', async () => {
    const vor = Date.now();
    try {
      if (t.trim() === 'ENDE') { await ende(); res.end('zu'); process.exit(0); }
      const r = await new AsyncFunction('p', 'F', 'bild', 'warte', 'sql', 'maske', 'planspiel', 'uhr', 'schreiben', 'antworten', 'fehler', 'ersetzt', t)(p, F, bild, warte, sql, maske, planspiel, uhr, schreiben, antworten, fehler, ersetzt);
      res.end(maske(typeof r === 'string' ? r : JSON.stringify(r, null, 1)) + `\n(${((Date.now() - vor) / 1000).toFixed(1)} s, seit Start ${uhr()})\n`);
    } catch (e) { res.end('FEHLER ' + maske(String(e.stack || e)).slice(0, 900) + '\n'); }
  });
}).listen(+PORT, '127.0.0.1', () => console.log('bereit auf', PORT));
