import { createRequire } from 'node:module';
const { chromium } = createRequire('/tmp/claude-0/s/982755148180/scratchpad/final/abnahme/lib.mjs')('playwright');
const [,, datei, aus] = process.argv, b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }); const err = [];
  p.on('pageerror', e => err.push(String(e.message).slice(0, 160))); p.on('console', m => { if (m.type() === 'error') err.push(m.text().slice(0, 160)); });
  await p.goto('file://' + datei); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
  await p.evaluate(() => act('modus:2')); await p.waitForTimeout(300); await p.evaluate(() => act('sim:2')); await p.waitForTimeout(600);
  await p.waitForFunction(() => R.laeuft === 0, null, { timeout: 180000 }); await p.waitForTimeout(600);
  const info = await p.evaluate(() => { const e = R.einzeln(), k = document.querySelector('.wbek'); return { doppelt: e.doppelt.length, streit: (e.streit || []).map(s => ({ n: s.l.length, hat: s.l.filter(x => x.hat).length, statt: s.l.filter(x => !x.hat && x.statt.length).length, offen: s.l.filter(x => x.offen).length, ohne: s.l.filter(x => x.ohne).length, luecke: s.luecke, sonst: s.sonst.length })), da: !!k, breite: k ? Math.round(k.getBoundingClientRect().width) : 0, ueber: k ? [...k.querySelectorAll('*')].filter(x => x.scrollWidth > x.clientWidth + 1).length : -1 }; });
  console.log(w, JSON.stringify(info), 'Fehler', err.length);
  const k = await p.$('.wbek'); if (k) { await k.scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await k.screenshot({ path: `${aus}-${w}.png` }); }
  await p.close(); }
await b.close();
