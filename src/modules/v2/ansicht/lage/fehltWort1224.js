// A1 (24.12.2026) — ce qui manque à un Einsatz, dit en mots : un matériel, un véhicule ou un lit n'est ni une « Rolle » ni quelqu'un qu'on remplace. PUR.
// Entrée : les textes « 3 × Material: Handlampe » / « 1 × Unterkunft: Bett » / « 1 × SI » des verdicts ; sortie : « 3 × Handlampe » et le verbe juste.
const txt = (v) => (v == null ? "" : String(v)).trim();
const SACHE = /^(\d+\s*×\s*)?(Material|Fahrzeug|Unterkunft):\s*/;
const liste = (l) => (Array.isArray(l) ? l : [l]).map(txt).filter(Boolean);
const PLATZ = /^(\d+)\s*×\s*Fahrzeug:\s*(?=Fahrer)/;   // « 1 × Fahrzeug: Fahrer » : une personne, pas un véhicule
const art = (t) => (PLATZ.test(txt(t)) ? "" : (SACHE.exec(txt(t)) || [])[2] || "");
export const istSache = (t) => !!art(t);
export const ohneArt = (t) => txt(t).replace(PLATZ, "$1 ").replace(SACHE, "$1");
/** « 3 × Handlampe, 1 × SI » */
export const fehltText = (l) => liste(l).map(ohneArt).join(", ");
/** Le titre de la ligne : seulement des personnes « Offene Rolle », une seule sorte de chose « Material fehlt », sinon « Es fehlt ». */
export function fehltTitel(l) {
  const f = liste(l), a = [...new Set(f.map(art))]; if (f.length && f.every((x) => PLATZ.test(x))) return "Es fehlt";
  return !a.length || (a.length === 1 && !a[0]) ? "Offene Rolle" : a.length === 1 ? `${a[0]} fehlt` : "Es fehlt";
}
/** Il ne manque que des choses : l'écran où on les règle. Une personne manque aussi, ou rien : null (les Schichten). */
const ORT = Object.freeze({ Material: "material", Fahrzeug: "fzzuord", Unterkunft: "unterkunft" }), NAME = Object.freeze({ Material: "Material öffnen", Fahrzeug: "Fuhrpark öffnen", Unterkunft: "Unterkunft öffnen" });
export function fehltZiel(l) { const a = liste(l).map(art); return a.length && a.every(Boolean) ? { view: ORT[a[0]], wort: NAME[a[0]] } : null; }
/** « Ersatz für 1 × SI suchen » · « 3 × Handlampe beschaffen » · les deux avec « und ». */
export function fehltTat(l) {
  const f = liste(l), p = f.filter((x) => !istSache(x)).map(ohneArt), m = f.filter(istSache).map(ohneArt);
  return [p.length ? `Ersatz für ${p.join(", ")} suchen` : "", m.length ? `${m.join(", ")} beschaffen` : ""].filter(Boolean).join(" und ");
}
/** La phrase d'un verdict pour l'écran : « (200: … » est un numéro de Funktion ; « Verfügbarkeit nicht erklärt » = la personne n'a pas encore dit oui. Le verdict lui-même ne change pas. */
export const satzKlar = (s) => txt(s).replace(/\((\d{3}): /g, "(Funktion $1: ").replaceAll("Verfügbarkeit nicht erklärt", "hat noch nicht zugesagt");
