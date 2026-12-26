/* Abnahme 97 · Klingelt es ohne Ende, bleibt die Stadt stehen und baut sich nicht alle vier Sekunden neu auf (Fehler am Prüfstand, 26.12.2026).
   Geprüft: Die ersten Wechsel kommen sofort ; danach höchstens einer je halbe Minute, mit dem neuesten Stand ; es ist immer eine Stadt zu sehen ; wer etwas tut, wartet nicht.
     PS_DIREKT=<ordner-oeffentlich> PS_APP_DATEN=<daten.json> [PS_NUR=1440|390] node abnahme/test-97-dauerklingeln.mjs */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { start } from '../direkt-pruefstand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), ORT = process.env.PS_DIREKT, NUR = +(process.env.PS_NUR || 0); if (!ORT || !process.env.PS_APP_DATEN) { console.log('test-97-dauerklingeln: PS_DIREKT und PS_APP_DATEN fehlen'); process.exit(2); }
const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); };
const d2 = JSON.stringify(aus(P.d2)), b = await chromium.launch(), srv = await start(path.resolve(ORT)); let schlecht = 0;
for (const [w, h] of [[1440, 900], [390, 844]].filter(g => !NUR || g[0] === NUR)) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), rot = []; let n = 0; p.on('pageerror', e => rot.push('Fehler der Seite: ' + String(e.message).slice(0, 160)));
  const ok = (was, wahr, m = '') => { n++; if (!wahr) rot.push(was + (m === '' ? '' : ' (' + m + ')')); };
  await p.goto(srv.url); await p.waitForFunction(() => POST.some(m => m.art === 'bereit')); await p.evaluate(x => { window.D = x; window.NR = 0; }, { d1: P.d1, d2, d3: P.d3 });
  const schick = () => p.evaluate(() => { const o = JSON.parse(D.d2); o.klingel = 'Nr ' + (++NR); window.LETZT = new Date().toISOString(); window.schick({ art: 'stand', gelesen: LETZT, d1: D.d1, d2: JSON.stringify(o), d3: D.d3 }); return LETZT; });
  await schick(); await p.waitForFunction(() => POST.some(m => m.art === 'gezeigt'), null, { timeout: 60000 });
  const f = p.frames().find(x => x !== p.mainFrame() && x.url().includes('direkt')) || p.frames().find(x => x !== p.mainFrame());
  await f.evaluate(() => { window.WECHSEL = []; window.LEER = 0; let alt = null; setInterval(() => { const v = [...document.querySelectorAll('iframe')].filter(x => x.className === ''), g = [...document.querySelectorAll('iframe.geht')]; if (!v.length && !g.length) LEER++; if (v[0] && v[0] !== alt) { if (alt) WECHSEL.push(Date.now()); alt = v[0]; } }, 20); PSBUEHNE.beruehrt = 0; });
  const t0 = Date.now(); let g = ''; while (Date.now() - t0 < 75000) { g = await schick(); await p.waitForTimeout(1500); }
  const W = await f.evaluate(() => ({ n: WECHSEL.length, leer: LEER, ab: WECHSEL.slice(1).map((t, i) => t - WECHSEL[i]) }));
  ok('Die Stadt wechselt weiter, aber höchstens achtmal in 75 Sekunden', W.n >= 3 && W.n <= 8, W.n + ' Wechsel, Abstände ' + W.ab.join(', ')); ok('Nach den ersten Wechseln liegt mindestens eine halbe Minute dazwischen', W.ab.slice(-1)[0] >= 29000, W.ab.join(', ')); ok('Es ist immer eine Stadt zu sehen', W.leer === 0, W.leer);
  /* Jemand tut etwas: Sein Ergebnis kommt sofort, mit dem neuesten Stand */
  await f.evaluate(() => { PSBUEHNE.beruehrt = Date.now(); }); g = await schick(); const t1 = Date.now(), kam = await p.waitForFunction(g => POST.some(m => m.art === 'gezeigt' && m.gelesen === g), g, { timeout: 25000 }).then(() => true, () => false);
  ok('Nach einem Griff wartet der neue Stand nicht', kam && Date.now() - t1 < 12000, (Date.now() - t1) + ' ms');
  schlecht += rot.length; console.log(`test-97-dauerklingeln@${w} ${n - rot.length}/${n} ` + (rot.length ? 'FEHLER NICHT ERFÜLLT: ' + rot.join(' | ') : 'in Ordnung')); await p.close();
}
await b.close(); srv.zu && srv.zu(); process.exit(schlecht ? 1 : 0);
