/* Das Telefon drehen (887, B3.5) und die Karte unter dem Finger (887, C3.3): node abnahme/test-47-drehen.mjs <seite.html>
   Erwartet: Nach dem Drehen und zurück stehen dieselbe Ansicht, derselbe Gegenstand, dasselbe Fenster, der angefangene Text und dieselbe Stelle im Text da.
   Der Finger auf der Karte schiebt die Karte, der Finger auf der Tafel rollt die Tafel: Keiner hält den anderen fest, und die Seite selbst ist nie höher als das Bild. */
import { createRequire } from 'node:module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const seite = process.argv[2], F = []; let n = 0; const pruefe = (t, ok, w = '') => { n++; if (!ok) { F.push(t); console.log(`NICHT ERFÜLLT: ${t} (${w})`); } else if (process.env.PS_LAUT) console.log('ok', t, w); };
const b = await chromium.launch(), HOCH = { width: 390, height: 844 }, QUER = { width: 844, height: 390 };
const cx = await b.newContext({ viewport: HOCH, hasTouch: true, isMobile: true, deviceScaleFactor: 1 }), p = await cx.newPage(), c = await cx.newCDPSession(p), FE = []; p.on('pageerror', e => FE.push(e.message));
await p.goto('file://' + (seite.startsWith('/') ? seite : process.cwd() + '/' + seite)); await p.waitForFunction('window.FERTIG===1', null, { timeout: 60000 }); await p.waitForTimeout(2500); await p.evaluate(() => { S.ruhig = true; });
const wisch = async (x, y0, y1) => { const q = (type, y) => c.send('Input.dispatchTouchEvent', { type, touchPoints: y == null ? [] : [{ x, y }] }); await q('touchStart', y0); for (let i = 1; i <= 10; i++) { await q('touchMove', y0 + (y1 - y0) * i / 10); await p.waitForTimeout(16); } await q('touchEnd'); await p.waitForTimeout(700); };
/* Was gerade zu sehen ist: Ansicht, Gegenstand, Titel, Fenster, Text im Feld und die oberste lesbare Zeile der Tafel */
const sehen = () => p.evaluate(() => {
  const s = document.getElementById('seite'), f = document.getElementById('fenster'), r = s.getBoundingClientRect(), T = document.getElementById('tafelR'), kopf = [...T.querySelectorAll('h1,h2')].find(e => e.getBoundingClientRect().width), fe = document.activeElement;
  const z = [...T.querySelectorAll('p,li,dt,dd,button,h2,h3,b')].filter(e => { const q = e.getBoundingClientRect(); return q.width && q.height && e.textContent.trim().length > 3 && !e.closest('.uebnav') /* klebt oben, ist keine Stelle im Text */; }), a = z.find(e => e.getBoundingClientRect().top >= r.top + 24);
  return { modus: S.modus, motor: S.motor, ding: String(S.ding || ''), karte: S.karte, haus: String(S.haus || ''), fall: S.fall, titel: kopf ? kopf.textContent.trim() : '', fenster: f.open ? (f.querySelector('h1,h2') || f).textContent.trim().slice(0, 60) : '', text: fe && /INPUT|TEXTAREA/.test(fe.tagName) ? fe.value : '', oben: a ? a.textContent.trim().slice(0, 50) : '', y: a ? Math.round(a.getBoundingClientRect().top - r.top) : 0, zeilen: z.map(e => [e.textContent.trim().slice(0, 50), Math.round(e.getBoundingClientRect().top - r.top)]), roll: Math.round(s.scrollTop), hoehe: document.scrollingElement.scrollHeight - innerHeight };
});
const drehe = async g => { await p.setViewportSize(g); await p.waitForTimeout(1100); };
/* Dieselbe Stelle: Die oberste Zeile von vorhin steht wieder dort, auf höchstens 24 Punkte. Die Zeile darüber darf dabei in den Rand rutschen, quer sind Zeilen anders hoch */
const dort = (a, q) => a.oben === q.oben || q.zeilen.some(([t, y]) => t === a.oben && Math.abs(y - a.y) <= 24);
const gleich = (x, y) => ['modus', 'motor', 'ding', 'karte', 'haus', 'fall', 'titel', 'fenster', 'text'].filter(k => x[k] !== y[k]).map(k => `${k}: ${x[k]} → ${y[k]}`);
const LAGEN = [
  ['Jetzt', () => { act('zu'); act('modus:0'); }], ['Vorschau', () => { act('zu'); act('modus:3'); }], ['Die Planempfehlung', () => { act('zu'); act('motor:3'); }], ['Autopilot', () => { act('zu'); act('motor:8'); }],
  ['Gegenstand', () => { act('zu'); act('modus:0'); act('ding:0'); }], ['Haus', () => { act('zu'); act('modus:0'); act('haus:' + F().haus); }], ['Legende', () => { act('zu'); act('modus:0'); act('legende'); }],
];
for (const [name, tun] of LAGEN) {
  await p.evaluate(tun);
  await p.waitForTimeout(900); await p.evaluate(() => { const s = document.getElementById('seite'); S.bl = 'gross'; dispatchEvent(new Event('resize')); s.scrollTop = 0; }); await p.waitForTimeout(400);
  await p.evaluate(() => { const s = document.getElementById('seite'); s.scrollTop = Math.min(900, (s.scrollHeight - s.clientHeight) * .5); }); await p.waitForTimeout(300);
  const a = await sehen(); await drehe(QUER); const q = await sehen(); await drehe(HOCH); const z = await sehen();
  pruefe(`${name}: quer steht dasselbe da`, !gleich(a, q).length, gleich(a, q).join(' | ')); pruefe(`${name}: zurück gedreht steht dasselbe da`, !gleich(a, z).length, gleich(a, z).join(' | '));
  if (a.roll > 40) { pruefe(`${name}: quer steht dieselbe Stelle oben`, dort(a, q), `${a.oben} → ${q.oben} (${a.roll} → ${q.roll})`); pruefe(`${name}: zurück gedreht steht dieselbe Stelle oben`, dort(a, z), `${a.oben} → ${z.oben} (${a.roll} → ${z.roll})`); }
  pruefe(`${name}: Die Seite selbst ist nie höher als das Bild`, [a, q, z].every(x => x.hoehe <= 1), [a, q, z].map(x => x.hoehe).join());
}
/* Ein angefangener Text */
await p.evaluate(() => { act('zu'); act('modus:0'); act('suche'); }); await p.waitForTimeout(700); const feld = await p.evaluate(() => { const e = document.querySelector('#fenster input'); if (!e) return false; e.focus(); return true; });
if (feld) { await p.keyboard.type('Sakr'); await p.waitForTimeout(300); const a = await sehen(); await drehe(QUER); const q = await sehen(); await drehe(HOCH); const z = await sehen(); pruefe('Suche: Der angefangene Text bleibt', a.text === 'Sakr' && q.text === 'Sakr' && z.text === 'Sakr', [a, q, z].map(x => x.text || '(leer)').join(' → ')); } else pruefe('Suche: Das Feld ist da', false);
/* Der Finger */
await p.evaluate(() => { act('zu'); act('modus:0'); S.bl = 'halb'; dispatchEvent(new Event('resize')); }); await p.waitForTimeout(700);
for (const [g, G] of [['hoch', HOCH], ['quer', QUER]]) {
  await drehe(G); const m = await p.evaluate(() => { const r = document.getElementById('szene').getBoundingClientRect(), t = document.getElementById('seite').getBoundingClientRect(); return { kx: r.left + r.width * .25, ky0: r.top + 74, ky1: r.top + 214, tx: t.left + t.width / 2, ty0: t.bottom - 60, ty1: t.top + 60 }; }), py = () => p.evaluate(() => S.py), v = (await p.evaluate(() => { act('plus'); act('plus'); }), await py());
  await wisch(m.kx, m.ky0, m.ky1); const w = await py(); pruefe(`Finger ${g}: Auf der Karte bewegt er die Karte`, Math.abs(w - v) > 20, `${v} → ${w}`);
  if (g === 'hoch') { await p.evaluate(() => { S.bl = 'gross'; dispatchEvent(new Event('resize')); }); await p.waitForTimeout(500); }
  await p.evaluate(() => { document.getElementById('seite').scrollTop = 0; }); await wisch(m.tx, m.ty0, m.ty0 - 150); const r = (await sehen()).roll; pruefe(`Finger ${g}: Gleich danach rollt die Tafel`, r > 60, r + ' gerollt');
}
pruefe('Keine Fehler der Seite', !FE.length, FE.slice(0, 3).join(' | ')); await b.close(); console.log(`test-47 ${n - F.length}/${n} ${F.length ? 'FEHLER' : 'in Ordnung'}`); if (F.length) process.exitCode = 1;
