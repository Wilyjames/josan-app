// karte-bild.mjs <kopie> <daten.json> <ziel> <name> <breite> <höhe> [ansichten]  z.B. auf,sim,verlauf,voraus,voll,volltafel,ebenen,wdg,unten
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, NAME, BR = '1440', HO = '900', ANS = 'auf'] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const kl = +BR < 700, b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: +HO }, deviceScaleFactor: kl ? 2 : 1, isMobile: kl, hasTouch: kl }), p0 = await c.newPage();
const fehler = []; p0.on('pageerror', (e) => fehler.push(String(e.message).slice(0, 200))); p0.on('console', (m) => { if (m.type() === 'error') fehler.push('K: ' + m.text().slice(0, 160)); });
const p = await oeffne(p0, ''); await p.waitForTimeout(900); const bild = (n) => p0.screenshot({ path: `${ZIEL}/${NAME}-${BR}-${n}.png` });
const ruhe = () => p.evaluate(() => (window.R && R.laeuft ? new Promise((r) => { const t = setInterval(() => { if (!R.laeuft) { clearInterval(t); r(); } }, 100); setTimeout(r, 20000); }) : 0));
for (const a of ANS.split(',')) {
  if (a === 'auf') { await p.evaluate(() => { act('stufe:' + F().j); S.spielt = false; malen({ alles: true }); }); await p.waitForTimeout(400); }
  if (a === 'sim') { await p.evaluate(() => act('modus:2')); await ruhe(); await p.waitForTimeout(900); }
  if (a === 'verlauf') { await p.evaluate(() => act('modus:1')); await p.waitForTimeout(900); }
  if (a === 'voraus') { await p.evaluate(() => act('modus:3')); await p.waitForTimeout(900); }
  if (a === 'jetzt') { await p.evaluate(() => act('modus:0')); await p.waitForTimeout(700); }
  if (a === 'voll') { await p.evaluate(() => act('voll')); await p.waitForTimeout(900); }
  if (a === 'details') { await p.evaluate(() => act('tafel')); await p.waitForTimeout(700); }
  if (a === 'ebenen') { await p.evaluate(() => act('ebenen')); await p.waitForTimeout(400); }
  if (a === 'wdg') { await p.evaluate(() => act('live')); await p.waitForTimeout(1500); }
  if (a === 'ende') { await p.evaluate(() => act('modus:0')); await p.waitForTimeout(500); }
  if (a === 'unten') { await p0.mouse.move(180, 700); await p.evaluate(() => window.scrollTo(0, 420)); await p.waitForTimeout(500); }
  if (a === 'spiel') { await p.waitForTimeout(6000); }
  await bild(a);
}
const m = await p.evaluate(() => { const r = (e) => e.getBoundingClientRect(), s = [...document.querySelectorAll('#schilder .s')].map((e) => ({ t: e.getAttribute('aria-label'), p: e.classList.contains('p'), q: r(e), txt: e.innerText.trim() })); let ueber = 0; for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const a = s[i].q, b = s[j].q; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ueber++; } const w = r(document.getElementById('werte')), z = r(document.getElementById('werkzeug')); const drunter = s.filter((x) => [w, z].some((q) => x.q.left < q.right && q.left < x.q.right && x.q.top < q.bottom && q.top < x.q.bottom)).length; return { schilder: s.length, namen: s.filter((x) => !x.p).length, zahlen: s.filter((x) => !x.p && /\d/.test(x.txt.replace(/^\d\s*\n?/, ''))).length, ueber, drunter, breit: document.documentElement.scrollWidth - innerWidth, stadt: Math.round(r(document.getElementById('stadt')).height), kopf: Math.round(r(document.querySelector('header')).height), h2: Math.round((document.querySelector('#tafelR h2') ? r(document.querySelector('#tafelR h2')).top : 0)) }; });
console.log(NAME, BR, JSON.stringify(m), 'Fehler', fehler.length, fehler.slice(0, 3)); await b.close(); process.exit(0)
