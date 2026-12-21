// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F2/F5/F6.
//
// Un champ non contrôlé (`defaultValue`) écrit au blur. Comparer la valeur
// au `defaultValue` ne suffit pas : React remet `defaultValue` à jour quand
// l'écran se relit (le collègue vient d'écrire), et le champ traversé à la
// tabulation réécrivait alors sa valeur PÉRIMÉE par-dessus la sienne.
// La seule référence juste est la valeur au moment où l'on est ENTRÉ dans
// le champ : on la retient au focus, on n'écrit que si elle a changé.

import { tt } from "../../i18n.js";

/** Revue F11 : « 1 Schicht », « 2 Schichten » — le nombre accorde le mot (traduit). */
export const zahlWort = (n, einzahl, mehrzahl) => `${n} ${tt(Number(n) === 1 ? einzahl : mehrzahl)}`;

// La valeur au focus est tenue par NOM de champ (un seul champ a le focus à
// la fois) : ZahlFeld rend au blur un événement recopié, sans `dataset`.
const AM_FOKUS = new Map();

/** onFocus={fokusMerken("budget")} — retient la valeur à l'entrée dans le champ. */
export function fokusMerken(name) {
  return (e) => { AM_FOKUS.set(name, String((e && e.target && e.target.value) ?? "")); };
}

/** Dans onBlur : vrai seulement si la valeur a changé depuis le focus.
 *  Sans focus retenu (blur sans focus), repli sur le defaultValue du champ. */
export function feldGeaendert(name, e) {
  const t = (e && e.target) || {};
  const jetzt = String(t.value ?? "");
  const war = AM_FOKUS.has(name) ? AM_FOKUS.get(name) : String(t.defaultValue ?? "");
  AM_FOKUS.delete(name);
  return jetzt !== war;
}

/** Nachtrag « Bearbeiten » (F5) : seuls les champs changés depuis l'ouverture
 *  partent — un champ resté tel quel n'écrase pas la correction d'un collègue. */
export function nurGeaendert(vorher = {}, nachher = {}) {
  const out = {};
  Object.keys(nachher).forEach((k) => { if (String(nachher[k] ?? "") !== String(vorher[k] ?? "")) out[k] = nachher[k]; });
  return out;
}
