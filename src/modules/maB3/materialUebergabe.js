// FIX-TANK 08.11 · les trois issues d'une Übergabe (« ✓ Alles annehmen », « ◐ Nur teilweise », « ✗ Ablehnen ») dans la feuille
// palette MaterialBlattUebergabe : ce qui manque avant l'envoi. Mêmes règles que l'ancien écran (MaterialMaBereich) et que le dépôt
// (repository.uebergabeBestaetigen) : 0 < erhalten < menge et ≤ ce qui est dehors (n°312) ; Grund Pflicht pour teilweise et abgelehnt ;
// Mängel Pflicht si le Zustand est defekt ou beschaedigt (Bloc 21). Le dépôt reste l'autorité.
import { clean } from "../../lib/format.js";

export const UEB_ARTEN = { voll: "voll", teil: "teilweise", ab: "abgelehnt" };
export const ZUSTAENDE = [["einsatzbereit", "Einsatzbereit"], ["gebraucht", "Gebraucht"], ["beschaedigt", "Beschädigt"], ["unvollstaendig", "Unvollständig"], ["defekt", "Defekt"]];
export const mitMaengeln = (zustand) => zustand === "defekt" || zustand === "beschaedigt";

/** AUDIT2-1113 A2-ma-21 : un article en Stück se compte en pièces entières ; en m / kg / l… la quantité peut être décimale
 *  (le dépôt l'admet : 0 < erhalten < gesamt, material/repository.js). Sans unité : Stück (comportement d'avant). */
export const stueckEinheit = (einheit) => /^(st(ü|ue)ck|stk\.?)?$/i.test(String(einheit == null ? "" : einheit).trim());

/** Plafond de la quantité reçue (Teilannahme) : ce qui est encore dehors, et jamais la totalité. */
export function teilMax(menge, draussen, einheit = null) {
  if (!stueckEinheit(einheit)) return Math.max(0, Math.min(Number(draussen) || 0, Number(menge) || 0));   // borne haute EXCLUE quand = menge (teilOk)
  return Math.max(0, Math.min(Number(draussen) || 0, (Number(menge) || 0) - 1));
}
/** La quantité reçue est-elle une Teilannahme valable ? Stück : entier de 1 à teilMax ; autre unité : 0 < n < menge et n ≤ dehors. */
export function teilOk(erhalten, menge, draussen, einheit = null) {
  const n = teilMenge(erhalten);
  if (String(erhalten ?? "").trim() === "") return false;
  if (stueckEinheit(einheit)) return Number.isInteger(n) && n >= 1 && n <= teilMax(menge, draussen);
  return n > 0 && n < (Number(menge) || 0) && n <= (Number(draussen) || 0) && Math.round(n * 1000) === n * 1000;
}

/** Ce qui manque avant l'envoi ("" = prêt). `art` : voll | teil | ab. */
export function uebGrund({ art, menge, draussen, erhalten, grund, zustand, maengel, einheit = null }) {
  if (!UEB_ARTEN[art]) return "Unbekannte Annahme";
  if (art === "teil" && !stueckEinheit(einheit)) {
    if (!teilOk(erhalten, menge, draussen, einheit)) return `Angenommene Menge über 0 und unter ${Math.min(Number(menge) || 0, Number(draussen) || 0)} ${String(einheit).trim()} angeben`;
  } else if (art === "teil") {
    const n = Number(String(erhalten ?? "").replace(",", "."));
    const max = teilMax(menge, draussen);
    if (!String(erhalten ?? "").trim() || !Number.isInteger(n) || n < 1 || n > max) return `Angenommene Menge zwischen 1 und ${max} angeben`;
  }
  if (art !== "voll" && !clean(grund)) return "Grund angeben — Pflicht";
  if (mitMaengeln(zustand) && !clean(maengel)) return "Mängel beschreiben — Pflicht";
  return "";
}

/** La quantité reçue telle que uebGrund la lit (« 2,0 » = 2) — une seule lecture pour le contrôle, l'affichage et l'envoi. */
export function teilMenge(erhalten) {
  const n = Number(String(erhalten ?? "").trim().replace(",", "."));
  return Number.isFinite(n) ? n : 0;
}

/** PARCOURS 004-05 — « Abgelehnt (geht zurück) » : ce qui repart, seulement pour une quantité reçue VALIDE (entier de 1 à teilMax) ;
 *  sinon « — » (« -1 » affichait 3 pour 2 pièces déposées, « 1.5 » une demi-pièce). */
export function teilRest(erhalten, menge, draussen, einheit = null) {
  const n = teilMenge(erhalten);
  const ok = stueckEinheit(einheit) ? String(erhalten ?? "").trim() !== "" && Number.isInteger(n) && n >= 1 && n <= teilMax(menge, draussen)
    : teilOk(erhalten, menge, draussen, einheit);
  if (ok && !stueckEinheit(einheit)) return Math.round(Math.max(0, (Number(draussen) || 0) - n) * 1000) / 1000;
  return ok ? Math.max(0, (Number(draussen) || 0) - n) : "\u2014";
}
