// BEWEIS DER MOTOREN (Chef, 25.12.2026: „Est-ce que les calculs sont bons ?“): Jede erfundene Woche geht durch die gebaute Seite ; was auf dem Schirm steht, wird mit der Gegenrechnung verglichen (beweis-orakel.mjs, die nichts vom Rechenkern kennt).
//   PS_NUR=1440|390 PS_DIREKT=<ordner> PS_APP_DATEN=<daten.json> node abnahme/beweis-motoren.mjs [Teil des Namens]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib';
import { start } from '../direkt-pruefstand.mjs'; import { FAELLE } from './beweis-faelle.mjs'; import * as O from './beweis-orakel.mjs'; import { P, D3, K0, kernVon } from './beweis-welt.mjs';
const { chromium } = createRequire(import.meta.url)('playwright'), B = +(process.env.PS_NUR || 1440), nur = process.argv[2] || '';
/* ohne die Fälle der Musterwoche: Auf dem Schirm steht dann nur, was aus der erfundenen Woche kommt */
const D2 = (() => { const t = String(P.d2).trim(), d = JSON.parse(t[0] === '{' ? t : zlib.inflateRawSync(Buffer.from(t, 'base64')).toString('utf8')); d.f = []; return JSON.stringify(d); })();
const srv = await start(path.resolve(process.env.PS_DIREKT)), b = await chromium.launch(), aus = [], faktor = B < 700 ? 4 : 1;
for (const f of FAELLE.filter(x => !nur || x.n.includes(nur))) {
  const { kern, eid, pid, fid } = kernVon(f), e = O.rechne(f), zurueck = Object.fromEntries(Object.entries(eid).map(([a, c]) => [c, a])), werP = Object.fromEntries(Object.keys(pid).map((x, i) => [K0.p[i], x])), werF = Object.fromEntries(Object.keys(fid).map((x, i) => [K0.f[i], x])), nFn = f.schichten.filter(s => s.ohneFn).length;
  const p = await b.newPage({ viewport: { width: B, height: B < 700 ? 844 : 900 }, isMobile: B < 700, hasTouch: B < 700 }), ms = kern.jetzt * 6e4, fehler = []; p.on('pageerror', x => fehler.push(String(x.message).slice(0, 160)));
  await p.addInitScript(t0 => { const D = Date, v = t0 - D.now(); window.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + v); } static now() { return D.now() + v; } }; window.KURZ_OFFEN = 1; }, ms + 3000);
  await p.goto(srv.url); await p.waitForFunction(() => window.POST && POST.some(m => m.art === 'bereit'), null, { timeout: 30000 });
  await p.evaluate(m => schick(m), { art: 'stand', gelesen: new Date(ms).toISOString(), quelle: 'direkt', d1: P.d1, d2: D2, d3: JSON.stringify({ ...D3, kern, dossier1225: true, ruhe: true, vorab: {} }), nichtGelesen: [] });
  let r = null; for (let i = 0; i < 600 && !r; i++) { for (const q of p.frames()) if (/\/stadt\.html$/.test(q.url().split('?')[0])) try { if (await q.evaluate(() => window.FERTIG === 1 && window.frameElement.className === '')) r = q; } catch (x) { /* der Rahmen lädt */ } if (!r) await p.waitForTimeout(50); }
  if (!r) { aus.push({ n: f.n, fehler: ['Seite geht nicht auf'] }); await p.close(); continue; }
  const s = await r.evaluate(async () => {
    const w = ms => new Promise(x => setTimeout(x, ms)), bis = async (fn, n = 400) => { for (let i = 0; i < n; i++) { const v = fn(); if (v) return v; await w(25); } return null; }, t = q => { const x = document.querySelector('#tafelR ' + q); return x ? x.innerText.replace(/\s+/g, ' ').trim() : ''; };
    const z = await bis(() => R.ziel('woche')), wo = await bis(() => R.woche()), o = {}; await w(100);
    o.z = z && { gelesen: z.gelesen, grund: z.grund, l: (z.stunden || []).map(x => [x.id, x.off]), ziele: (z.ziele || []).map(y => [y.id, ZIELP.offenVon(y), y.n]), voll: z.voll }; o.lage = wo && wo.lage && wo.lage.d;
    const k = KOMB()[0]; o.k = k ? k.x.wahl.map(x => ({ id: x.id, min: x.min, neu: x.bes.map(q => q.p), f: x.fz && x.fz.art !== 'bleibt' ? x.fz.f : -1 })) : [];
    act('motor:1'); await w(150); await bis(() => document.querySelector('.zp.mk') && !document.querySelector('.zp.mk').hasAttribute('data-wartet')); o.m1 = t('.mk-a');
    act('motor:3'); await w(150); await bis(() => document.querySelector('.zp.mk') && !document.querySelector('.zp.mk').hasAttribute('data-wartet')); o.m3 = t('.mk-a'); o.m3n = t('.mk>.zp-neben');
    act('motor:0'); await w(150); o.karten = [...document.querySelectorAll('#tafelR .zp-karte')].map(x => x.innerText.replace(/\s+/g, ' ').trim());
    const i = z && z.gelesen ? (ZIELE() || []).findIndex(y => y.id === 'woche') : -1; if (i >= 0) { act('zielA:' + i); await w(200); await bis(() => { const h = document.querySelector('.zp h2'); return h && !/^Ich suche/.test(h.innerText); }); o.b = t('.zp h2'); o.danach = t('.zp-danach'); o.fehlt = t('.zp-fehlt'); }
    return o;
  }).catch(x => ({ bruch: String(x.message).slice(0, 200) }));
  await p.close(); const soll = e.offen.length + nFn, wahl = Object.fromEntries((s.k || []).map(x => [zurueck[x.id] || x.id, { neu: x.neu.map(i => werP[i]), a: werF[x.f] }])), min = (s.k || []).reduce((n, x) => n + x.min, 0), ids = ((s.z || {}).l || []).map(x => zurueck[x[0]] || x[0]).sort().join(), f_ = [];
  const gleich = (was, a, c) => { if (a !== c) f_.push(`${was}: erwartet ${a}, gezeigt ${c}`); }, Z = Object.fromEntries(((s.z || {}).ziele || []).map(q => [q[0], q[1]]));
  if (s.bruch) f_.push(s.bruch); else if (!s.z || !s.z.gelesen) f_.push('nicht gelesen: ' + (s.z || {}).grund); else {
    gleich('offene Schichten', [...e.offen].sort().join(), ids); gleich('offene Minuten', e.offMin, s.z.l.reduce((n, x) => n + x[1], 0)); gleich('rettbare Minuten', e.rettbar, min); gleich('gerettete Schichten', e.gerettet, s.k.length); O.pruefe(f, wahl).forEach(x => f_.push('Vorschlag verletzt eine Regel: ' + x));
    gleich('Ziel „ganze Woche“', soll, Z.woche); const T0 = O.minute(f.jetzt[0], '00:00'), T = (a, c) => e.S.filter(x => x.bis > e.J && x.von >= a && x.von < c && (e.offen.includes(x.id) || x.ohneFn)).length; const tag = n => O.minute(O.plus(f.jetzt[0], n), '00:00'); if ('tage3' in Z) gleich('Ziel „3 Tage“', T(0, tag(3)), Z.tage3); else if (T(0, tag(3))) f_.push('Ziel „3 Tage“ fehlt'); if ('morgen' in Z) gleich('Ziel „morgen“', T(tag(1), tag(2)), Z.morgen);
    if (!soll) gleich('Satz Machbarkeit ohne Lücke', true, (f.schichten.length ? /^Ja\./ : /keine Schicht im Plan/).test(s.m1) || s.m1); if (soll) gleich('Satz Machbarkeit', `Nein. ${soll} ${soll === 1 ? 'Schicht ist' : 'Schichten sind'} noch nicht gesichert.`, s.m1); const m = /dann (?:ist|sind) (\d+)/.exec(s.m3 || ''); gleich('Satz Empfehlung', e.gerettet, m ? +m[1] : 0);
    const uebrig = soll - e.gerettet, d = /noch (\d+) Schicht/.exec(s.danach || ''), pe = /fehl(?:t|en) noch (\d+) Person/.exec(s.danach || ''); if (e.gerettet && !uebrig) gleich('Satz Ziel danach', true, /erreicht/.test(s.danach)); else if (e.gerettet && d) gleich('Satz Ziel danach', uebrig, +d[1]); else if (e.gerettet && !pe) f_.push('Satz Ziel danach fehlt: ' + s.danach); if (!e.gerettet && soll) gleich('Satz Ziel', 'Hier fehlt etwas', s.b);
  }
  f_.push(...fehler); aus.push({ n: f.n, soll: { offen: e.offen, min: e.offMin, rettbar: e.rettbar, n: e.gerettet }, ist: s, fehler: f_ }); console.log((f_.length ? 'FALSCH ' : 'richtig ') + f.n + (f_.length ? '\n    ' + f_.join('\n    ') : ''));
}
fs.writeFileSync((process.env.PS_BILDER || '.') + `/beweis-${B}.json`, JSON.stringify(aus, null, 1)); console.log(`${aus.filter(x => !x.fehler.length).length} von ${aus.length} richtig`); await b.close(); srv.zu(); void faktor;
