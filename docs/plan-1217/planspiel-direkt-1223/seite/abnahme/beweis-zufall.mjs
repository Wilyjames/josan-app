// BEWEIS DER MOTOREN, viele zufällige Wochen ohne Bildschirm: der Rechenkern der Seite (kern.js, wenn-welt.js, rechner.js) gegen die Gegenrechnung (beweis-orakel.mjs).
//   PS_APP_DATEN=<daten.json> node abnahme/beweis-zufall.mjs [Anzahl] [erste Nummer]
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import * as O from './beweis-orakel.mjs';
const H = path.join(import.meta.dirname, '..'), C = vm.createContext({ console, Intl, URL, TextEncoder, TextDecoder, structuredClone, performance }); vm.runInContext(['kern/kern.js', 'wenn-welt.js', 'rechner.js'].map(f => fs.readFileSync(path.join(H, f), 'utf8')).join('\n;\n') + '\n;this.RECHNER=RECHNER;', C);
const { kernVon, BAUN } = await import('./beweis-welt.mjs');
const zufall = n => () => { n |= 0; n = n + 0x6D2B79F5 | 0; let t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ZEIT = [['06:00', '14:00'], ['14:00', '22:00'], ['22:00', '06:00'], ['07:00', '17:00'], ['20:00', '05:30'], ['08:00', '14:00'], ['18:00', '06:00'], ['00:00', '08:00'], ['06:00', '10:00'], ['11:00', '15:00'], ['16:00', '20:00']], MO = [['2026-12-21', '21.12-27.12.26'], ['2026-12-28', '28.12-03.01.27'], ['2027-01-04', '04.01-10.01.27'], ['2027-03-22', '22.03-28.03.27'], ['2026-10-19', '19.10-25.10.26']];
function welt(nr) {
  const z = zufall(nr), w = n => Math.floor(z() * n), ja = p => z() < p, [mo, wk] = MO[w(5)], nP = 2 + w(4), nS = 2 + w(4), mitA = ja(.5), ID = 'ABCDEFGH'.split(''), leute = {}, autos = {}, schichten = [];
  for (let i = 0; i < nP; i++) leute[ID[i]] = { fn: ja(.3) ? ['100', '150'] : ja(.7) ? ['100'] : ['150'], ...(ja(.15) ? { bis: O.plus(mo, 2 + w(4)) } : {}), ...(ja(.25) ? { weg: [O.plus(mo, w(7))] } : {}), ...(ja(.15) ? { nein: [O.plus(mo, w(7))] } : {}), ...(ja(.2) ? { schein: 'ungueltig' } : {}) };
  if (mitA) for (let i = 0; i < 1 + w(3); i++) autos['V' + i] = { ...(ja(.5) ? { fahrer: ID[w(nP)] } : {}), ...(ja(.15) ? { werkstatt: 1 } : {}), ...(ja(.2) ? { tuevBis: O.plus(mo, w(6)) } : {}), sitze: 1 + w(4) };
  const frei = new Map(); for (let i = 0; i < nS; i++) { const [von, bis] = ZEIT[w(ZEIT.length)], tag = O.plus(mo, w(7)), posten = ja(.2) ? { 100: 1, 150: 1 } : ja(.15) ? { 100: 2 } : { [ja(.7) ? 100 : 150]: 1 }, s = { id: 's' + i, tag, von, bis, posten, team: [], bau: w(3), ...(mitA && ja(.6) ? { auto: 1 } : {}) }, q = O.zeit(s);
    if (ja(.45)) for (const [fn, n] of Object.entries(posten)) for (let k = 0; k < n; k++) { const wer = ID.slice(0, nP).find(p => leute[p].fn.includes(fn) && !s.team.some(t => t[0] === p) && !(frei.get(p) || []).some(x => x.von < q.bis + 660 && q.von < x.bis + 660)); if (wer) { s.team.push([wer, fn]); frei.set(wer, [...(frei.get(wer) || []), q]); } } schichten.push(s); }
  return { n: 'Zufall ' + nr, wk, jetzt: [O.plus(mo, w(4)), ['05:00', '08:00', '11:30', '23:15'][w(4)]], leute, autos, schichten };
}
const N = +process.argv[2] || 300, ab = +process.argv[3] || 1; let gut = 0; const t0 = Date.now(), zeiten = [];
for (let nr = ab; nr < ab + N; nr++) {
  const f = welt(nr), { kern, eid, pid, fid, K0 } = kernVon(f), e = O.rechne(f), back = Object.fromEntries(Object.entries(eid).map(([a, c]) => [c, a])), P = Object.fromEntries(Object.keys(pid).map((x, i) => [K0.p[i], x])), F = Object.fromEntries(Object.keys(fid).map((x, i) => [K0.f[i], x])); C.D = JSON.stringify({ kern, ma: Array(200).fill('Person'), bs: BAUN }); const t = performance.now();
  const r = JSON.parse(vm.runInContext("RECHNER.los(JSON.parse(D)); JSON.stringify([RECHNER.frage({art:'ziel',zid:'woche'},RECHNER.AN0),RECHNER.frage({art:'woche'},RECHNER.AN0)])", C)); zeiten.push(performance.now() - t); const [z, w] = r, x = [];
  const lies = l => ({ min: l.reduce((n, s) => n + s.min, 0), n: l.length, v: Object.fromEntries(l.map(s => [back[s.id], { neu: s.bes.map(q => P[q.p]), a: s.fz && s.fz.art !== 'bleibt' ? F[s.fz.f] : undefined }])) });
  if (!z.gelesen || !w.gelesen) x.push('nicht gelesen ' + (z.grund || w.grund)); else {
    const ids = z.stunden.map(s => back[s.id]).sort().join(), off = z.stunden.reduce((n, s) => n + s.off, 0), Z = lies(z.s), W = lies(w.opt[0] ? w.opt[0].wahl.filter(s => s.bis > kern.jetzt) : []);
    if (ids !== [...e.offen].sort().join()) x.push(`offen: erwartet ${e.offen} gerechnet ${ids}`); if (off !== e.offMin) x.push(`Minuten: ${e.offMin} / ${off}`); if (Z.min !== e.rettbar) x.push(`Ziel rettet: erwartet ${e.rettbar} gerechnet ${Z.min}`); if (W.min !== e.rettbar) x.push(`Empfehlung rettet: erwartet ${e.rettbar} gerechnet ${W.min}`); for (const q of [Z, W]) O.pruefe(f, q.v).forEach(y => x.push(y)); }
  if (x.length) { console.log('FALSCH Nr.', nr, x.join(' · ')); if (process.env.ZEIG) console.log(JSON.stringify(f), JSON.stringify(e.wahl), JSON.stringify(z.s && lies(z.s).v), JSON.stringify(w.opt && w.opt[0] && lies(w.opt[0].wahl).v)); } else gut++;
}
zeiten.sort((a, b) => a - b); console.log(`${gut} von ${N} zufälligen Wochen gleich · Rechenzeit je Woche: Mitte ${zeiten[N >> 1].toFixed(0)} ms, längste ${zeiten[N - 1].toFixed(0)} ms · ${Math.round((Date.now() - t0) / 1000)} s`); process.exit(gut === N ? 0 : 1);
