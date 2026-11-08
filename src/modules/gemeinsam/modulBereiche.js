// ============================================================
//  03.11.2026 · DIE BEREICHE EINES MODULS — die Regel, rein, für alle Module.
//  Ein Bereich bündelt Reiter (`segs`) ; jeder Reiter gehört GENAU einem
//  Bereich, keiner fällt weg. Das LN-Modul hat seine eigene Tabelle
//  (ln/lnBereiche.js) ; Material und Material-QR lesen diese Regel.
// ============================================================

/** Der Bereich eines Reiters ; unbekannt → `standard`. */
export function bereichVonSeg(bereiche, seg, standard = "") {
  const b = (bereiche || []).find((x) => x.segs.includes(seg));
  return b ? b.id : standard || ((bereiche && bereiche[0] && bereiche[0].id) || "");
}

/** Der erste verfügbare Reiter eines Bereichs (`da(seg)` : zeigt er sich ?). */
export function ersterReiterIn(bereiche, id, da = () => true) {
  const b = (bereiche || []).find((x) => x.id === id);
  if (!b) return "";
  return b.segs.find((s) => da(s)) || b.segs[0];
}

/** Prüft eine Tabelle : jeder Reiter in genau einem Bereich. Rendert die fehlenden/doppelten. */
export function bereicheLuecken(bereiche, segs) {
  const alle = (bereiche || []).flatMap((b) => b.segs);
  return {
    fehlen: segs.filter((s) => !alle.includes(s)),
    doppelt: alle.filter((s, i) => alle.indexOf(s) !== i),
    fremd: alle.filter((s) => !segs.includes(s)),
  };
}
