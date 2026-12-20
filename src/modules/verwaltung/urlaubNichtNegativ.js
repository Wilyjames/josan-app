// ============================================================
//  M9 (01.12.2026) — décision de la propriétaire (30.11, bus inbox/M3 dec4 §A.3) : CASES URLAUB.
//  Anspruch et Genommen : nombres négatifs INTERDITS à la saisie (min 0, refus dit par ZahlFeld, la valeur d'avant
//  reste). Übertrag : le négatif reste permis (un congé pris en avance se reporte).
//  NOUVELLES SAISIES SEULEMENT : une valeur stockée négative n'est ni relue ni réécrite — la borne d'un champ dont la
//  valeur d'ouverture est déjà négative est CETTE valeur (M9 01.12 f1, hier : aucune borne) : elle-même passe, rien en
//  dessous (une borne 0 la ferait juger illisible au blur ; aucune borne laissait taper « -9 » sur « -3 »).
//  Clé client : read_from["urlaub:nicht_negativ_1201"] = "an" ; AUS = comme hier (aucune borne).
//  Fiche : docs/schalter/urlaub-nicht-negativ-1201.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js"; import { zahlAnzeige, zahlEingabeLesen } from "../../lib/zahlEingabe.js";   // M9 (01.12) f1 : + zahlAnzeige, zahlEingabeLesen (hier : sans)

export const URLAUB_NICHT_NEGATIV_SCHALTER = "urlaub:nicht_negativ_1201";
export function urlaubNichtNegativAn() {
  try { return schalterAn(URLAUB_NICHT_NEGATIV_SCHALTER) === true; } catch { return false; }
}
/** La borne `min` d'une case Anspruch / Genommen sous la clé : min(valeur d'ouverture, 0) — "0", ou la valeur stockée
 *  si elle est déjà négative (ni relue ni réécrite, mais plus rien en dessous) ; undefined sans la clé (= hier). */
export function urlaubMinNull(basisWert) {
  if (!urlaubNichtNegativAn()) return undefined;
  const s = String(basisWert == null ? "" : basisWert).trim().replace(",", ".").replace("−", "-");
  const n = s === "" ? null : Number(s);
  return n != null && Number.isFinite(n) && n < 0 ? urlaubAngezeigt(n) : "0";   // M9 (01.12) f1 : une case déjà négative est bornée à SA valeur stockée (min(stockée, 0)) — on ne descend pas plus bas, rien de stocké n'est réécrit (la borne est la valeur telle que ZahlFeld l'affiche et la relit : elle passe toujours sa propre borne) (hier : undefined, aucune borne → « -9 » accepté)
}
// M9 (01.12) f1 — la valeur stockée telle que la case l'AFFICHE puis la RELIT (ZahlFeld punktIstDezimal, six décimales) :
//  « -0.1234567 » s'affiche « -0,123457 » ; une borne à -0.1234567 refuserait la valeur affichée elle-même au blur.
//  M9 (01.12) R2 : et jamais au-dessus de la valeur stockée exacte. Ce qui part après un refus : la valeur stockée EXACTE
//  (ZahlFeld vorherExakt, posé par la case sous la clé), jamais l'affichée arrondie.
function urlaubAngezeigt(n) {
  const opt = { nachkomma: 6, punktIstDezimal: true };
  const w = zahlEingabeLesen(zahlAnzeige(n, opt), opt).wert;
  return String(typeof w === "number" && Number.isFinite(w) ? Math.min(w, n, 0) : n);   // M9 (01.12) R2 : la borne laisse passer ET l'affichée relue ET la valeur stockée exacte (hier : min(w, 0) — -0.1234564 s'affiche « -0,123456 », borne -0.123456, la stockée elle-même en dessous)
}
