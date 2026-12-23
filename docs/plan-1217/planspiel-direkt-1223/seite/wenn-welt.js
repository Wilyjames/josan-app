/* ---------- WENNWELT: die freien Annahmen von „Was wäre wenn?“ in der Kopie der Woche ----------
   Rein: kein Bildschirm, nichts wird geschrieben. Läuft im Hintergrund mit dem Rechner (rechner.js, weltVon).
   Jede Annahme ändert die Kopie der Woche EINMAL ; danach rechnen alle Ansichten mit dieser einen Kopie (Fall, bester Plan, Ziel, Halt, Kosten, Vorschau).
   Eine Annahme q trägt eine Nummer (id) und ihre Art:
     bsweg    { bn, ab }                     Baustelle hat ab diesem Tag keine Schicht mehr
     neu      { bn, v: 'A' | 'B', A, B }     neue Baustelle ; A und B = { tage: [Tag], von, bis, posten: [{ funktion, anzahl }], fz, bett }, v = die Variante, die gilt
     nachweis { p, fn, ab }                  Nachweis der Person (fn leer: alle) gilt ab diesem Tag nicht mehr
     schein   { p, ab }                      Führerschein der Person gilt ab diesem Tag nicht mehr
     tuev     { f, ab }                      TÜV des Fahrzeugs ist ab diesem Tag abgelaufen: Es steht
     zusage   { p, sid }                     Zusage der Person für diese eine Schicht kommt nicht
     dazu     { fn: [Funktion], ab, schein } Neue Person ab diesem Tag, mit gültigen Nachweisen für genau diese Funktionen, mit oder ohne Führerschein
     ln       { bn }                         Leistungsnachweis der Baustelle kommt nicht: ändert keine Schicht, nur den Weg zur Rechnung (geld-ende.js)
   Was schon läuft, läuft zu Ende: dieselbe Regel wie im Kern. */
