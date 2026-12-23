// Abnahme 37 · „Zuerst bei dir“: drei bis fünf Dinge je Profil (PROFILE-ZUERST-1223.md)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-37-zuerst.mjs
//   Z1  Zwölf Profile haben den Teil, Leitung, Mitarbeiter und Sakra nicht. Höchstens fünf Zeilen, keine mit 0.
//   Z2  Zahl = Liste, die sie öffnet (oder genau ein Fall, der sich öffnet).
//   Z3  Zuerst, was heute oder morgen eine Schicht aufhält ; danach das Eigene vor dem, was ein anderer erledigt. Es steht dabei, wer dran ist. Ohne eigenen Fall ist die Überschrift das Eigene, nicht der Fall eines anderen.
//   Z4  Jeder Raum der Tabelle gibt es wirklich ; nicht Gelesenes steht mit Namen da.
//   Z5  Lücke der Woche: Ist ein Teil nicht gelesen, steht „mindestens“ davor und was fehlt.
import { probe } from './lib.mjs';
const gut = await probe('test-37-zuerst', process.argv[2], async (T) => {
  const da = await T.js(() => PROFIL.map(q => q[0]).filter(p => ZUERST.da(p))); T.pruefe('Z1 zwölf Profile', da.length === 12, da.join(' '));
  for (const p of ['gf', 'mi']) { await T.tu('profil:' + p, 40); T.pruefe(`Z1 ${p}: ohne diesen Teil`, await T.js(() => !document.querySelector('#ueb-z'))); }
  for (const p of da) {
    await T.tu('profil:' + p, 60);
    const q = await T.js(() => { const e = document.querySelector('#ueb-z'), z = [...e.querySelectorAll('.zuerstZ')], pt = ZUERST.punkte(S.profil), of = ZUERST.offen(), ne = of.filter(x => !ZUERST.eil(x)), eilVor = of.every((x, k) => !ZUERST.eil(x) || k < of.length - ne.length), V = ZUERST.vor(S.profil), i = ne.findIndex(x => x.dran && x.dran !== S.profil), l = faelle(), eig = ZUERST.eigen(S.profil), h = document.querySelector('.uebkopf h2').innerText;
      return { n: z.length, null0: z.some(x => !+x.dataset.n), soll: Math.min(5, of.length), eilVor, vor: !V || (h.startsWith(KLAR.fkt(KLAR.titel(V))) && document.querySelector('.uebers .t-tun button').dataset.do.endsWith(':' + V.id)), eigenVor: i < 0 || ne.slice(i).every(x => x.dran && x.dran !== S.profil), dran: of.slice(0, 5).every((x, k) => !(x.dran && x.dran !== S.profil) || /dran: \S/.test(z[k].innerText)), kopf: l.some(f => f.werc === S.profil) || !eig || !!V || h.startsWith(eig.t), fehlt: pt.filter(x => x.l == null).map(x => x.t), sagt: pt.filter(x => x.l == null).every(x => e.innerText.includes(x.t)), mist: /undefined|NaN|null|\[object/.test(e.innerText), b: z.map(x => [x.dataset.do, +x.dataset.n]), breit: e.scrollWidth - e.clientWidth, klein: z.some(x => x.getBoundingClientRect().height < 43.5) }; });
    T.pruefe(`Z1 ${p}: Zeilen`, q.n === q.soll && !q.null0 && !q.mist && q.breit <= 0 && !q.klein, `${q.n}`); T.pruefe(`Z3 ${p}: Eigenes zuerst, sonst steht dabei, wer dran ist`, q.eigenVor && q.dran && q.kopf); T.pruefe(`Z3 ${p}: Was heute oder morgen eine Schicht aufhält, steht vorn, oben und unter der Taste`, q.eilVor && q.vor); T.pruefe(`Z4 ${p}: jede Quelle gelesen oder benannt`, q.sagt && !q.fehlt.length, q.fehlt.join(', '));
    for (const [d, n] of q.b) {
      if (d.startsWith('fallId:')) { T.pruefe(`Z2 ${p}: ein Fall öffnet sich`, n === 1 && await T.js(d => { document.querySelector(`#ueb-z [data-do="${d}"]`).click(); const r = S.fall === d.slice(7); return r; }, d)); await T.tu('profil:' + p, 40); continue; }
      await T.tu(d, 15); const r = await T.js(() => { const l = document.querySelector('#fenster .zliste'), r = l ? +l.dataset.n : -1; act('zu'); return r; }); T.pruefe(`Z2 ${p}, ${d}: Zahl = Liste`, r === n, `${n} gegen ${r}`);
    }
    if (p === 'qm' || p === 'fp') await T.bild(p);
  }
  await T.tu('profil:tl'); const m = await T.js(() => { const k = REST.kz, l = [{ d: UEBER.lage().rot[0].d, std: 45, grund: 'Zusage fehlt', zeit: '' }], z = ng => { REST.kz = { luecke: { offen: 45, woche: 900, schichten: 100, ohneDauer: 0, kommt: { std: 45, l }, vorbei: { std: 0, l: [] }, moeglich: null, ...(ng ? { ng } : {}) }, blockaden: [], blockade: 0 }; const q = UEBER.kz('luecke'); return q ? q.w + ' # ' + q.u : ''; }, a = z(['Person', 'Fahrzeug']), b = z(null); REST.kz = k; return [a, b]; });
  T.pruefe('Z5 mindestens, mit dem, was fehlt', /^mindestens 45 Std\. # Person, Fahrzeug: nicht gelesen, es kann mehr offen sein/.test(m[0]) && /^45 Std\. # 45 Std\./.test(m[1]), m.join(' / '));
});
process.exit(gut ? 0 : 1);
