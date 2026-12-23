// „Nächste Woche“ ohne Hintergrund (naechste.js, vorn): dieselben Antworten, und der Rechner dieser Woche steht danach wieder auf dieser Woche.
import { probe } from './lib.mjs';
const gut = await probe('test-54b-naechste-ohne-hintergrund', process.argv[2], async T => {
  const P = T.pruefe, ruhe = async () => { await T.p.waitForTimeout(250); await T.warte('R.laeuft===0&&NAECHSTE.laeuft===0', 90000); await T.p.waitForTimeout(300); };
  await T.js(() => { window.Worker = function () { throw new Error('kein Hintergrund'); }; S.ruhig = true; profil('gf'); modus(2); act('sim:0'); }); await ruhe(); const lage = () => T.js(() => JSON.stringify([RECHNER.stand(), RECHNER.frage({ art: 'woche' }, R.AN0).woche])), vor = await lage();
  await T.js(() => { act('spAuf:' + SPIEL.zeilen().tag.find(q => q.n === 'Person einplanen').k); act('nwo:1'); }); await ruhe();
  const E = await T.js(() => ({ bg: NAECHSTE.imHintergrund, w: JSON.stringify(NAECHSTE.ohne().w.woche) })); P('Vorn gerechnet', !E.bg); P('Diese Woche steht danach wieder da', (await lage()) === vor);
  const direkt = await T.js(() => { const d = { ma: MA.map(m => m.n), bs: BS.map(b => b.n) }; RECHNER.los({ ...d, kern: ZUSATZ.kern.naechste.kern }); const w = JSON.stringify(RECHNER.frage({ art: 'woche' }, R.AN0).woche); RECHNER.los({ ...d, kern: ZUSATZ.kern }); return w; }); P('Dieselbe Antwort wie der Rechenkern', E.w === direkt);
});
process.exit(gut ? 0 : 1);
