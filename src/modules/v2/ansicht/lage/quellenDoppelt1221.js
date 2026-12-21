// ============================================================
//  V2 · LAGE · fix:v2_lage_quellen_doppelt_1221 (K-LAGE-CSS, compte 3, 21.12.2026) — une source lue deux fois dans le volet.
//  CAUSE : les moteurs de ressources ajoutent leur clé INTERNE en minuscules à côté des sources de l'app qu'ils reçoivent :
//  ressourcen/fahrzeug.js:94 `{ ...quellen, fahrzeuge }` reçoit déjà « Fahrzeuge » (anschluss/lesen.js:137, pick) ; de même
//  betten.js:80 (unterkuenfte ↔ « Unterkünfte »), material.js:79 (artikel ↔ « Material »), buero.js:47 (vertretungsplan ↔
//  « Vertretungsplan »). Le verdict porte donc deux entrées pour une même source, et le volet « Ausgewählte Entscheidung »
//  affiche « Fahrzeuge: gelesen » ET « fahrzeuge: gelesen ».
//  CORRECTION (à l'affichage, le contrat des moteurs et des verdicts ne bouge pas) : la clé interne est rendue sous le nom de
//  la source de l'app ; quand les deux existent, une seule entrée, « gelesen » seulement si les DEUX le sont (une source non
//  lue n'est jamais cachée). Ordre : celui de la première apparition.
//  AUS (clé absente ou ≠ « an ») → le même tableau (même objet). PUR : aucune I/O ; import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_LAGE_QUELLEN_DOPPELT = "fix:v2_lage_quellen_doppelt_1221";
export const quellenDoppeltAn = () => { try { return schalterAn(V2_LAGE_QUELLEN_DOPPELT) === true; } catch { return false; } };

/** Clé interne d'un moteur → nom de la source dans l'app (anschluss/quellen.js). */
export const INTERN_ZU_APP = Object.freeze({ fahrzeuge: "Fahrzeuge", fuehrerscheine: "Führerscheine", unterkuenfte: "Unterkünfte", artikel: "Material", vertretungsplan: "Vertretungsplan" });

/** [{ k, s }] (modell.entscheidung) → sans doublon. AUS : le même tableau. */
export function quellenOhneDoppel(quellen, { an = quellenDoppeltAn } = {}) {
  if (!an() || !Array.isArray(quellen)) return quellen;
  const out = [], pos = new Map();
  for (const x of quellen) {
    if (!x) continue;
    const k = Object.prototype.hasOwnProperty.call(INTERN_ZU_APP, x.k) ? INTERN_ZU_APP[x.k] : x.k;
    if (pos.has(k)) { const alt = out[pos.get(k)]; if (x.s !== "gelesen") out[pos.get(k)] = { ...alt, s: x.s }; continue; }
    pos.set(k, out.length); out.push(k === x.k ? x : { ...x, k });
  }
  return out;
}
