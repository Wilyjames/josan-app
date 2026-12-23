// R.2 · „Einstellen“: Der Wert, den die App empfiehlt, ist schon ausgefüllt, ein Knopf genügt. Nichts zählt vor dem Knopf.
import { probe } from './lib.mjs';
const gut = await probe('test-44-empfohlen', process.argv[2], async T => {
  const auf = async h => { await T.js(h => { act('zu'); modus(0); act('haus:' + h); act('einst:' + h); }, h); await T.p.waitForTimeout(300); return T.text('#seite'); };
  await T.js(() => profil('ad')); let t = await auf('chefin'); const x = await T.js(() => EMPFOHLEN.von('chefin'));
  T.pruefe('Der empfohlene Wert der App steht da, mit Grund', x.length === 1 && t.includes('Empfohlen') && t.includes(x[0].neu) && t.includes(x[0].warum), t.slice(0, 500)); T.pruefe('Vorher zählt nichts', await T.js(() => !Object.keys(S.ein.chefin || {}).length && !Object.keys(EINST.P.w).length)); await T.bild('empfohlen');
  await T.klick('[data-do="empNimm"]'); await T.p.waitForTimeout(300); const f = await T.text('#fenster'); T.pruefe('Ein Knopf: Vorher, neu, und die Frage', /Vorher/.test(f) && f.includes(x[0].neu) && /übernehmen/i.test(f), f.slice(0, 300)); T.pruefe('Genau dieser Wert ist eingetragen', await T.js(() => JSON.stringify(S.ein.chefin) === JSON.stringify({ [EMPFOHLEN.von('chefin')[0].i]: EMPFOHLEN.von('chefin')[0].wert }))); await T.js(() => { act('zu'); S.ein = {}; });
  t = await auf('einsatzleitung'); T.pruefe('Gilt er schon, sagt es das, ohne Knopf', /97 % gilt schon/.test(t) && !(await T.js(() => !!document.querySelector('[data-do="empNimm"]'))), t.slice(0, 400));
  t = await auf('sakra'); T.pruefe('Hat die App keinen, steht das da', /keinen besseren Vorschlag/.test(t));
  await T.js(() => { ZUSATZ.planspielRechte = { lesen: true, simulieren: true, einstellen: true, tief: false }; profil('el'); }); t = await auf('chefin'); await T.js(() => act('empNimm')); T.pruefe('Einsatzleitung: Ziele stellt der Administrator ein, auch nicht auf Umwegen', /Nur der Administrator stellt diesen Wert ein/.test(t) && !(await T.js(() => !!document.querySelector('[data-do="empNimm"]'))) && (await T.js(() => !Object.keys(S.ein.chefin || {}).length)), t.slice(0, 500));
  T.pruefe('Nichts läuft über', await T.js(() => document.documentElement.scrollWidth <= innerWidth + 1 && !/undefined|NaN|\[object/.test(document.getElementById('seite').innerText)));
});
process.exit(gut ? 0 : 1);
