// tafeln.mjs <kopie> <daten.json> <ziel> [breite=1440] [von] [bis] [mehr] : die rechte Tafel JEDES Falls, ganz, nebeneinander auf Bögen zu je 5
import fs from 'node:fs'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [, , KOPIE, DAT, ZIEL, BR = '1440', VON = '1', BIS = '99', MEHR = ''] = process.argv; process.env.PS_DIREKT = KOPIE + '/oeff'; process.env.PS_APP_DATEN = DAT; const { oeffne } = await import(KOPIE + '/abnahme/lib.mjs');
fs.mkdirSync(ZIEL, { recursive: true }); const tel = +BR < 700, b = await chromium.launch(), c = await b.newContext({ viewport: { width: +BR, height: tel ? 780 : 1500 }, deviceScaleFactor: 1, isMobile: tel, hasTouch: tel }), p0 = await c.newPage();
const fehler = []; p0.on('pageerror', (e) => fehler.push(String(e.message).slice(0, 200)));
const p = await oeffne(p0, ''); await p.waitForTimeout(1200); const fr = p; const n = await fr.evaluate((m) => { S.spielt = false; if (m) S.mehr = 1; return faelle().length; }, MEHR); const bilder = [];
for (let i = +VON - 1; i < Math.min(n, +BIS); i++) {
  await fr.evaluate((i) => { act('fallId:' + faelle()[i].id); S.spielt = false; }, i);
  await fr.evaluate(() => new Promise((r) => { const t0 = Date.now(), t = setInterval(() => { if ((!GERECHNET(S.fall) || RF()) || Date.now() - t0 > 20000) { clearInterval(t); setTimeout(r, 250); } }, 60); }));
  const h = await fr.evaluate(() => { const a = document.getElementById('seite').getBoundingClientRect(); return { x: a.x, y: a.y, w: a.width, h: document.getElementById('tafelR').scrollHeight }; });
  if (tel) { const e = await fr.$('#tafelR'); bilder.push((await e.screenshot()).toString('base64')); } else bilder.push((await p0.screenshot({ clip: { x: h.x, y: h.y, width: h.w, height: Math.min(1500 - h.y, h.h) } })).toString('base64'));
}
const q = await b.newPage({ viewport: { width: (tel ? 372 : 380) * 5, height: 900 } });
for (let i = 0; i < bilder.length; i += 5) { await q.setContent('<body style="margin:0;background:#444;display:flex;gap:8px;align-items:flex-start">' + bilder.slice(i, i + 5).map((x) => `<img src="data:image/png;base64,${x}" style="width:${tel ? 360 : 368}px">`).join('') + '</body>'); await q.waitForTimeout(150); await q.screenshot({ path: `${ZIEL}/bogen-${BR}-${1 + i / 5}.png`, fullPage: true }); }
console.log('Fälle', n, 'Bilder', bilder.length, 'Fehler', fehler.length, fehler.slice(0, 3)); await b.close(); process.exit(0)
