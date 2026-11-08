// La bascule de Heute : localStorage « ma.heute » = « alt » rend l'écran d'avant (repli).
export const HEUTE_SCHALTER = "ma.heute";
export function heuteAlt() {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(HEUTE_SCHALTER) === "alt"; } catch { return false; }
}

// La bascule de l'en-tête, séparée (A) : localStorage « ma.kopf » = « alt ».
export const KOPF_SCHALTER = "ma.kopf";
export function kopfAlt() {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(KOPF_SCHALTER) === "alt"; } catch { return false; }
}
