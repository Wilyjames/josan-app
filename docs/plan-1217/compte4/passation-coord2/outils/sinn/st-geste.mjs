// Spielt „In der App übernehmen“ im STAGING durch: Fall öffnen, Simulation, Weg A, übernehmen, Liste der App lesen, (Ja), zurück.
//   node st-geste.mjs <bilderordner> <breite> <hoehe> <schritt: nur-lesen|ja|ja-zurueck> [fall-anfang]
import fs from 'node:fs';
import { oeffne, sql } from './st-oeffnen.mjs';

const [, , ZIEL, W = '1440', H = '900', SCHRITT = 'nur-lesen', FALLA = 'niemand-'] = process.argv;
fs.mkdirSync(ZIEL, { recursive: true });
const sd = await sql("select value from app_state where key = 'app:stammdaten'");
const v = typeof sd[0].value === 'string' ? JSON.parse(sd[0].value) : sd[0].value;
const namen = v.mitarbeiter.map((m) => m.name).filter(Boolean).sort((a, b) => b.length - a.length);
const maske = (t) => { let s = String(t == null ? '' : t).replace(/\s+/g, ' ').trim(); namen.forEach((n) => { if (s.includes(n)) s = s.split(n).join('[Person]'); }); return s; };

const { p, fehler, ende } = await oeffne({ drole: 'chefin', W: +W, H: +H });
const T = Date.now();
const zeit = () => ((Date.now() - T) / 1000).toFixed(1) + ' s';
let nr = 0;
const bild = async (n) => { nr += 1; await p.screenshot({ path: `${ZIEL}/${W}-${String(nr).padStart(2, '0')}-${n}.png` }).catch(() => {}); };
const stadt = () => p.frames().find((f) => /\/planspiel-fassung\/stadt/.test(f.url()));
const schreiben = [];
p.on('request', (r) => { const m = /\/rest\/v1\/(rpc\/)?([a-z0-9_]+)/.exec(r.url()); if (m && r.method() !== 'GET') schreiben.push(r.method() + ' ' + m[2]); });

try {
  await p.waitForSelector('nav, [role=navigation]', { timeout: 60000 }).catch(() => {});
  await p.waitForTimeout(3000);
  await p.evaluate(() => { history.pushState({}, '', '/mein_zwilling'); dispatchEvent(new PopStateEvent('popstate')); });
  const K = '[data-geste="planspiel-reiter-planspiel"]';
  await p.waitForSelector(K, { timeout: 60000 }).catch(() => {});
  await p.evaluate((k) => { const e = document.querySelector(k); if (e) e.click(); }, K);
  let ok = false;
  for (let i = 0; i < 120 && !ok; i += 1) { const f = stadt(); if (f) ok = await f.evaluate(() => window.FERTIG === 1).catch(() => false); if (!ok) await p.waitForTimeout(1000); }
  console.log('Stadt da', ok, zeit());
  const f = stadt();
  let faelle = [];
  for (let i = 0; i < 90; i += 1) { faelle = await f.evaluate(() => FALL.map((x) => ({ id: x.id, z: x.z, n: x.f.opt.length, sorte: x.f.sorte }))).catch(() => []); if (faelle.some((x) => x.id.startsWith(FALLA))) break; await p.waitForTimeout(1000); }
  console.log('Fälle', faelle.length, zeit(), JSON.stringify(faelle.map((x) => [x.id.replace(/-.*/, ''), x.z, x.n, x.sorte])));
  console.log('Marken', JSON.stringify(await f.evaluate(() => ['geste', 'einstellen', 'stopp'].map((k) => k + '=' + sessionStorage.getItem('josan-planspiel-' + k + '-an')))));
  await bild('stadt');
  const fall = faelle.find((x) => x.id.startsWith(FALLA));
  if (!fall) throw new Error('kein Fall ' + FALLA);
  await f.evaluate((id) => act('fallId:' + id), fall.id);
  await p.waitForTimeout(1500);
  await bild('fall');
  await f.evaluate(() => act('modus:2'));
  await p.waitForTimeout(2500);
  await bild('simulation');
  const knoepfe = async () => f.evaluate(() => [...document.querySelectorAll('button,[data-a]')].filter((b) => b.offsetParent).map((b) => ((b.dataset && (b.dataset.a || b.dataset.act)) || '') + ' · ' + b.innerText.replace(/\s+/g, ' ').trim()).filter((t) => t.length > 5).slice(0, 80));
  console.log('Knöpfe der Simulation:', maske(JSON.stringify(await knoepfe())).slice(0, 2500));
  console.log('Wege:', maske(JSON.stringify(await f.evaluate(() => opts().map((o) => [o.n, o.t, (o.w || []).slice(0, 2)])).catch((e) => String(e)))).slice(0, 1500));
  await f.evaluate(() => window.__weiter = 1);
  if (SCHRITT !== 'nur-lesen') console.log('(weitere Schritte folgen in st-geste2.mjs)');
} catch (e) {
  console.log('ABBRUCH', maske(String(e.message)).slice(0, 400));
  await bild('abbruch');
}
console.log('Schreibversuche', JSON.stringify(schreiben.reduce((a, x) => ({ ...a, [x]: (a[x] || 0) + 1 }), {})));
console.log('Seitenfehler', fehler.length, maske(fehler.slice(0, 3).join(' | ')));
await ende();
process.exit(0);
