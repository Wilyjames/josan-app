// ============================================================
//  11.11.2026 · AUDIT « fuhrpark » ⑦ — UN JOUR N'EST PAS « 1 Tagen ».
//  Les échéances du Fuhrpark (TÜV, Führerschein, Wartung geplant) collaient
//  le nombre devant un pluriel fixe : « TÜV in 1 Tagen », « läuft in 0 Tagen
//  ab », « 1 Tage überfällig ». Trois mots purs, une seule règle, pour tous
//  les écrans du module. Le pluriel reste mot pour mot ce qu'il était.
// ============================================================
const n0 = (n) => Math.abs(Math.trunc(Number(n) || 0));

/** « heute » · « morgen » · « in 5 Tagen » — pour une échéance À VENIR (n ≥ 0). */
export function inTagenWort(n) {
  const t = n0(n);
  return t === 0 ? "heute" : t === 1 ? "morgen" : `in ${t} Tagen`;
}

/** « 1 Tag » · « 5 Tage » (« 0 Tage » reste un compte). */
export function tageZahl(n) {
  const t = n0(n);
  return `${t} ${t === 1 ? "Tag" : "Tage"}`;
}

/** « 1 Tag überfällig » · « 21 Tage überfällig » — le signe ne compte pas. */
export function ueberfaelligWort(n) {
  return `${tageZahl(n)} überfällig`;
}
