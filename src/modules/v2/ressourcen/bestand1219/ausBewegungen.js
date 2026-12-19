// ============================================================
//  V2 · K-BESTAND-BEWEGUNG (compte 3, 19.12.2026) · ausBewegungen.js — décision D11(b) : un stock calculé à partir des mouvements
//  s'affiche, avec « aus Bewegungen berechnet », quand le champ `bestand` de l'article est illisible.
//  Clé fix:bestand_aus_bewegungen_1219 (AUS : rien). Fiche : docs/schalter/fix-bestand-aus-bewegungen-1219.md.
//  N'agit QUE si fix:bestand_ungelesen_1219 est AN aussi (sinon rien n'est « nicht gelesen » à nuancer). PUR.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BESTAND_AUS_BEWEGUNGEN_1219 = "fix:bestand_aus_bewegungen_1219";
export const AUS_BEWEGUNGEN_TEXT = "aus Bewegungen berechnet";
export const bewegungAn = () => { try { return schalterAn(V2_BESTAND_AUS_BEWEGUNGEN_1219) === true; } catch { return false; } };

const NICHT_STAND = new Set(["verbrauch", "defekt_erledigt"]);   // comme artikelStand : ni sortie ni retour

/** Au moins un mouvement de cet article entre dans le calcul d'`artikelStand`. */
export function hatBewegung(artikelId, bewegungen) {
  return (Array.isArray(bewegungen) ? bewegungen : []).some((b) => b && b.artikelId === artikelId && !NICHT_STAND.has(b.typ));
}

/** Vrai : `bestand` illisible (ungelesen AN) + stock calculé par artikelStand à partir de mouvements → on montre ce stock, étiqueté. */
export function ausBewegungenGilt({ ungelesenAn, bestandLesbar, stand, artikelId, bewegungen }) {
  return !!(ungelesenAn && !bestandLesbar && stand && Number.isFinite(stand.imLager) && bewegungAn() && hatBewegung(artikelId, bewegungen));
}
