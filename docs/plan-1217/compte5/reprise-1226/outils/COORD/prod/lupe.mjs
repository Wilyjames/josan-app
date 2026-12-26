// lupe.mjs <seite.html> <aus.png> <js-vorher> <x> <y> <b> <h> [breite hoehe] : ein Ausschnitt, doppelt so groß
import path from 'node:path'; import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright'); import { oeffne, alsFn } from '/tmp/claude-0/s/982755148180/scratchpad/final/abnahme/lib.mjs';
const [seite, aus, js, x, y, w, h, bw = 1440, bh = 900] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: +bw, height: +bh }, deviceScaleFactor: 2 });
await oeffne(p, path.resolve(seite)); await p.waitForFunction(alsFn('window.FERTIG===1'), null, { timeout: 90000 }); await p.waitForTimeout(500);
for (const s of js.split('|')) { await p.evaluate(s); await p.waitForTimeout(600); await p.waitForFunction(alsFn('R.laeuft===0'), null, { timeout: 200000 }); } await p.waitForTimeout(1500);
await p.screenshot({ path: aus, clip: { x: +x, y: +y, width: +w, height: +h } }); await b.close();
