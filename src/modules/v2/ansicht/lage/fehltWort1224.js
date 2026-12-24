// A1 (24.12.2026) — ce qui manque à un Einsatz, dit en mots : un matériel n'est ni une « Rolle » ni quelqu'un qu'on remplace. PUR.
// Entrée : les textes « 3 × Material: Handlampe » / « 1 × SI » des verdicts ; sortie : « 3 × Handlampe » et le verbe juste.
const txt = (v) => (v == null ? "" : String(v)).trim();
const SACHE = /^(\d+\s*×\s*)?Material:\s*/;
const liste = (l) => (Array.isArray(l) ? l : [l]).map(txt).filter(Boolean);
export const istSache = (t) => SACHE.test(txt(t));
const PLATZ = /^(\d+)\s*×\s*Fahrzeug:\s*/;   // « 1 × Fahrzeug: Fahrer » : une personne, pas un véhicule
export const ohneArt = (t) => txt(t).replace(SACHE, "$1").replace(PLATZ, "$1 ");
/** « 3 × Handlampe, 1 × SI » */
export const fehltText = (l) => liste(l).map(ohneArt).join(", ");
/** Le titre de la ligne : seulement des personnes « Offene Rolle », seulement du matériel « Material fehlt », les deux « Es fehlt ». */
export function fehltTitel(l) {
  const f = liste(l), n = f.filter(istSache).length;
  if (!n && f.length && f.every((x) => PLATZ.test(x))) return "Es fehlt";
  return !n ? "Offene Rolle" : n === f.length ? "Material fehlt" : "Es fehlt";
}
/** « Ersatz für 1 × SI suchen » · « 3 × Handlampe beschaffen » · les deux avec « und ». */
export function fehltTat(l) {
  const f = liste(l), p = f.filter((x) => !istSache(x)).map(ohneArt), m = f.filter(istSache).map(ohneArt);
  return [p.length ? `Ersatz für ${p.join(", ")} suchen` : "", m.length ? `${m.join(", ")} beschaffen` : ""].filter(Boolean).join(" und ");
}
