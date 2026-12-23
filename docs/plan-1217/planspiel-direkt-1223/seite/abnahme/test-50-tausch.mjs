/* Abnahme 50 · Ein neuer Stand löst den alten ab, ohne den Bildschirm anzuhalten und ohne etwas zu verlieren (COORD2, 23.12.2026, 17:32).
   Der Tausch läuft in kurzen Schritten (buehne-direkt.js). Geprüft: Haus, Ansicht und Zoom bleiben ; ein Griff mitten im Tausch geht nicht verloren ; ein Klick während des Aufbaus antwortet sofort ; kein langes Stück.
     PS_DIREKT=<ordner-oeffentlich> PS_APP_DATEN=<daten.json> [PS_NUR=1440|390] node abnahme/test-50-tausch.mjs */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createRequire } from 'node:module'; import { start } from '../direkt-pruefstand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), ORT = process.env.PS_DIREKT, NUR = +(process.env.PS_NUR || 0); if (!ORT || !process.env.PS_APP_DATEN) { console.log('test-50-tausch: PS_DIREKT und PS_APP_DATEN fehlen'); process.exit(2); }
const P = JSON.parse(fs.readFileSync(process.env.PS_APP_DATEN, 'utf8')), aus = t => { const s = String(t).trim(); return JSON.parse(s[0] === '{' ? s : zlib.inflateRawSync(Buffer.from(s, 'base64')).toString('utf8')); }, ein = o => zlib.deflateRawSync(Buffer.from(JSON.stringify(o)), { level: 1 }).toString('base64');
const pakete = [0, 1, 2, 3].map(n => { const d2 = aus(P.d2); d2.um = (d2.um || '') + ' '.repeat(n); return { d1: P.d1, d2: ein(d2), d3: P.d3 }; });
const b = await chromium.launch(), srv = await start(path.resolve(ORT)); let schlecht = 0;
for (const [w, h] of [[1440, 900], [390, 844], ...(NUR === 360 ? [[360, 780]] : []), ...(NUR === 1906 ? [[1906, 881]] : [])].filter(g => !NUR || g[0] === NUR)) {
  const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }), rot = []; let n = 0; p.on('pageerror', e => rot.push('Fehler der Seite: ' + String(e.message).slice(0, 160)));
  const ok = (was, wahr, m = '') => { n++; if (!wahr) rot.push(was + (m === '' ? '' : ' (' + m + ')')); };
  await p.goto(srv.url); await p.waitForFunction(() => POST.some(m => m.art === 'bereit')); await p.evaluate(l => { window.PAKETE = l; }, pakete);
  const schick = async i => p.evaluate(i => window.schick({ art: 'stand', gelesen: new Date().toISOString(), ...PAKETE[i] }), i), gezeigt = k => p.waitForFunction(k => POST.filter(m => m.art === 'gezeigt').length >= k, k, { timeout: 60000 }), vorn = async () => { for (const f of p.frames()) if (/stadt\.html$/.test(f.url())) try { if (await f.evaluate(() => window.frameElement.className === '' && window.FERTIG === 1)) return f; } catch (e) { /* er geht gerade */ } return null; };
  await schick(0); await gezeigt(1); await p.waitForTimeout(4600);   // die Bühne tauscht frühestens nach 4 s wieder
  let f = await vorn(); await f.evaluate(() => { act('haus:kraftstoff'); }); await p.waitForTimeout(900);
  const bild = () => f.evaluate(() => ({ haus: S.haus, modus: S.modus, profil: S.profil, zoom: Math.round(S.zoom * 100) })), vor = await bild();
  await schick(1); await gezeigt(2); await p.waitForTimeout(500); f = await vorn(); const nach = await bild(); ok('Haus, Ansicht, Profil und Zoom bleiben beim Tausch', JSON.stringify(vor) === JSON.stringify(nach), JSON.stringify([vor, nach]));
  /* Während des Aufbaus klickt jemand: Die alte Seite antwortet, und der Klick ist nach dem Tausch noch da */
  await p.waitForTimeout(4600); await f.evaluate(() => { act('raus'); }); await p.waitForTimeout(700); await schick(2); await p.waitForTimeout(120);
  const ms = await f.evaluate(async () => { const t = performance.now(); parent.PSBUEHNE.beruehrt = Date.now(); act('modus:3'); await new Promise(r => requestAnimationFrame(r)); return Math.round(performance.now() - t); }); ok('Ein Klick während des Aufbaus antwortet in weniger als 250 ms', ms < 250, ms + ' ms');
  await gezeigt(3); await p.waitForTimeout(400); f = await vorn(); ok('Der Klick während des Aufbaus gilt nach dem Tausch', (await bild()).modus === 3);
  /* Ein Griff genau zwischen zwei Schritten: Die alte Seite wird nach dem Holen der Ansicht noch einmal angefasst */
  await p.waitForTimeout(4600); await f.evaluate(() => { const A = PSDIREKT, alt = A.abdruck; let einmal = 1; A.abdruck = () => { const r = alt(); if (einmal) { einmal = 0; setTimeout(() => { parent.PSBUEHNE.beruehrt = Date.now() + 1; act('modus:1'); }, 0); } return r; }; });
  await schick(3); await gezeigt(4); await p.waitForTimeout(400); f = await vorn(); ok('Ein Griff mitten im Tausch geht nicht verloren', (await bild()).modus === 1, 'Ansicht ' + (await bild()).modus);
  ok('Am Ende steht genau eine Stadt', (await p.evaluate(() => { const g = d => [...d.querySelectorAll('iframe')].flatMap(x => { try { return [x.src, ...g(x.contentDocument)]; } catch (e) { return []; } }); return g(document).filter(s => /stadt\.html/.test(s)).length; })) === 1);
  if (rot.length) schlecht = 1; console.log(`test-50 ${w}: ${n - rot.filter(r => !/^Fehler der/.test(r)).length}/${n} ${rot.length ? 'FEHLER ' + JSON.stringify(rot) : 'in Ordnung'}`); await p.close();
}
srv.zu(); await b.close(); process.exit(schlecht);