var WENNWELT = (() => {
  const L = x => (Array.isArray(x) ? x : []), klein = t => String(t == null ? '' : t).trim().toLowerCase(), EWIG = 9e12;
  const gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b), kommtDazu = (alle, schon) => L(alle).filter(q => !L(schon).some(y => gleich(y, q)));
  const mitte = (tag, uhr) => KERN.berlinMinuten(tag, uhr), neuId = q => 'neu:' + q.id, schichtId = (q, tag) => 'spiel:' + q.id + '|' + tag;
  const schichtVon = (x, tag) => ({ von: mitte(tag, x.von), bis: mitte(x.bis <= x.von ? KERN.plusTage(tag, 1) : tag, x.bis) });
  /* Ab wann die Annahme für diese Person gilt: ab dem Tag, aber nie mitten in einer Schicht, die schon läuft */
  const abFuer = (w, id, tag, jetzt) => { const e = new Map(L(w.engagements).map(x => [x.engagementId, x.segment])), ab = mitte(tag, '00:00'); return Math.max(ab, jetzt, ...L(w.personal.zuteilungen).filter(z => z.ressourceId === id).map(z => e.get(z.engagementId)).filter(s => s && s.von < jetzt && s.bis > jetzt).map(s => s.bis)); };
  const kurz = (l, ab) => L(l).filter(s => s.von < ab).map(s => (s.bis > ab ? { ...s, bis: ab } : s));
  /* w = Kopie der Woche ; H = { jetzt, bis: Ende der gelesenen Woche, person: MA-Index → Kennung, wagen: OBJ-Index → Kennung } → neue Kopie, w bleibt */
  function anwenden(w, liste, H) {
    for (const q of L(liste)) {
      const pid = q.p == null ? null : H.person(q.p);
      if (q.art === 'bsweg') { const ab = Math.max(mitte(q.ab, '00:00'), H.jetzt), weg = new Set(L(w.engagements).filter(e => klein(e.baustelle) === klein(q.bn) && e.segment.von >= ab).map(e => e.engagementId)); w = { ...w, engagements: w.engagements.filter(e => !weg.has(e.engagementId)), personal: { ...w.personal, zuteilungen: L(w.personal.zuteilungen).filter(z => !weg.has(z.engagementId)) } }; }
      else if (q.art === 'neu') { const x = q[q.v] || q.A; w = { ...w, engagements: [...w.engagements, ...L(x.tage).map(tag => ({ engagementId: schichtId(q, tag), baustelle: q.bn, segment: schichtVon(x, tag), posten: L(x.posten).map(p => ({ funktion: String(p.funktion), anzahl: p.anzahl, pflicht: true })), ...(x.fz ? { fahrzeug: { fahrer: [] } } : {}), ...(x.bett ? { bett: { naechte: [tag], ort: q.bn } } : {}) })).filter(e => e.segment.von > H.jetzt && e.segment.von < (H.bis || EWIG))] /* nach Sonntag ist kein Wochenplan gelesen: nichts erfinden */ }; }
      else if (q.art === 'nachweis' && pid) { const ab = abFuer(w, pid, q.ab, H.jetzt), aus = f => ({ ...f, gueltig: kurz(f.gueltig, ab), offen: kurz(f.offen, ab), abgelaufen: [...L(f.abgelaufen), { von: ab, bis: EWIG }] });
        w = { ...w, personal: { ...w.personal, ressourcen: w.personal.ressourcen.map(r => (r.id !== pid ? r : { ...r, eigenschaften: { ...r.eigenschaften, funktionen: Object.fromEntries(Object.entries((r.eigenschaften || {}).funktionen || {}).map(([c, f]) => [c, !q.fn || c === String(q.fn) ? aus(f) : f])) } })) } }; }
      else if (q.art === 'tuev' && H.wagen(q.f)) { const id = H.wagen(q.f), halter = L(w.fahrzeug && w.fahrzeug.belegt).filter(z => z && z.ressourceId === id && z.personId && (!z.segment || (z.segment.von <= H.jetzt && z.segment.bis > H.jetzt))).map(z => z.personId); w = KERN.stoerungAnwenden(w, { ohneFahrzeuge: [{ id, von: Math.max(mitte(q.ab, '00:00'), H.jetzt, ...halter.map(p => abFuer(w, p, q.ab, H.jetzt))), bis: EWIG }] }); }
      else if (q.art === 'dazu') { const ab = Math.max(mitte(q.ab, '00:00'), H.jetzt), immer = [{ von: ab, bis: EWIG }]; w = { ...w, personal: { ...w.personal, ressourcen: [...L(w.personal.ressourcen), { typ: 'person', id: neuId(q), verfuegbar: immer, eigenschaften: { funktionen: Object.fromEntries(L(q.fn).map(c => [String(c), { gueltig: immer, offen: [], abgelaufen: [], gesperrt: [], fehlt: [] }])), sperren: ab > 0 ? [{ von: 0, bis: ab }] : [], nein: [], unsicher: [], fiktiv: true, anzeige: 'Neue Person' } }] } }; }
      else if (q.art === 'zusage' && pid) { const e = L(w.engagements).find(x => x.engagementId === q.sid); if (e && e.segment.von > H.jetzt) w = KERN.stoerungAnwenden(w, { ohnePersonen: [{ id: pid, von: e.segment.von, bis: e.segment.bis }] }); }
    }
    return w;
  }
  /* Der Führerschein steht nicht in der Woche, sondern in einer eigenen Liste: „gueltig“ oder [[ab Minute, Stand] …] */
  function scheine(alt, liste, H, w) {
    const l = L(liste).filter(q => q.art === 'schein' && H.person(q.p)), da = L(liste).filter(q => q.art === 'dazu'); if (!l.length && !da.length) return alt; const neu = { ...(alt || {}) }; for (const q of da) neu[neuId(q)] = q.schein ? 'gueltig' : 'ungueltig';
    for (const q of l) { const id = H.person(q.p), s = neu[id], ab = w ? abFuer(w, id, q.ab, H.jetzt) : mitte(q.ab, '00:00'); neu[id] = [...(s == null ? [[0, 'unbekannt']] : typeof s === 'string' ? [[0, s]] : s.filter(x => x[0] < ab)), [ab, 'ungueltig']]; }
    return neu;
  }
  return { neuId, anwenden, scheine, kommtDazu, schichtId, schichtVon, gleich };
})();
