// Sucht Beträge, bei denen das „€“ (oder „Std.“, „km“, „Min.“) allein auf die nächste Zeile rutscht. Ausgabe ohne Betrag: nur Ort (Klassen), Einheit, Anzahl.
//   node umbruch.mjs <datei.html> [breite]
import { createRequire } from 'node:module'; import path from 'node:path';
const { chromium } = createRequire('/tmp/claude-0/s/431028195639/scratchpad/final/abnahme/lib.mjs')('playwright');
const f = path.resolve(process.argv[2]), w = +(process.argv[3] || 1440), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: w < 700 ? 844 : 900 }, isMobile: w < 700, hasTouch: w < 700 });
await p.goto('file://' + f); await p.waitForFunction(() => window.FERTIG === 1, null, { timeout: 60000 });
const suche = () => p.evaluate(() => { const aus = []; const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = tw.nextNode())) { const t = n.nodeValue; const rx = /(\d)([ \u00a0])(€|Std\.|km|Min\.)/g; let m; if (!n.parentElement || !n.parentElement.getClientRects().length) continue;
    while ((m = rx.exec(t))) { const r1 = document.createRange(); r1.setStart(n, m.index); r1.setEnd(n, m.index + 1); const r2 = document.createRange(); r2.setStart(n, m.index + 2); r2.setEnd(n, m.index + 2 + m[3].length);
      const a = r1.getBoundingClientRect(), c = r2.getBoundingClientRect(); if (a.height && c.height && Math.abs(a.top - c.top) > a.height * 0.6) { const e = n.parentElement; aus.push(m[3] + ' @ ' + [e.parentElement && e.parentElement.parentElement ? e.parentElement.parentElement.className.split(' ')[0] : '', e.parentElement ? e.parentElement.className.split(' ')[0] : '', e.tagName.toLowerCase() + (e.className ? '.' + String(e.className).split(' ')[0] : '')].join(' > ')); } } }
  return aus; });
const gef = new Map(); const merk = async wo => { for (const x of await suche()) gef.set(x, (gef.get(x) || new Set()).add(wo)); };
const tu = async d => { try { await p.evaluate(d => act(d), d); } catch (e) { /* Befehl gibt es nicht */ } await p.waitForTimeout(350); try { await p.waitForFunction(() => R.laeuft === 0, null, { timeout: 120000 }); } catch (e) {} await p.waitForTimeout(250); await merk(d); };
for (const d of ['modus:0', 'folgen', 'folgenZu', 'modus:2', 'sim:1', 'sim:2', 'sim:3', 'sim:4', 'sim:5', 'modus:3', 'modus:1', 'modus:0', 'fall:1', 'fall:1', 'fall:1', 'folgen', 'folgenZu', 'legende', 'zu', 'liste', 'zu', 'haus:fuhrpark', 'raus', 'haus:unterkunft', 'raus', 'haus:rechnung', 'raus']) await tu(d);
console.log(path.basename(f), w, gef.size ? [...gef].map(([k, v]) => k + '  [' + [...v].slice(0, 3).join(', ') + ']').join('\n  ') : 'kein Umbruch zwischen Zahl und Einheit gefunden'); await b.close();
