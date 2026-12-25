// Abnahme 39 · Größen: 320, 360, 390, 504, 768, 950, 951 und 1440 bei 200 % (das ist ein Fenster von 720 × 450). Punkt 23 der Liste des Chefs.
// Erwartet: Nichts läuft seitlich aus dem Bild. Im Kopf liegt kein Text unter einem Knopf und kein Knopf unter einem anderen. Der volle Knopf ist frei und ganz zu sehen.
//   node abnahme/test-39-groessen.mjs x.html
import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'); import { oeffne, alsFn } from './lib.mjs';
const f = path.resolve(process.argv[2] || 'x.html'), erg = [], pruefe = (n, ok, m = '') => { erg.push(!!ok); if (!ok) console.log('NICHT ERFÜLLT: ' + n + (m !== '' ? ' (' + m + ')' : '')); };
const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' }), L = [[320, 640], [360, 740], [390, 844], [504, 900], [768, 1024], [950, 700], [951, 700], [720, 450]]; let i = 0;
const einer = async () => { while (i < L.length) {
  const [w, h] = L[i++], N = `${w} × ${h}`, c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: w < 951, isMobile: w < 951 }), p0 = await c.newPage(), err = []; p0.on('pageerror', e => err.push(String(e).slice(0, 140))); const p = await oeffne(p0, f);
  await p.waitForFunction(alsFn('window.FERTIG===1'), null, { timeout: 60000 }); await p.evaluate(() => { S.ruhig = true; });
  for (const [n, a] of [['Jetzt', 'modus:0'], ['Verlauf', 'modus:1'], ['Ersatz', 'modus:2'], ['Die Planempfehlung', 'motor:3'], ['Vorschau', 'modus:3'], ['Autopilot', 'motor:8']]) {
    await p.evaluate(a => { act('zu'); act(a); }, a); await p.waitForTimeout(700);
    const q = await p.evaluate(() => {
      const sicht = e => { for (let x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).clipPath !== 'none') return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, H = document.querySelector('#rahmen header'), K = [...H.querySelectorAll('button,a')].filter(sicht), T = [], roll = e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 2) return true; return false; };
      const w = document.createTreeWalker(H, 4); while (w.nextNode()) { const t = w.currentNode, e = t.parentElement; if (!t.textContent.trim() || !sicht(e)) continue; const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if (!r.width) continue; for (const k of K) { if (k.contains(e)) continue; const s = k.getBoundingClientRect(); if (r.right > s.left + 1 && r.left < s.right - 1 && r.bottom > s.top + 1 && r.top < s.bottom - 1) T.push(t.textContent.trim() + ' auf ' + (k.dataset.do || k.id)); } }
      for (const k of K) for (const l of K) { if (k === l || k.contains(l) || l.contains(k)) continue; const r = k.getBoundingClientRect(), s = l.getBoundingClientRect(); if (r.left < s.right - 1 && s.left < r.right - 1 && r.top < s.bottom - 1 && s.top < r.bottom - 1) T.push((k.dataset.do || k.id) + ' über ' + (l.dataset.do || l.id)); }
      const raus = [...document.querySelectorAll('#rahmen :is(button,h1,h2,h3,p,select,input)')].filter(e => !e.closest('#welt,#schilder,#motoren,svg') && !e.classList.contains('s') && sicht(e) && !roll(e)).filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.left < -1; }).map(e => (e.dataset.do || e.id || e.tagName) + ' ' + e.textContent.trim().slice(0, 24));
      const x = [...document.querySelectorAll('#tafelR .haupt')].filter(sicht).pop(), r = x && x.getBoundingClientRect(), m = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { T: [...new Set(T)], raus, breit: document.documentElement.scrollWidth - innerWidth, haupt: !x || !!(m && x.contains(m) && r.bottom <= innerHeight + 1) };
    });
    pruefe(`${N} ${n}: Im Kopf liegt nichts übereinander`, !q.T.length, q.T.join(' | ')); pruefe(`${N} ${n}: Nichts läuft seitlich aus dem Bild`, q.breit <= 1 && !q.raus.length, q.breit + ' ' + q.raus.slice(0, 4).join(' | ')); pruefe(`${N} ${n}: Der volle Knopf ist frei`, q.haupt);
  }
  pruefe(`${N}: Kein Fehler der Seite`, !err.length, err.join(' | ')); await c.close();
} };
await Promise.all([einer(), einer(), einer()]); await b.close(); const gut = erg.filter(Boolean).length; console.log('test-39', gut + '/' + erg.length, gut === erg.length ? 'in Ordnung' : 'FEHLER'); process.exit(gut === erg.length ? 0 : 1);
