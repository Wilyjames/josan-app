// Bilder der Karte in vielen Fenstergrößen, normal und im Vollbild. Aufruf: node voll-bild.mjs <datei.html> <ordner> [größen…]
import { createRequire } from 'node:module'; import fs from 'node:fs'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [datei, aus, ...nur] = process.argv.slice(2); fs.mkdirSync(aus, { recursive: true });
const alle = { '1440x900': [1440, 900], '1906x881': [1906, 881], '1920x1080': [1920, 1080], '2560x1080': [2560, 1080], '390x844': [390, 844, 1], '844x390': [844, 390, 1], '1024x768': [1024, 768] };
const b = await chromium.launch(); const liste = Object.entries(alle).filter(([n]) => !nur.length || nur.includes(n));
await Promise.all(liste.map(async ([n, [w, h, tel]]) => {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: !!tel, isMobile: !!tel, reducedMotion: 'reduce' })).newPage(); const f = []; p.on('pageerror', e => f.push(String(e))); p.on('console', m => { if (m.type() === 'error') f.push(m.text()); });
  await p.goto('file://' + datei); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 120000 }); await p.waitForTimeout(900);
  await p.screenshot({ path: `${aus}/${n}-normal.png` });
  await p.click('#werkzeug [data-do="voll"]'); await p.waitForTimeout(900);
  const m = await p.evaluate(() => ({ echt: !!document.fullscreenElement, voll: S.voll, k: +S.scale.toFixed(3), stadt: [document.getElementById('stadt').clientWidth, document.getElementById('stadt').clientHeight], schilder: document.querySelectorAll('#schilder .s').length }));
  await p.screenshot({ path: `${aus}/${n}-voll.png` });
  await p.click('#werkzeug [data-do="tafel"]'); await p.waitForTimeout(700); await p.screenshot({ path: `${aus}/${n}-voll-details.png` });
  console.log(n, JSON.stringify(m), f.length ? 'FEHLER ' + f.slice(0, 3).join(' | ') : 'ohne Fehler'); await p.close(); }));
await b.close();
