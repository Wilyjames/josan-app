// Abnahme 40 · Korrekturen: der alte Wert bleibt stehen (Punkt 25, 887-I3.1).
// Die erfundenen Korrekturen kommen in die Einträge, bevor der Verlauf das erste Mal offen ist, in der Form der App (direkt/korrektur.js): [was, alt, neu, Tage nach der Schicht].
//   node abnahme/test-40-korrektur.mjs x.html      1440 und 390
import { probe } from './lib.mjs';
await probe('test-40', process.argv[2], async (T) => {
  const text = s => T.js(s => (document.querySelector(s) || { textContent: '' }).textContent.replace(/\s+/g, ' ').trim(), s), zuF = () => T.js(() => { if (document.getElementById('fenster').open) document.getElementById('fenster').close(); });
  /* A: Die App liefert den alten Wert nicht (heutiger Stand): keine erfundene 0 */
  const ohne = await T.js(() => !KORREKTUR.da()); await T.js(() => act('korrekturen')); await T.p.waitForTimeout(300); const f0 = await text('#fenster');
  T.pruefe('A1 Liefert die App den alten Wert nicht, steht das da, und keine 0', ohne && /liefert den Wert von vorher noch nicht/.test(f0) && !/\b0 Korrektur|hat niemand/.test(f0), f0.slice(0, 120)); await zuF();
  await T.p.reload(); await T.p.waitForFunction('window.FERTIG===1'); await T.js(() => { REST.kor = 1; act('korrekturen'); }); await T.p.waitForTimeout(300); const f1 = await text('#fenster');
  T.pruefe('A2 Liefert sie ihn, und es gibt keine Korrektur, heißt es „niemand“', /hat niemand eine Uhrzeit/.test(f1), f1.slice(0, 120)); await zuF();
  /* B: drei Korrekturen, zwei davon an derselben Schicht */
  await T.p.reload(); await T.p.waitForFunction('window.FERTIG===1');
  // Die Nummer in FAKT zählt nur, was die Seite zeigt: Einträge, die die App nur für sich macht („saat“), fehlen dort (echt.js, EVT). In REST.e läge der erfundene Wert an einer anderen Zeile.
  const S0 = await T.js(() => { REST.kor = 1; const EV = REST.e.filter(e => !/saat/i.test(REST.ar[e[6]] || '')); const l = FAKT.filter(q => q.d >= 0 && q.b >= 0), a = l[l.length - 1], b = l.filter(q => q.d === a.d && q.i !== a.i).pop(), c = l.filter(q => q.d !== a.d && q.b !== a.b).pop(); EV[a.i][9] = ['Uhrzeit', '06:00–14:30', '07:00–15:30', 2]; if (b) EV[b.i][9] = ['Stand der Schicht', 'geplant', 'Problem', 0]; EV[c.i][9] = ['Vor Ort', 'durchgeführt', 'nicht durchgeführt', 0]; return { a: a.i, d: a.d, wer: a.wer, z: a.z, tag: a.tag, bn: BS[a.b].n, b: !!b, n: b ? 3 : 2, t: TAGL.findIndex(q => q.t === a.tag) }; });
  await T.js(t => { act('modus:1'); act('tag:' + t); }, S0.t); await T.p.waitForTimeout(500); const v = await text('#tafelR');
  T.pruefe('B1 Der Verlauf nennt an diesem Tag beide Werte auf der Baustelle', (v.includes('vorher 06:00–14:30, jetzt 07:00–15:30') || /\d Korrekturen in /.test(v)), v.slice(0, 200)); await T.bild('verlauf');
  const kn = await T.js(() => { const b = document.querySelector('#tafelR [data-do="korrekturen"]'); return b ? [b.innerText.replace(/\s+/g, ' '), b.getBoundingClientRect().height] : null; }); T.pruefe('B2 „Korrekturen“ steht im Verlauf, mit der Zahl', !!kn && new RegExp('\\b' + S0.n + '\\b').test(kn[0]) && kn[1] >= (T.klein ? 44 : 40), JSON.stringify(kn));
  await T.klick('#tafelR [data-do="korrekturen"]'); const f = await text('#fenster'), z = await T.js(() => [...document.querySelectorAll('#fenster .korz')].map(e => e.innerText.replace(/\s+/g, ' ')));
  T.pruefe('B3 Das Fenster zählt richtig und sagt, wie viele nachträglich sind', f.includes(S0.n + ' Korrekturen') && f.includes('1 davon nachträglich') && z.length === S0.n, f.slice(0, 160));
  const mein = z.find(q => q.includes('07:00–15:30')) || ''; T.pruefe('B4 Eine Zeile nennt alt, neu, wer und wann', /vorher 06:00–14:30/.test(mein) && /jetzt 07:00–15:30/.test(mein) && mein.includes(S0.z) && (!S0.wer || mein.includes(S0.wer)) && /nachträglich, 2 Tage nach der Schicht/.test(mein), mein); await T.bild('fenster');
  T.pruefe('B5 Nichts ragt heraus, jede Zeile ist mit dem Finger zu treffen', await T.js(() => { const w = document.getElementById('fenster'); return w.scrollWidth <= w.clientWidth + 1 && [...w.querySelectorAll('.korz')].every(e => e.getBoundingClientRect().height >= 44); }));
  await T.klick(`#fenster [data-do="korrZu:${S0.a}"]`, 600); T.pruefe('B6 Ein Klick zeigt den Eintrag auf der Stadt', await T.js(i => S.vf === i && S.modus === 1 && !document.getElementById('fenster').open, S0.a));
  /* C: die Karte der Schicht */
  await T.js(d => act('dingX:' + d), S0.d); await T.p.waitForTimeout(600); const k = await T.js(() => { const e = [...document.querySelectorAll('h4,summary')].find(x => /^Korrigiert\s*\d*$/.test(x.textContent.trim()) && x.getClientRects().length); if (!e) return ''; const g = e.closest('details'); if (g) g.open = true; /* dingkarte.js ordnet die Karte in Gruppen: Die Zeile „Korrigiert“ ist zu sehen, ein Tipp öffnet sie */ return ((g || e.parentElement).querySelector('.korl') || { innerText: '' }).innerText.replace(/\s+/g, ' '); });
  T.pruefe('C1 Auf der Karte der Schicht stehen ihre Korrekturen, die neueste zuerst', k.includes('06:00–14:30') && k.includes('07:00–15:30') && (!S0.b || k.indexOf('Problem') > k.indexOf('07:00')), k.slice(0, 160)); await T.bild('karte');
});
