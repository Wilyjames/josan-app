// Abnahme 49 · Die Zahlen der ersten Seite passen zusammen (Auftrag vom 23.12.2026, 17:13)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-49-ein-bild.mjs
//   N1  „Deine Fälle“ oben = „Fälle“ in der Leiste = „… Fälle betreffen dich“ ; „Bei … bist du dran“ = „Du bist dran …“ in der Liste.
//   N2  „… Sachen in deinem Haus“ = die Summe der Zeilen aus dem Haus unter „Zuerst bei dir“.
//   N3  Eine Kachel „Ohne …“ zählt nur Schichten, die noch laufen oder kommen, öffnet genau so viele, und sagt nie „0 Std.“ neben einer Schicht.
//   N4  „Geht es auf?“ sagt nur „Ja“, wenn keine Schicht in Gefahr ist.
//   N5  Jede Zahl oben öffnet etwas.
// In der Ausgabe steht kein Name: nur Profil und Anzahl.
import { probe } from './lib.mjs';
const gut = await probe('test-49-ein-bild', process.argv[2], async (T) => {
  await T.rechnet(); const alle = await T.js(() => PROFIL.map(q => q[0]).filter(p => p !== 'lo'));
  for (const p of alle) {
    await T.tu('profil:' + p, 80);
    const q = await T.js(() => {
      const z = t => +String(t).replace(/\./g, ''), w = document.getElementById('werte').innerText.replace(/\s+/g, ' '), k = (document.querySelector('.uebsum') || { textContent: '' }).textContent, nav = document.querySelector('.uebnav').textContent, t = document.querySelector('.uebers').textContent, m = (s, r) => { const x = r.exec(s); return x ? z(x[1]) : null; };
      const eigen = faelle().filter(f => f.werc === S.profil).length, reihen = [...document.querySelectorAll('#ueb-z .zuerstZ')].map((e, i) => (ZUERST.offen()[i].h ? +e.dataset.n : 0)).reduce((a, b) => a + b, 0);
      return { n: faelle().length, oben: m(w, /Deine Fälle ([\d.]+)/), nav: m(nav, /Fälle ?([\d.]+)/), satz: m(k, /([\d.]+) F(?:all|älle) betr/), bei: m(k, /Bei ([\d.]+) bist du dran/), dran: m(t, /Du bist dran ?([\d.]+)/), eigen, haus: m(k, /([\d.]+) Sachen? (?:warten? )?in deinem Haus/), reihen, null0: /[1-9]\d* Schicht(?:en)? 0 Std/.test(w), einz: /(?:^| )1 (?:Sachen|Schichten|Personen|Belege|Fälle)(?: |$)/.test(w) };
    });
    const leit = ['gf', 'ad'].includes(p);
    T.pruefe(`N1 ${p}: dieselbe Zahl der Fälle`, (q.oben == null || q.oben === q.n) && (q.nav == null || q.nav === q.n) && (leit || !q.n || q.satz === q.n), JSON.stringify([q.n, q.oben, q.nav, q.satz])); T.pruefe(`N1 ${p}: dieselbe Zahl, bei der du dran bist`, leit || ((q.bei == null || q.bei === q.eigen) && (!q.eigen || q.dran === q.eigen)), JSON.stringify([q.eigen, q.bei, q.dran]));
    T.pruefe(`N2 ${p}: Einträge = Summe der Zeilen`, leit || (q.haus || 0) === q.reihen, `${q.haus} gegen ${q.reihen}`); T.pruefe(`N3 ${p}: kein „0 Std.“, kein „1 Sachen“`, !q.null0 && !q.einz);
    const b = await T.js(() => [...document.querySelectorAll('#werte [data-do]')].map(e => [e.dataset.do, e.innerText.replace(/\s+/g, ' ')])); T.pruefe(`N5 ${p}: jede Zahl oben öffnet etwas`, b.length === await T.js(() => document.querySelectorAll('#werte .wert').length) && b.length > 0, String(b.length));
    for (const [d, t] of b.filter(x => x[0].startsWith('zahl:b:'))) { await T.tu(d, 20); const r = await T.js(() => { const l = document.querySelector('#fenster .zliste'), x = document.getElementById('fenster').innerText; act('zu'); return [l ? +l.dataset.n : 0, /Zusammen 0 Std/.test(x)]; }), n = +(/(\d[\d.]*) Schicht/.exec(t) || [0, 0])[1]; T.pruefe(`N3 ${p}, ${d}: Zahl = Liste`, r[0] === n && !r[1], `${n} gegen ${r[0]}`); }
  }
  const alt = await T.js(() => { const j = ZUSATZ.kern.jetzt, e = new Map(ZUSATZ.kern.welt.engagements.map(x => [x.engagementId, x.segment.bis])), aus = new Set(Object.entries(ZUSATZ.kern.eo).filter(([id]) => e.get(id) <= j).map(x => x[1])); let n = 0; for (const [p, d] of PROFIL.map(q => q[0]).flatMap(p => { act('profil:' + p); return [...document.querySelectorAll('#werte [data-do^="zahl:b:"]')].map(e => [p, e.dataset.do]); })) { act('profil:' + p); act(d); document.querySelectorAll('#fenster .zliste [data-ding],#fenster .zliste [data-ziel]').forEach(e => { if (aus.has(+(e.dataset.ziel || e.dataset.ding))) n++; }); act('zu'); } return n; });
  T.pruefe('N3 keine Schicht dabei, die schon vorbei ist', alt === 0, String(alt));
  await T.tu('profil:gf', 100); const m = await T.js(() => { const A = UEBER.lage(), t = document.getElementById('motoren').innerText.replace(/\s+/g, ' '), i = t.indexOf('Geht es auf?'); return { rot: A ? A.rot.length : null, t: t.slice(i, t.indexOf('Was folgt?')) }; });
  T.pruefe('N4 „Ja“ nur ohne Schicht in Gefahr', m.rot === 0 || !/\bJa\b/.test(m.t), `${m.rot} in Gefahr`);
});
process.exit(gut ? 0 : 1);
