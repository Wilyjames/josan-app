// Ein Browser bleibt offen (Testkonto des STAGING), Befehle kommen über http://127.0.0.1:<port>. Ein Browser, viele Schritte, kein neues Öffnen.
//   node st-offen.mjs <port> <breite> <hoehe> <bilderordner> [drole]
import fs from 'node:fs';
import http from 'node:http';
import { oeffne, sql } from './st-oeffnen.mjs';

const [, , PORT, W, H, ZIEL, DROLE = 'chefin'] = process.argv;
fs.mkdirSync(ZIEL, { recursive: true });
const sd = await sql("select value from app_state where key = 'app:stammdaten'");
const v = typeof sd[0].value === 'string' ? JSON.parse(sd[0].value) : sd[0].value;
const namen = v.mitarbeiter.map((m) => m.name).filter(Boolean).sort((a, b) => b.length - a.length);
const maske = (t) => { let s = String(t == null ? '' : t); namen.forEach((n) => { if (s.includes(n)) s = s.split(n).join('[Person]'); }); return s; };

const { p, fehler, ende } = await oeffne({ drole: DROLE, W: +W, H: +H });
const start = Date.now();
let nr = 0;
const schreiben = [];
const antworten = [];
const STILL = /lesen|zahlen|stand|kopf|uebersicht|bilanz|verlauf|messung|rejeu|ziel|soll|meldungen/;
p.on('request', (r) => { const m = /\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(r.url()); if (m && r.method() !== 'GET' && !STILL.test(m[2])) schreiben.push({ t: Date.now(), was: r.method() + ' ' + m[2] }); });
p.on('response', async (r) => { const m = /\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(r.url()); if (m && r.status() >= 400) antworten.push({ t: Date.now(), was: m[2] + ' ' + r.status() + ' ' + (await r.text().catch(() => '')).slice(0, 200) }); });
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
  const da = await warte(async () => F() && F().evaluate(() => window.FERTIG === 1), 120000);
  return da;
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
      const r = await new AsyncFunction('p', 'F', 'bild', 'warte', 'sql', 'maske', 'planspiel', 'uhr', 'schreiben', 'antworten', 'fehler', t)(p, F, bild, warte, sql, maske, planspiel, uhr, schreiben, antworten, fehler);
      res.end(maske(typeof r === 'string' ? r : JSON.stringify(r, null, 1)) + `\n(${((Date.now() - vor) / 1000).toFixed(1)} s, seit Start ${uhr()})\n`);
    } catch (e) { res.end('FEHLER ' + maske(String(e.stack || e)).slice(0, 900) + '\n'); }
  });
}).listen(+PORT, '127.0.0.1', () => console.log('bereit auf', PORT));
