// Abnahme 01 · Absage: Geschäftsführung, erster Fall, Simulation, „Dieser Fall“, die erste Absage ankreuzen.
// Erwartet: Der Fall, die Woche und die Planempfehlung sind neu gerechnet. Die Person steht in keinem Schritt mehr. Jede Ansicht sagt, was sie zeigt.
import { probe } from './lib.mjs';
await probe('test-01', process.argv[2], async (T) => {
  await T.tu('profil:gf'); await T.tu('modus:2'); await T.tu('sim:0'); await T.rechnet();
  const v = await T.js(() => { const l = opts(), w = R.woche(); return { fall: S.fall, a: l[0] ? [l[0].n, l[0].std, l[0].x.p] : null, n: l.length, plan: w && w.gelesen && w.opt[0] ? [w.opt[0].ger, w.opt[0].off] : null }; });
  T.pruefe('Vorher: Der Fall hat gerechnete Vorschläge', v.n > 0, v.n + ' Wege'); await T.zeig('#tafelR'); await T.bild('vorher-fall');
  const p = await T.js(() => +document.querySelector('#tafelR input[data-an^="ab:"]').dataset.an.split(':')[1]);
  const vorPlan = await T.js((p) => { const w = R.hole({ art: 'woche' }, R.AN0); return w && w.gelesen && w.opt[0] ? w.opt[0].wahl.filter(s => s.bes.some(q => q.p === p)).length : -1; }, p);
  await T.klick('#tafelR input[data-an^="ab:"]'); await T.rechnet(); await T.warte("!/Die Möglichkeiten werden gerechnet/.test(document.querySelector('#tafelR').innerText)"); /* gelesen wird, was auf dem Schirm steht */
  const n = await T.js((p) => { const l = opts(); return { an: AN.zahl(), ab: !!AN.ab[p], n: l.length, drin: l.filter(o => o.x.p.includes(p)).length, a: l[0] ? [l[0].n, l[0].std] : null, band: !!document.querySelector('#tafelR .anband'), weg: document.querySelector('#tafelR').innerText.includes('fällt weg') }; }, p);
  T.pruefe('Die Annahme gilt (1 Annahme)', n.an === 1 && n.ab); T.pruefe('Kein neu gerechneter Vorschlag enthält die Person', n.drin === 0, n.n + ' Wege neu gerechnet');
  T.pruefe('Das Band der Annahmen steht in der Tafel', n.band); T.pruefe('Der alte Weg ist als weggefallen genannt', n.weg); await T.zeig('#tafelR'); await T.bild('nach-absage-fall');
  await T.tu('sim:3'); await T.rechnet();
  const b = await T.js((p) => { const w = R.woche(), k = KOMB()[0]; return { gelesen: !!(w && w.gelesen), drin: k ? k.x.wahl.filter(s => s.bes.some(q => q.p === p)).length : 0, schritte: k ? k.x.wahl.length : 0, ger: k ? k.std : 0, of: k ? k.of : 0, band: !!document.querySelector('#tafelR .anband.neu'), satz: document.querySelector('#tafelR').innerText.includes('Deine Annahmen sind eingerechnet') }; }, p);
  T.pruefe('Die Planempfehlung ist neu gerechnet', b.gelesen && b.band); T.pruefe('Die Person steht in keinem Schritt der Planempfehlung', b.drin === 0, 'vorher in ' + vorPlan + ' Schritten, jetzt in ' + b.drin + ' von ' + b.schritte);
  T.pruefe('Die Planempfehlung sagt, dass die Annahme eingerechnet ist', b.satz); await T.zeig('#tafelR'); await T.bild('nach-absage-bester-plan');
  await T.tu('sim:2'); await T.rechnet(); T.pruefe('Die Woche ist neu gerechnet (Band „neu gerechnet“)', await T.js(() => !!document.querySelector('#tafelR .anband.neu'))); await T.zeig('#tafelR'); await T.bild('nach-absage-woche');
  await T.tu('modus:0'); T.pruefe('„Jetzt“ sagt, dass es den echten Stand zeigt', await T.hat('#tafelR .anband', 'echten Stand')); await T.zeig('#tafelR'); await T.bild('jetzt-echter-stand');
  await T.tu('modus:3'); await T.rechnet(); T.pruefe('Die Vorschau trägt das Band der Annahmen', await T.js(() => !!document.querySelector('#tafelR .anband'))); await T.zeig('#tafelR'); await T.bild('vorschau-mit-annahme');
  await T.tu('anleer'); await T.rechnet(); T.pruefe('Zurücksetzen löst alle Annahmen', await T.js(() => AN.zahl() === 0));
});
