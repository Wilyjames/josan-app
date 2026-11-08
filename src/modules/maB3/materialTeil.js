// FIX-TANK 08.11 · « Nur teilweise » en un geste : les contrôles de la feuille palette MaterialBlattTeil.
// Mêmes bornes que l'ancien écran (MaterialMaBereich, n°312 : max = min(draußen, menge − 1)) et que le dépôt
// (repository.uebergabeBestaetigen : 0 < erhalten < menge, « Teilannahme: der Grund ist Pflicht »). Le dépôt reste l'autorité.
import { clean } from "../../lib/format.js";

/** Plafond de la quantité reçue : ce qui est encore dehors, et jamais la totalité. */
export function teilMax(menge, draussen) {
  return Math.max(0, Math.min(Number(draussen) || 0, (Number(menge) || 0) - 1));
}

/** Ce qui manque avant l'envoi ("" = prêt). */
export function teilGrund({ menge, draussen, erhalten, grund }) {
  const n = Number(String(erhalten ?? "").replace(",", "."));
  const max = teilMax(menge, draussen);
  if (!String(erhalten ?? "").trim() || !Number.isInteger(n) || n < 1 || n > max) return `Angenommene Menge zwischen 1 und ${max} angeben`;
  if (!clean(grund)) return "Grund angeben — Pflicht";
  return "";
}
