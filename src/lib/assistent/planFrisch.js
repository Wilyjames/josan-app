// ============================================================
//  A1 · 25.12.2026 — EIN JA, MEHRERE SCHRITTE : der zweite Schritt liest den Plan, den der erste geschrieben hat.
//  Die App gibt den Türen des Plans `weeks: () => data.weeks` : das ist der Plan des Bildes, auf dem Ja gedrückt wurde. Der zweite Schritt desselben
//  Auftrags las deshalb noch den Plan von vorher und hielt sich für überholt (« Der Plan hat sich seitdem geändert »), sobald beide Schritte dieselbe Woche
//  betrafen : die erste Person war raus, der Ersatz nicht drin. Hier merkt sich die Tür die Woche, die sie gerade geschrieben hat, solange die App noch
//  das alte Bild gibt. Kommt ein neues Bild, zählt nur noch dieses. Scheitert der Schritt, gilt wieder, was vor ihm galt. Es wird nichts zusätzlich geschrieben.
// ============================================================
let bild = null;   // { basis : das Bild der App, neu : Map(weekTag → Woche nach dem Schritt) }

const sicht = (h) => ({ ...h,
  weeks: () => { const w = h.weeks(); return bild && Array.isArray(w) && bild.basis === w ? w.map((x) => (x && bild.neu.get(x.tag)) || x) : w; },
  updateWeek: (wi, tun) => { const basis = h.weeks(); return h.updateWeek(wi, (w) => {
    const r = tun(w); if (w && w.tag && Array.isArray(w.blocks)) bild = { basis, neu: new Map([...(bild && bild.basis === basis ? bild.neu : []), [w.tag, { ...w, blocks: JSON.parse(JSON.stringify(w.blocks)) }]]) }; return r; }); } });

/** Eine Tür des Plans (planSchreiben, planZuruecknehmen), die ihren eigenen letzten Schritt kennt. */
export function planFrisch(tuer, h = {}) {
  if (!h || typeof h.weeks !== "function" || typeof h.updateWeek !== "function") return tuer(h);
  const tun = tuer(sicht(h)); return async (args) => { const war = bild; try { return await tun(args); } catch (e) { bild = war; throw e; } };
}
