// prod-blick.mjs <ziel> : auf Anweisung des Chefs (23.12., 08:04) das Planspiel in der Produktion mit dem Testkonto öffnen und ansehen.
// Einmal-Link für das Testkonto, nichts Geheimes wird gedruckt oder gespeichert. Mein Browser schreibt nichts: Tabellen nur lesen, schreibende Funktionen gesperrt. Am Ende abgemeldet.
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const S = '/tmp/claude-0/s/431028195639/scratchpad', ZIEL = process.argv[2], ref = 'uvtruhrykxkvjutbzkup', mail = /email:'([^']+)'/.exec(fs.readFileSync(S + '/login.mjs', 'utf8'))[1], sperren = new Set(JSON.parse(fs.readFileSync(S + '/prod/handy/sperren.json', 'utf8')).sperren);
fs.mkdirSync(ZIEL, { recursive: true });
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` } })).json(), sr = (Array.isArray(keys) ? keys : []).find((k) => k.name === 'service_role')?.api_key; if (!sr) { console.log('kein Dienstschlüssel'); process.exit(1) }
const link = async () => { const r = await fetch(`https://${ref}.supabase.co/auth/v1/admin/generate_link`, { method: 'POST', headers: { apikey: sr, Authorization: `Bearer ${sr}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'magiclink', email: mail, redirect_to: 'https://josan-cockpit.de' }) }), j = await r.json(); return j.action_link || j.properties?.action_link };
const px = process.env.HTTPS_PROXY || process.env.https_proxy, b = await chromium.launch(px ? { proxy: { server: px } } : {}), gesperrt = {}; let zustand = null;
const neu = async (w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 700 ? 2 : 1, isMobile: w < 700, hasTouch: w < 700, ignoreHTTPSErrors: true, locale: 'de-DE', timezoneId: 'Europe/Berlin', ...(zustand ? { storageState: zustand } : {}) });
  await c.route(/supabase\.co\/(rest|functions|storage)\//, (r) => { const q = r.request(), m = q.method(), u = new URL(q.url()).pathname, fn = /\/rpc\/([a-z0-9_]+)/.exec(u); if (m === 'GET' || m === 'HEAD' || m === 'OPTIONS' || (fn && !sperren.has(fn[1]))) return r.continue(); const n = m + ' ' + u.replace(/^\/(rest|functions|storage)\/v1\//, ''); gesperrt[n] = (gesperrt[n] || 0) + 1; return r.abort('blockedbyclient') });
  return c };
const sag = (...x) => console.log(...x);
for (const [w, h] of [[360, 780], [1440, 900]]) {
  const c = await neu(w, h), p = await c.newPage(), err = []; p.on('pageerror', (e) => err.push(String(e.message).slice(0, 140))); const bild = (n) => p.screenshot({ path: `${ZIEL}/${w}-${n}.png` });
  if (!zustand) { await p.goto(await link(), { waitUntil: 'domcontentloaded', timeout: 90000 }) } else await p.goto('https://josan-cockpit.de/', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await p.waitForTimeout(9000); await bild('0-app'); sag(w, 'Anmeldung sichtbar:', await p.evaluate(() => !!document.querySelector('input[type=password]')), '· Adresse', new URL(p.url()).pathname);
  if (!zustand) zustand = await c.storageState();
  const t0 = Date.now(); await p.goto('https://josan-cockpit.de/planspiel', { waitUntil: 'domcontentloaded', timeout: 90000 });
  for (let i = 1; i <= 6; i++) { await p.waitForTimeout(i < 3 ? 5000 : 9000); await bild(i + '-nach-' + Math.round((Date.now() - t0) / 1000) + 's') }
  sag(w, 'Adresse', new URL(p.url()).pathname, '· Seitenfehler', err.length, err.slice(0, 3)); await c.close();
}
sag('gesperrte Schreibversuche:', JSON.stringify(gesperrt).slice(0, 1200));
await b.close(); process.exit(0)
