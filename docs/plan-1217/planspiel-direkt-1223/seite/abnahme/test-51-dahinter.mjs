// Eine gemeinsame Ursache ist EINE Zeile („80 Kosten ohne Baustelle“). Was dahinter liegt, schickt die App als `gl`: [Name, Grund, Frist]. Die Karte nennt die ersten vier, das Fenster alle.
//   node abnahme/test-51-dahinter.mjs [datei.html]        Die Liste der Probe ist erfunden, in der Ausgabe steht kein Name.
import { probe } from './lib.mjs';
await probe('test-51-dahinter', '', async T => {
  const { js, pruefe } = T, ruhe = (ms = 350) => T.p.waitForTimeout(ms); await js(() => { S.spielt = false; S.ruhig = true; });
  const d = await js(() => { const nein = o => /^(schicht|wagen|bau|mensch|helm|ausweis|mappe)$/.test(o.a), ok = (o, d) => !nein(o) && o.g && WOLIEGT.has(d), j = OBJ.findIndex((o, d) => /^(signal|rechnung)$/.test(o.a) && ok(o, d)) /* genau diese Arten bündelt die App */, i = j >= 0 ? j : OBJ.findIndex(ok); window.GLALT = OBJ[i].gl; OBJ[i].gl = Array.from({ length: 340 }, (_, j) => [`Probe-Sache ${j + 1}`, j % 3 ? `Probe-Grund ${j + 1}.` : '', j % 2 ? '24.12.2026' : '']); return i; });
  pruefe('Eine Sache der Stadt gefunden', d >= 0, d); await js(d => zumDing(d), d); await ruhe();
  const K = await js(d => { const e = document.querySelector('.dkarte .dk'), z = e && [...e.querySelectorAll('dl>div')].find(x => x.querySelector('dt') && x.querySelector('dt').innerText.trim() === 'Dahinter'), b = z && z.querySelector('[data-do^="dkAlle:"]'), r = b && b.getBoundingClientRect(); return { da: !!z, vier: z ? z.querySelectorAll('.dkb').length : 0, taste: b ? b.innerText.trim() : '', hoch: r ? Math.round(r.height) : 0, frist: z ? /Probe-Grund 2 · Frist 24\.12\.2026/.test(z.innerText) : false, leer: z ? /undefined|null|· $/m.test(z.innerText) : true, rand: (s => s.scrollWidth - s.clientWidth)(document.getElementById('seite')) }; }, d);
  pruefe('Die Karte nennt die ersten vier mit Grund und Frist', K.da && K.vier === 4 && K.frist && !K.leer, JSON.stringify(K)); pruefe('Eine Taste zeigt alle, groß genug für den Finger', K.taste === 'Alle 340 ansehen' && K.hoch >= 40, `${K.taste} ${K.hoch}`); pruefe('Nichts läuft über den Rand', K.rand <= 1, K.rand); await T.bild('karte');
  await js(() => document.querySelector('.dkarte [data-do^="dkAlle:"]').click()); await ruhe();
  const F = await js(() => { const f = document.getElementById('fenster'); return { auf: f.open, n: f.querySelectorAll('.dkliste .dkb').length, satz: /340 Sachen liegen dahinter/.test(f.innerText), mehr: (f.querySelector('[data-do^="dkAlle:"]') || {}).innerText || '', rand: f.scrollWidth - f.clientWidth }; });
  pruefe('Das Fenster zeigt die ersten hundert und die ganze Zahl', F.auf && F.n === 100 && F.satz && F.rand <= 1, JSON.stringify(F)); await T.bild('fenster');
  for (let i = 0; i < 3; i++) { await js(() => { const b = document.querySelector('#fenster [data-do^="dkAlle:"]'); if (b) b.click(); }); await ruhe(150); }
  pruefe('Am Ende stehen alle da, ohne weitere Taste', await js(() => document.querySelectorAll('#fenster .dkliste .dkb').length === 340 && !document.querySelector('#fenster [data-do^="dkAlle:"]'))); await T.tu('zu', 100);
  /* eine einzige Sache und keine: kein leeres Feld */
  const E = await js(d => { OBJ[d].gl = [['Probe-Sache allein', '', '']]; const a = DK.html(d); OBJ[d].gl = []; const b = DK.html(d); delete OBJ[d].gl; const c = DK.html(d); if (window.GLALT) OBJ[d].gl = window.GLALT; return [/Dahinter/.test(a) && !/dkAlle/.test(a) && !/Frist undefined/.test(a), !/Dahinter/.test(b), !/Dahinter/.test(c)]; }, d);
  pruefe('Eine Sache ohne Taste, keine Sache ohne Feld', E.every(Boolean), E.join());
});
