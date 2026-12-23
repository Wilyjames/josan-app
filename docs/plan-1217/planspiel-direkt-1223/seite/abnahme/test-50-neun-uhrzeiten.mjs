// Abnahme 50 · Jedes Gebäude zu jeder der neun Uhrzeiten des Probetags (Liste G, Nr. 26 ; 887-L2.1)
//   PS_DIREKT=<ordner>/planspiel-fassung PS_APP_DATEN=<daten.json> node abnahme/test-50-neun-uhrzeiten.mjs
//   Braucht Daten mit einem Probetag (muster-bew/). Ohne ihn sagt die Probe das und zählt nichts.
//   J1  Jedes Gebäude öffnet sich, zeigt seine Zeichnung, die Uhrzeit der Probe und kein Stück Programm. Nichts ragt über den Rand.
//   J2  Offen ist der Raum, in dem es gerade passiert, und er liegt nie vor dem Raum der Uhrzeit davor.
//   J3  Zwei Ausgänge: ohne Fahrt kommt niemand an, mit Fahrt endet die Schicht mit einem Nachweis.
//   J4  Kein Satz sagt „0 Std. bleiben in Gefahr“ oder „0 Std. sind verloren“.
import { probe } from './lib.mjs';
const gut = await probe('test-50-neun-uhrzeiten', process.argv[2], async (T) => {
  if (!await T.js(() => window.BEZUG && BEZUG.da)) { console.log('In diesen Daten gibt es keinen Probetag: nicht geprüft.'); T.pruefe('ohne Probetag nichts zu prüfen', true); return; }
  for (const v of [1, 2]) {
    const r = await T.js(async v => {
      const f = { bild: [], uhr: [], wort: [], rand: [], raum: [], rueck: [], null0: [] }, H = Object.keys(HAUS), U = BEZUG.D.uhr, weg = {}; let n = 0;
      if (v === 2) BEZUG.variSetzen(2); BEZUG.an(BEZUG.T0, null); malen({ alles: true });
      for (let i = 0; i < U.length; i++) { S.bezug.t = U[i][0] + .001; for (const h of H) { S.haus = ''; oeffnen(h); n++; const wo = i + ' ' + (/^(bs|ma)\./.test(h) ? h.slice(0, 2) : h), a = document.getElementById('innen'), b = document.getElementById('tafelR'), t = a.innerText + ' ' + b.textContent, Z = BEZUG.haus(h);
        if (!document.querySelector('#schnitt svg')) f.bild.push(wo); if (!t.includes(U[i][1])) f.uhr.push(wo); if (/undefined|NaN|\[object|\{BS:|\{MA:/.test(t)) f.wort.push(wo); if (/(?:^|[^\d.,])0 Std\. (?:bleiben|sind verloren)/.test(t)) f.null0.push(wo); if (b.scrollWidth > b.clientWidth + 1) f.rand.push(wo);
        if (Z.raum != null) { if (S.raum !== Z.raum || !HAUS[h].r[Z.raum]) f.raum.push(wo); if (weg[h] != null && Z.raum < weg[h]) f.rueck.push(wo); weg[h] = Z.raum; } } if (i % 3 === 2) await new Promise(j => setTimeout(j, 0)); }
      const L = BEZUG.lauf(); S.haus = ''; BEZUG.aus(true); return { n, soll: H.length * U.length, uhren: U.length, orte: Object.keys(weg).length, kommt: !!L.kommt, vari: BEZUG.variante(), ...Object.fromEntries(Object.entries(f).map(([k, l]) => [k, l.slice(0, 6)])) };
    }, v);
    T.pruefe(`J1 Ausgang ${v}: ${r.n} Ansichten, neun Uhrzeiten`, r.n === r.soll && r.uhren === 9 && r.vari === v, JSON.stringify([r.n, r.uhren, r.vari]));
    T.pruefe(`J1 Ausgang ${v}: jede hat ihre Zeichnung`, !r.bild.length, r.bild.join(', ')); T.pruefe(`J1 Ausgang ${v}: jede nennt die Uhrzeit der Probe`, !r.uhr.length, r.uhr.join(', ')); T.pruefe(`J1 Ausgang ${v}: kein Stück Programm`, !r.wort.length, r.wort.join(', ')); T.pruefe(`J1 Ausgang ${v}: nichts ragt über den Rand`, !r.rand.length, r.rand.join(', '));
    T.pruefe(`J2 Ausgang ${v}: Der Raum, in dem es passiert, ist offen (${r.orte} Gebäude)`, r.orte >= 3 && !r.raum.length, r.raum.join(', ')); T.pruefe(`J2 Ausgang ${v}: kein Schritt zurück`, !r.rueck.length, r.rueck.join(', ')); T.pruefe(`J4 Ausgang ${v}: kein „0 Std. bleiben in Gefahr“`, !r.null0.length, r.null0.join(', ')); T.pruefe(`J3 Ausgang ${v}`, r.kommt === (v === 2), String(r.kommt));
  }
});
process.exit(gut ? 0 : 1);
