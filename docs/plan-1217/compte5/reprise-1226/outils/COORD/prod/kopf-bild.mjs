import { createRequire } from 'node:module'; import fs from 'node:fs';
const { chromium } = createRequire('/tmp/claude-0/s/982755148180/scratchpad/final/abnahme/lib.mjs')('playwright');
const [,, url, daten, aus] = process.argv, d = fs.readFileSync(daten, 'utf8'), b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) { const p = await b.newPage({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 });
  await p.addInitScript(d => { try { if (location.pathname.startsWith('/planspiel-fassung')) sessionStorage.setItem('josan-planspiel-fassung', d); } catch (e) {} }, d);
  await p.goto(url); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 }); await p.waitForTimeout(800);
  await p.screenshot({ path: `${aus}-${w}.png`, clip: { x: 0, y: 0, width: w, height: w < 700 ? 200 : 110 } }); await p.close(); }
await b.close(); console.log('fertig');
