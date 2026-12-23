// Abnahme 36 · „Wo es hängt“: Wartezeit, offene Stunden zusammengezählt, Fristen (Punkte 3.7, 4.7, 13.2, 5.5 der Abnahme vom 22.12.)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-36-liegt.mjs
//   L1  Der Teil steht im Überblick der Profile des Büros, mit drei Zeilen.
//   L2  Wartezeit: jeder Fall einmal, das Längste zuerst ; die Dauer ist am Verlauf des Falls nachgerechnet, Prüfungen und Erinnerungen zählen nicht.
//   L3  Offene Stunden: Schichten = Person, Personen = Bereich, Bereiche = Betrieb, auf die Minute ; jede Schicht genau einmal ; dieselbe Summe wie „in Gefahr“ oben.
//   L4  Fristen: „eingestellt …, gemessen …, x von y rechtzeitig“, sobald die App sie schickt ; sonst steht „nicht gelesen“ da, nie eine erfundene Zahl.
//   L5  Nichts ragt hinaus, am Telefon ist jede Zeile mindestens 44 hoch.
import { probe } from './lib.mjs';
const gut = await probe('test-36-liegt', process.argv[2], async (T) => {
  await T.p.waitForFunction(() => !!document.querySelector('#ueb-h'), null, { timeout: 8000 });
  for (const p of ['gf', 'el', 'fp', 'qm']) { await T.tu('profil:' + p, 60); T.pruefe(`L1 ${p}: drei Zeilen`, await T.js(() => document.querySelectorAll('#ueb-h .liegZ').length === 3)); }
  await T.tu('profil:gf', 60);
  const w = await T.js(() => { const q = LIEGT.warten(), j = ZUSATZ.kern.jetzt; let falsch = 0; for (const x of q.da) if (x.f) { const l = x.f.f.ev.filter(e => !/^(Zuletzt geprüft)|rinner/.test(e[1]) && Date.parse(e[0]) <= j * 6e4).map(e => Date.parse(e[0])); if (Math.max(...l) !== x.ms || Math.abs(x.min - (j - x.ms / 6e4)) > .01) falsch++; }
    const ids = [...q.da, ...q.ohne].filter(x => x.f).map(x => x.f.id); return { n: q.da.length, falsch, sort: q.da.every((x, i) => !i || x.min <= q.da[i - 1].min), alle: ids.length === new Set(ids).size && ids.length === FALL.filter(f => f.id !== 'lohn-aussen').length, d: [LIEGT.dauer(200), LIEGT.dauer(35), LIEGT.dauer(2880 + 320), LIEGT.dauer(120)].join('|') }; });
  T.pruefe('L2 Wartezeit nachgerechnet', w.n > 0 && !w.falsch, `${w.n} Fälle, ${w.falsch} falsch`); T.pruefe('L2 das Längste zuerst, jeder Fall einmal', w.sort && w.alle); T.pruefe('L2 Dauer in Worten', w.d === '3 Std. 20 Min.|35 Min.|2 Tage 5 Std.|2 Std.', w.d);
  await T.tu('liegW:x:0', 60); T.pruefe('L2 Liste = Zahl', await T.js(() => document.querySelectorAll('#fenster .zliste .zeile').length === Math.min(60, LIEGT.warten().da.length))); await T.bild('wartezeit'); await T.tu('zu', 40);
  await T.tu('liegS', 60);
  const s = await T.js(() => { const f = document.getElementById('fenster'), m = e => +e.dataset.min, kind = (e, a) => [...e.querySelectorAll(a)].reduce((n, x) => n + m(x), 0), B = f.querySelector('.liegB'), b = [...f.querySelectorAll('.liegG[data-art="bereich"]')], p = [...f.querySelectorAll('.liegG[data-art="person"]')], A = UEBER.lage(); return { b: b.length, auf: kind(B, '.liegG[data-art="bereich"]') === m(B) && b.every(x => kind(x, '.liegG[data-art="person"]') === m(x)) && p.every(x => kind(x, '.liegS') === m(x)), n: f.querySelectorAll('.liegS').length, soll: A.rot.length, min: m(B), oben: Math.round(A.rot.reduce((n, x) => n + (x.std || 0) * 60, 0)), breit: f.scrollWidth - f.clientWidth, klein: innerWidth < 700 ? [...f.querySelectorAll('button,summary')].filter(x => (h => h && h < 43.5)(x.getBoundingClientRect().height)).length : 0 }; });
  T.pruefe('L3 Summen gehen auf jeder Stufe auf', s.b > 0 && s.auf, `${s.b} Bereiche`); T.pruefe('L3 jede Schicht einmal, dieselbe Summe wie oben', s.n === s.soll && s.min === s.oben, `${s.n} von ${s.soll}, ${s.min} gegen ${s.oben} Min.`); T.pruefe('L5 nichts ragt hinaus, Zeilen hoch genug', s.breit <= 0 && !s.klein, `${s.breit} / ${s.klein}`); await T.bild('stunden'); await T.tu('zu', 40);
  await T.tu('liegF', 60); const f1 = await T.js(() => document.getElementById('fenster').innerText); T.pruefe('L4 ohne Zahlen der App: „nicht gelesen“', /nicht gelesen/.test(f1) && !/rechtzeitig\b.*\d von/.test(f1) && !/undefined|NaN|null/.test(f1)); await T.bild('fristen'); await T.tu('zu', 40);
  /* erfundene Fristen im Format, das die App schicken soll */
  const f2 = await T.js(() => { const k = REST.kz; REST.kz = { ...(k || {}), fristen: [{ name: 'Ersatz einplanen', eingestellt: 2, gemessen: 5, rechtzeitig: 7, erledigt: 10 }, { name: 'Bett zuweisen', eingestellt: 24, gemessen: 12.5, rechtzeitig: 2, erledigt: 8 }, { name: 'Prüfung', eingestellt: 4, gemessen: null, rechtzeitig: 0, erledigt: 0 }] }; act('liegF'); const t = [...document.querySelectorAll('.liegF')].map(x => x.innerText.replace(/\s+/g, ' ')); act('zu'); REST.kz = k; return t; });
  T.pruefe('L4 eingestellt, gemessen, rechtzeitig ; das Schwächste zuerst', f2.length === 3 && /^Bett zuweisen ?eingestellt 24 Std\., gemessen 12,5 Std\. 2 von 8 rechtzeitig/.test(f2[0]) && /7 von 10 rechtzeitig/.test(f2[1]) && /noch nichts erledigt/.test(f2[2]), f2.join(' / '));
});
process.exit(gut ? 0 : 1);
