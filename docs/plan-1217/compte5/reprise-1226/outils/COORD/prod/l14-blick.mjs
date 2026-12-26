// l14-blick.mjs <page> <bilder> : der Block „Zwei Probleme auf dieser Schicht“ und der Satz der Handgriffe (nur Zähler und Sätze ohne Namen)
import { createRequire } from 'node:module'; const { chromium } = createRequire('/home/user/josan-app/')('playwright');
const [page, out] = process.argv.slice(2); const b = await chromium.launch();
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce', isMobile: w < 700, hasTouch: w < 700 }); const err = []; p.on('pageerror', e => err.push(e.message.slice(0, 160)));
  await p.goto('file://' + page); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 }); await p.waitForFunction(() => R.laeuft === 0, null, { timeout: 60000 }); await p.waitForTimeout(400);
  const r = await p.evaluate(async () => {
    const w = R.woche(), W = w && w.woche || [], aus = { woche: W.length, mitNur: W.filter(s => s.nur).length, mehrereGruende: W.filter(s => (s.gr || []).length > 1).length, block: 0, ids: [], text: '' };
    const l = OBJ.map((o, d) => o.a === 'schicht' ? d : -1).filter(d => d >= 0); aus.schichtObjekte = l.length;
    for (const d of l) { act('ding:' + d); const h = [...document.querySelectorAll('#seite h4')].find(x => /Probleme auf dieser Schicht/.test(x.textContent)); if (h) { aus.block++; if (aus.ids.length < 4) aus.ids.push(d); if (!aus.text) { let t = h.textContent, e = h.nextElementSibling; while (e && !/^H4$/.test(e.tagName)) { t += ' · ' + e.textContent; e = e.nextElementSibling; } aus.text = t.slice(0, 420); } } }
    // die Handgriffe: welcher Satz steht im Fenster?
    const sorten = new Map(); OBJ.forEach((o, d) => (o.h || []).forEach((n, i) => { if (!sorten.has(n)) sorten.set(n, [d, i]); })); const mit = [], ohne = [];
    for (const [n, [d, i]] of sorten) { act('geste:' + d + ':' + i); const t = document.querySelector('#fenster')?.innerText || ''; (/im Bildschirm „/.test(t) ? mit : ohne).push(n); if (/In der App öffnet sich hier/.test(t)) aus.alterSatz = (aus.alterSatz || 0) + 1; act('zu'); }
    return Object.assign(aus, { griffSorten: sorten.size, mitBildschirm: mit.length, ohneBildschirm: ohne, ngHaeuser: Object.values(HAUS).filter(h => /Nicht gelesen:|Ein Teil ist nicht gelesen/.test(h.a)).length });
  });
  console.log(w, JSON.stringify(r), 'Fehler:', err.length, err.slice(0, 2).join(' | '));
  if (r.ids.length) { await p.evaluate(d => { act('raus'); act('ding:' + d); }, r.ids[0]); await p.waitForTimeout(1500); await p.evaluate(() => { const h = [...document.querySelectorAll('#seite h4')].find(x => /Probleme auf dieser Schicht/.test(x.textContent)); if (h) h.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/l14-${w}.png` }); }
  await p.close();
}
await b.close();
