// v-bild.mjs <kopie> <daten.json> <ziel> <breite> <höhe> <was,was…> : Vorschau je Zeitraum, Verlauf je Reiter ; Text (Namen ersetzt) in die Ausgabe mit TEXT=1
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, BR = '1440', HO = '900', WAS = 'h0,h1,h2,h3,h4'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: +HO }, deviceScaleFactor: +BR < 700 ? 2 : 1, isMobile: +BR < 700, hasTouch: +BR < 700 }), p0 = await c.newPage();
const fehler = []; p0.on('pageerror', (e) => fehler.push(String(e.message).slice(0, 300))); p0.on('console', (m) => { if (m.type() === 'error') fehler.push('K ' + m.text().slice(0, 200)); });
const p = await oeffne(p0, ''); await p.waitForTimeout(1200);
const ruhe = () => p.evaluate(() => new Promise((r) => { const t0 = Date.now(), t = setInterval(() => { if (!R.laeuft || Date.now() - t0 > 20000) { clearInterval(t); setTimeout(r, 250); } }, 80); }));
const M = {}; await p.evaluate(() => { const namen = new Set(); for (const m of MA) for (const w of String(m.n).split(/\s+/)) if (w.length > 3 && !/^(dem|von|kein|dieser|eine|einer|mit|nicht)$/i.test(w)) namen.add(w); const nl = [...namen].sort((a, b) => b.length - a.length).map((w) => new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g')); window.__M = (t) => { t = String(t); for (const x of nl) t = t.replace(x, 'P'); return t.replace(/(P )+P/g, 'P'); }; });
for (const w of WAS.split(',')) {
  const k = w[0], a = w.slice(1);
  if (k === 'h') await p.evaluate((i) => { S.vm = 0; S.vk = 0; act('modus:3'); act('hor:' + i); }, +a); else if (k === 'm') await p.evaluate((i) => { S.vm = 1; S.vk = 0; act('modus:3'); act('hor:' + i); }, +a); else if (k === 'i') await p.evaluate(() => { S.vm = 1; act('modus:3'); act('vk:1'); });
  else if (k === 'v') await p.evaluate((i) => { act('modus:1'); act('verl:' + i); }, +a); else if (k === 't') await p.evaluate((i) => { act('modus:1'); act('verl:0'); act('tag:' + (TAGL.length - 1 - i)); }, +a); else if (k === 'b') await p.evaluate(() => { act('modus:1'); act('verl:0'); act('tag:' + (TAGL.length - 2)); S.vzb = 0; act('vbuero'); }); else if (k === 'g') await p.evaluate((i) => { act('modus:1'); act('verl:2'); S.gm = 1; act('gv:' + i); }, +a);
  else if (k === 'l') await p.evaluate(() => act('live')); else if (k === 'j') await p.evaluate(() => act('modus:0'));
  await ruhe(); await p.waitForTimeout(700); await p0.screenshot({ path: `${ZIEL}/${BR}-${w}.png` });
  if (process.env.GANZ) { const h = await p.evaluate(() => { const e = document.getElementById('seite'); return e ? e.scrollHeight : 0; }); if (+BR < 700) await p0.screenshot({ path: `${ZIEL}/${BR}-${w}-ganz.png`, fullPage: true }); else console.log(w, 'Höhe', h); }
  if (process.env.TEXT) console.log('\n===== ' + w + '\n' + await p.evaluate(() => __M(document.getElementById('werte').innerText.replace(/\n+/g, ' ') + '\n[' + document.getElementById('meldung').innerText + ']\n' + document.getElementById('tafelR').innerText)).then((t) => t.slice(0, +(process.env.TEXT) > 1 ? +process.env.TEXT : 2600)));
}
console.log('Fehler', fehler.length, fehler.slice(0, 5)); await b.close(); process.exit(0)
