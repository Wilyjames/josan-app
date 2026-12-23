// L6 · „Als Projekt vorbereiten“: nur an der direkten Seite (PS_DIREKT), wo die App antwortet. Ohne Marke kein Knopf ; keine Namen, kein Preis in der Nachricht.
import { probe, direktDa } from './lib.mjs';
if (!direktDa) { console.log('test-26-projekt: braucht PS_DIREKT'); process.exit(2); }
const gut = await probe('test-26-projekt', process.argv[2], async T => {
  const neu = () => T.js(() => { const t = KERN.plusTage(ZUSATZ.kern.heute, 1), x = { tage: [t, KERN.plusTage(t, 1)], von: '06:00', bis: '14:30', posten: [{ funktion: '100', anzahl: 2 }, { funktion: '150', anzahl: 1 }], fz: 1, bett: 0 }; AN.wenn = [{ id: 'e1', art: 'neu', bn: 'Probe Nord', v: 'A', A: x, B: { ...x, tage: [t] } }]; AN.geaendert(); act('wasWaere'); return t; });
  await T.js(() => sessionStorage.removeItem('josan-planspiel-projekt-an')); await neu(); await T.rechnet(); T.pruefe('Ohne die Marke der App: kein Knopf', await T.js(() => !!document.querySelector('[data-ww-var]') && !document.querySelector('[data-do^="projektVor"]')));
  await T.js(() => sessionStorage.setItem('josan-planspiel-projekt-an', '1')); const t = await neu(); await T.rechnet(); T.pruefe('Mit der Marke: ein Knopf je Variante', (await T.js(() => document.querySelectorAll('[data-do^="projektVor"]').length)) === 2);
  await T.hin('[data-do^="projektVor"]'); await T.bild('knopf'); await T.klick('[data-do="projektVor:e1:A"]'); T.pruefe('Die App wird einmal gefragt', (await T.gefragt('projekt')) === 1);
  const m = await T.letzte('projekt'); T.pruefe('Die Nachricht trägt Ort, Tage und Bedarf', m.kanal === 'josan-planspiel' && JSON.stringify(m.projekt) === JSON.stringify({ ort: 'Probe Nord', von: t, tage: 2, stundenJeTag: 8, team: [{ funktion: 'Sicherungsposten', anzahl: 2 }, { funktion: 'Sakra', anzahl: 1 }] }), JSON.stringify(m.projekt));
  T.pruefe('Kein Name und kein Preis geht hinaus', await T.js(s => !MA.some(p => p.n && s.includes(p.n)) && !/€|preis|satz/i.test(s), JSON.stringify(m)));
  await T.app({ von: undefined, kanal: 'josan-planspiel', v: 1, art: 'stand', ruf: m.ruf, stand: 'offen', satz: '„Neues Projekt“ ist in der App offen und vorausgefüllt. Angelegt wird erst mit „Anlegen“.' }); T.pruefe('Die Antwort der App steht am Knopf', /ist in der App offen/.test(await T.text('[data-projektvor="e1A"]')) && !/ist in der App offen/.test(await T.text('[data-projektvor="e1B"]')));
  await T.klick('[data-do="projektVor:e1:B"]'); const m2 = await T.letzte('projekt'); T.pruefe('Variante B geht mit ihren eigenen Tagen', m2.projekt.tage === 1 && m2.ruf !== m.ruf); await T.p.waitForTimeout(5300); T.pruefe('Keine Antwort: die Seite sagt es', /antwortet nicht. Es ist nichts passiert/.test(await T.text('[data-projektvor="e1B"]'))); await T.bild('still');
  T.pruefe('Die Probe ist noch da, nichts übernommen', await T.js(() => AN.wenn.length === 1 && AN.genommen.length === 0));
});
process.exit(gut ? 0 : 1);
