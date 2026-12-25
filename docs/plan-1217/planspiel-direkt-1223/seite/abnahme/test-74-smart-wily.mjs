// Smart und Wily in der Tafel (smart-tafel.js, josan-antwort.js), Vertrag mit S2: Wily weiß, wo gefragt wurde ; er antwortet mehrmals auf dieselbe Frage ; sein Vorschlag ist der eine volle Knopf ; die drei Fragen kommen aus der App. Alles erfunden.
//   PS_NUR=1440 PS_DIREKT=… PS_APP_DATEN=… node abnahme/test-74-smart-wily.mjs
import { mitD3, probe } from './lib.mjs';
if (!process.env.PS_DIREKT) { console.log('Diese Probe läuft an der direkten Seite: PS_DIREKT und PS_APP_DATEN setzen'); process.exit(2); }
mitD3.ruhe = true; mitD3.dossier1225 = true;
const ok = await probe('test-74-smart-wily', null, async T => {
  await T.p.reload(); await T.warte('window.FERTIG===1'); const { p, js, pruefe } = T, w = ms => p.waitForTimeout(ms), K = { kanal: 'josan-planspiel', v: 1 };
  await js(() => { sessionStorage.setItem('josan-planspiel-josan-an', '1'); sessionStorage.removeItem('josan-smart-tafel-zu'); if (document.getElementById('fenster').open) zuF(); });
  await js(() => { S.ueb = S.ueb || 1; S.fall = S.fall; if (S.haus) act('raus'); act('modus:0'); });
  const faelle = [0, 1, 2, 3].map(i => ({ id: 'f' + i, titel: 'Erfundener Fall ' + i, ort: 'Ort ' + i, sonst: '', dossier: { id: 'f' + i, art: 'person', titel: 'Erfundener Fall ' + i, ort: 'Ort ' + i, modus: 'jetzt', schritteAus: [], dinge: [{ id: 'schicht:99-' + i, name: 'Ort ' + i, tag: '2031-01-06', gewaehlt: true }] } }));
  await T.app({ ...K, art: 'dossier-liste', nr: 1, stand: 'da', noch: 4, titel: 'Noch 4, dann ist deine Woche fertig', neben: '', dann: [], faelle, fertig: [] }, 1500);
  pruefe('Smart und Wily stehen in der Tafel', await js(() => !!document.querySelector('.smart .sm-wily') && document.querySelectorAll('.sm-fall').length === 3));
  const l1 = await T.letzte('josan-hier-fragen-lesen'); pruefe('die Seite fragt die App nach drei Fragen für die Fälle der Tafel', !!l1 && l1.hier && l1.hier.faelle.map(f => f.id).join() === 'f0,f1,f2', JSON.stringify(l1).slice(0, 200));
  await T.app({ von: 'josan-app', art: 'josan-hier-fragen', fragen: [{ text: 'Kurz eins?', frage: 'Lange Frage eins?' }, 'Frage zwei?', { text: 'Frage <b>drei?' }] }, 500);
  pruefe('sie stehen da, wie die App sie schickt', (await js(() => [...document.querySelectorAll('.sm-fragen button')].map(b => b.textContent).join('|'))) === 'Kurz eins?|Frage zwei?|Frage <b>drei?');
  await js(() => act('smartFrage:0')); await w(300); const q = await T.letzte('josan-hier'); pruefe('gefragt wird der ganze Satz, und Wily weiß, wo', q && q.text === 'Lange Frage eins?' && q.hier.faelle.length === 3 && !q.hier.haus, JSON.stringify(q).slice(0, 200));
  const sag = (antwort, stand = 'antwort') => T.app({ von: 'josan-app', art: 'josan-hier-stand', nr: q.nr, stand, antwort }, 500), da = () => js(() => document.getElementById('smartAntwort').innerText);
  await sag({ titel: 'Zwei passen.', saetze: [], fragen: [{ text: 'Beispiel eintragen', frage: 'Trag Beispiel ein', haupt: true }, { text: 'Andere Person', frage: 'Wer noch?' }] });
  const B = await js(() => { const v = b => getComputedStyle(b).backgroundColor, joh = document.querySelector('#smartAntwort .joh'); return { n: document.querySelectorAll('#smartAntwort .joh').length, h: joh && joh.offsetHeight, voll: joh && [...document.querySelectorAll('#tafelR button')].filter(b => b.offsetWidth && v(b) === v(joh)).length, t: joh && joh.innerText.trim() }; }); pruefe('sein Vorschlag ist der eine volle Knopf', B.n === 1 && B.t === 'Beispiel eintragen' && B.voll === 1 && B.h >= 44, JSON.stringify(B));
  await sag({ titel: 'Beispiel ist eingetragen, 07:50.', saetze: [], fragen: [{ text: 'Rückgängig', frage: 'Rückgängig' }] }); pruefe('eine zweite Antwort auf dieselbe Frage ersetzt die erste', /eingetragen, 07:50/.test(await da()) && !/Zwei passen/.test(await da()));
  await sag(null, 'nein'); await sag(null, 'liest'); pruefe('eine leere Meldung danach nimmt sie nicht weg', /eingetragen, 07:50/.test(await da()) && !!(await js(() => JOSANHIER.stand)));
  await js(() => act('josanDu:0')); await w(300); const r = await T.letzte('josan-hier'); pruefe('„Rückgängig“ geht denselben Weg und bleibt in der Tafel', r.nr > q.nr && r.text === 'Rückgängig' && (await js(() => !document.getElementById('fenster').open)));
  await T.app({ von: 'josan-app', art: 'josan-hier-stand', nr: q.nr, stand: 'antwort', antwort: { titel: 'Zu spät.' } }, 300); pruefe('eine Antwort auf eine alte Frage zählt nicht mehr', !/Zu spät/.test(await da()));
  await T.app({ von: 'josan-app', art: 'josan-hier-stand', nr: r.nr, stand: 'antwort', antwort: { titel: 'Zurückgenommen, 07:51.', saetze: [] } }, 300); await js(() => act('smartAntwZu'));
  await js(() => act('smartAuf:1')); await w(900); const l2 = await T.letzte('josan-hier-fragen-lesen'); pruefe('im Fall fragt sie für diesen Fall', !!l2.hier.dossier && l2.hier.dossier.id === 'f1' && l2.hier.tag === '2031-01-06' && !l2.hier.faelle, JSON.stringify(l2.hier).slice(0, 160));
  await js(() => { act('dosZu'); act('haus:fuhrpark'); }); await w(1200); const l3 = await T.letzte('josan-hier-fragen-lesen'), H = await js(() => HAUS.fuhrpark.n); pruefe('in einem Haus für dieses Haus, mit seinem Namen', l3.hier.haus === 'fuhrpark' && l3.hier.name === H && typeof l3.hier.raum === 'string', JSON.stringify(l3.hier).slice(0, 200));
  await js(() => act('raus')); await w(900); await js(() => sessionStorage.removeItem('josan-planspiel-josan-an'));
});
process.exit(ok ? 0 : 1);
