import { createRequire } from 'node:module'; import path from 'node:path'; import fs from 'node:fs';
const S=process.env.S, K=S+'/seite/docs/plan-1217/planspiel-direkt-1223/seite', Z=S+'/bild9'; fs.mkdirSync(Z,{recursive:true});
const { start } = await import(K+'/direkt-pruefstand.mjs'); const { P, D3, K0 } = await import(K+'/abnahme/beweis-welt.mjs'); const { chromium } = createRequire(import.meta.url)('/opt/node22/lib/node_modules/playwright');
const srv = await start(path.resolve(process.env.OO)), b = await chromium.launch(), ms = K0.jetzt * 6e4;
for (const B of [1440, 390]) for (const [was, an] of [[process.env.WAS, true]]) {
  const p = await b.newPage({ viewport: { width: B, height: B < 700 ? 844 : 900 }, isMobile: B < 700, hasTouch: B < 700, deviceScaleFactor: 1 });
  await p.addInitScript(t0 => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; window.KURZ_OFFEN = 1; }, ms + 3000);
  await p.goto(srv.url); await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'));
  await p.evaluate(m => schick(m), { art: 'stand', gelesen: new Date(ms).toISOString(), quelle: 'direkt', d1: P.d1, d2: P.d2, d3: JSON.stringify({ ...D3, dossier1225: an, vorab: {} }), nichtGelesen: [] });
  let r = null; for (let k = 0; k < 3000 && !r; k++) { for (const q of p.frames()) if (/\/stadt\.html$/.test(q.url().split('?')[0])) try { if (await q.evaluate(() => window.FERTIG === 1)) r = q; } catch (x) {} if (!r) await p.waitForTimeout(20); }
  await p.waitForTimeout(6000);
  for (let i = 1; i < 9; i++) { await r.evaluate(i => act('motor:' + i), i); await p.waitForTimeout(900); await p.screenshot({ path: `${Z}/${was}-m${i}-${B}.png` }); if (an) console.log(B, i, await r.evaluate(() => (document.querySelector('#tafelR .mk') || document.querySelector('#tafelR')).innerText.replace(/\s+/g, ' ').slice(0, 260))); await r.evaluate(() => act('modus:0')); await p.waitForTimeout(400); }
  await r.evaluate(() => { const g = (n, w) => ({ k: 'k' + n, thema: n, status: 'wartet_ja', anzahl: 3, seit: null, bis: null, wer: [w], darf: ['ja','nein'], grenze: '' }); const Z = { um: new Date().toISOString(), lohn: 0, gruppen: [g('Dokument anfordern', 'Geschäftsführung'), g('Fahrt bestätigen', 'Geschäftsführung')] }; Object.defineProperties(ANTWAPP, { stand: { value: Z, configurable: true }, fehlt: { value: null, configurable: true }, da: { value: () => true, configurable: true, writable: true }, frisch: { value: () => {}, configurable: true, writable: true } }); act('motor:8'); }); await p.waitForTimeout(900); await p.screenshot({ path: `${Z}/${was}-m8gelesen-${B}.png` });
  await r.evaluate(() => act('motor:5')); await p.waitForTimeout(900); await r.evaluate(() => { for (let e = document.querySelector('#tafelR .zp'); e; e = e.parentElement) e.scrollTop = 99999; }); await p.waitForTimeout(500); await p.screenshot({ path: `${Z}/${was}-m5ende-${B}.png` });
  await p.close(); }
await b.close(); srv.zu(); process.exit(0);
