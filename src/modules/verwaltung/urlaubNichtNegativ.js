// ============================================================
//  M9 (01.12.2026) — décision de la propriétaire (30.11, bus inbox/M3 dec4 §A.3) : CASES URLAUB.
//  Anspruch et Genommen : nombres négatifs INTERDITS à la saisie (min 0, refus dit par ZahlFeld, la valeur d'avant
//  reste). Übertrag : le négatif reste permis (un congé pris en avance se reporte).
//  NOUVELLES SAISIES SEULEMENT : une valeur stockée négative n'est ni relue ni réécrite — la borne ne s'applique pas
//  à un champ dont la valeur d'ouverture est déjà négative (sinon ZahlFeld la jugerait illisible au blur et
//  rendrait "" au formulaire, qui l'écrirait).
//  Clé client : read_from["urlaub:nicht_negativ_1201"] = "an" ; AUS = comme hier (aucune borne).
//  Fiche : docs/schalter/urlaub-nicht-negativ-1201.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const URLAUB_NICHT_NEGATIV_SCHALTER = "urlaub:nicht_negativ_1201";
export function urlaubNichtNegativAn() {
  try { return schalterAn(URLAUB_NICHT_NEGATIV_SCHALTER) === true; } catch { return false; }
}
/** La borne `min` d'une case Anspruch / Genommen : "0" sous la clé, sauf si la valeur d'ouverture est déjà
 *  négative (valeur stockée : ni relue ni réécrite) ; undefined sinon (= hier). */
export function urlaubMinNull(basisWert) {
  if (!urlaubNichtNegativAn()) return undefined;
  const s = String(basisWert == null ? "" : basisWert).trim().replace(",", ".").replace("−", "-");
  const n = s === "" ? null : Number(s);
  return n != null && Number.isFinite(n) && n < 0 ? undefined : "0";
}
