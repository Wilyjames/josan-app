// Abnahme 37 · „Zuerst bei dir“: drei bis fünf Dinge je Profil (PROFILE-ZUERST-1223.md)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-37-zuerst.mjs
//   Z1  Zwölf Profile haben den Teil, Leitung, Mitarbeiter und Sakra nicht. Höchstens fünf Zeilen, keine mit 0.
//   Z2  Zahl = Liste, die sie öffnet (oder genau ein Fall, der sich öffnet).
//   Z3  Was eine Schicht sperrt, steht vorn, nach ihrer Uhrzeit. Sonst steht, was ein anderer erledigt, nie vor dem Eigenen, und dabei steht, wer dran ist. Ohne eigenen Fall ist die Überschrift das Eigene, nicht der Fall eines anderen.
//   Z4  Jeder Raum der Tabelle gibt es wirklich ; nicht Gelesenes steht mit Namen da.
//   Z5  Lücke der Woche: Ist ein Teil nicht gelesen, steht „mindestens“ davor und was fehlt.
import { probe } from './lib.mjs';
const gut = await probe('test-37-zuerst', process.argv[2], async (T) => {
  const da = await T.js(() => PROFIL.map(q => q[0]).filter(p => ZUERST.da(p))); T.pruefe('Z1 zwölf Profile', da.length === 12, da.join(' '));
  for (const p of ['gf', 'mi']) { await T.tu('profil:' + p, 40); T.pruefe(`Z1 ${p}: ohne diesen Teil`, await T.js(() => !document.querySelector('#ueb-z'))); }
  for (const p of da) {
    await T.tu('profil:' + p, 60);
    const q = await T.js(() => { const e = document.querySelector('#ueb-z'), zug = e.querySelectorAll('.zuerstZ').length - e.querySelectorAll('details .zuerstZ').length, mehr = e.querySelector('details'); if (mehr) mehr.open = true; const z = [...e.querySelectorAll('.zuerstZ')], pt = ZUERST.punkte(S.profil), of = ZUERST.offen(), sp = of.filter(x => x.um != null), re = of.filter(x => x.um == null), i = re.findIndex(x => x.dran && x.dran !== S.profil), l = faelle(), eig = ZUERST.eigen(S.profil), h = document.querySelector('.uebkopf h2').innerText;
      return { zug, erkl: [...e.querySelectorAll('.zuerstZ small')].some(x => !/^dran: /.test(x.textContent)), n: z.length, null0: z.some(x => !+x.dataset.n), soll: Math.min(5, of.length), eigenVor: (i < 0 || re.slice(i).every(x => x.dran && x.dran !== S.profil)) && of.slice(0, sp.length).every((x, k) => x.um != null && (!k || of[k - 1].um <= x.um)), dran: of.slice(0, 5).every((x, k) => !(x.dran && x.dran !== S.profil) || /dran: \S/.test(z[k].innerText)), kopf: l.some(f => f.werc === S.profil) || !eig || h.startsWith(eig.t), fehlt: pt.filter(x => x.l == null).map(x => x.t), sagt: pt.filter(x => x.l == null).every(x => e.innerText.includes(x.t)), mist: /undefined|NaN|null|\[object/.test(e.innerText), b: z.map(x => [x.dataset.do, +x.dataset.n]), breit: e.scrollWidth - e.clientWidth, klein: z.some(x => x.getBoundingClientRect().height < 43.5) }; });
    T.pruefe(`Z6 ${p}: höchstens drei Zeilen offen, ohne Erklärung`, q.zug <= 3 && q.zug === Math.min(3, q.soll) && !q.erkl, `${q.zug}`);
    T.pruefe(`Z1 ${p}: Zeilen`, q.n === q.soll && !q.null0 && !q.mist && q.breit <= 0 && !q.klein, `${q.n}`); T.pruefe(`Z3 ${p}: Eigenes zuerst, sonst steht dabei, wer dran ist`, q.eigenVor && q.dran && q.kopf); T.pruefe(`Z4 ${p}: jede Quelle gelesen oder benannt`, q.sagt && !q.fehlt.length, q.fehlt.join(', '));
    for (const [d, n] of q.b) {
      if (d.startsWith('fallId:')) { T.pruefe(`Z2 ${p}: ein Fall öffnet sich`, n === 1 && await T.js(d => { document.querySelector(`#ueb-z [data-do="${d}"]`).click(); const r = S.fall === d.slice(7); return r; }, d)); await T.tu('profil:' + p, 40); continue; }
      await T.tu(d, 15); const r = await T.js(() => { const l = document.querySelector('#fenster .zliste'), r = l ? +l.dataset.n : -1; act('zu'); return r; }); T.pruefe(`Z2 ${p}, ${d}: Zahl = Liste`, r === n, `${n} gegen ${r}`);
    }
    if (p === 'qm' || p === 'fp') await T.bild(p);
  }
  await T.tu('profil:tl'); const m = await T.js(() => { const k = REST.kz, l = [{ d: UEBER.lage().rot[0].d, std: 45, grund: 'Zusage fehlt', zeit: '' }], z = ng => { REST.kz = { luecke: { offen: 45, woche: 900, schichten: 100, ohneDauer: 0, kommt: { std: 45, l }, vorbei: { std: 0, l: [] }, moeglich: null, ...(ng ? { ng } : {}) }, blockaden: [], blockade: 0 }; const q = UEBER.kz('luecke'); return q ? q.w + ' # ' + q.u : ''; }, a = z(['Person', 'Fahrzeug']), b = z(null); REST.kz = k; return [a, b]; });
  T.pruefe('Z5 mindestens, mit dem, was fehlt', /^mindestens 22 Std\. # Person, Fahrzeug: nicht gelesen, es kann mehr offen sein\. 173 Std\. offen ab jetzt/.test(m[0]) && /^22 Std\. # 173 Std\. offen ab jetzt/.test(m[1]), m.join(' / '));
});
process.exit(gut ? 0 : 1);
