// ============================================================
//  V2 · VERGLEICH NICHT GELESEN · texte.js (I164c, compte 2, 19.12.2026) — relecture PURE du Vergleich réel
//  ({ fehlend, varianten: [{ zustand, grund, stunden, gefordert, teams, posten, verdikte, … }] }) :
//   · Wochenplan non lu → chaque variante « zu bestätigen », grund « Wochenplan nicht gelesen. », Std./Teams/Posten
//     « nicht gelesen » (comme la Krise réelle, I158f §9.5) — jamais 0 ni « bereit » ;
//   · Wochenplan lu mais aucune Schicht dans la variante → « Keine Schicht gelesen. » au lieu de « Alle Schichten bereit. ».
//  Rien à relire → le même objet. PUR : aucun import, ni React, ni I/O, ni horloge, ni paie.
// ============================================================
const NG = "nicht gelesen";

/** Une variante relue. `gelesen` : le Wochenplan est lu. */
export function varianteOhneSchicht(p, gelesen) {
  if (!p) return p;
  if (!gelesen) return { ...p, zustand: "zu_bestaetigen", stunden: NG, gefordert: NG, teams: NG, posten: NG, grund: "Wochenplan nicht gelesen." };
  return Array.isArray(p.verdikte) && !p.verdikte.length ? { ...p, grund: "Keine Schicht gelesen." } : p;
}

/** Le Vergleich relu ; rien à relire → le même objet. */
export function vergleichOhneSchicht(vg) {
  if (!vg || !Array.isArray(vg.varianten)) return vg;
  const gelesen = !(Array.isArray(vg.fehlend) && vg.fehlend.includes("Wochenplan"));
  const varianten = vg.varianten.map((p) => varianteOhneSchicht(p, gelesen));
  return varianten.every((p, i) => p === vg.varianten[i]) ? vg : { ...vg, varianten };
}
