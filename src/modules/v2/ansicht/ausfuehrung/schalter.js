// ============================================================
//  V2 · AUSFÜHRUNG (plan 1217, LOT E, 18.12.2026) — la clé de l'écran d'exécution : concept:v2_ausfuehrung_1218, AUS par défaut.
//  L'écran lit les dossiers stockés (R6) : il faut AUSSI la clé du dossier stocké (concept:v2_dossier_1218). Sans carte, carte
//  illisible, toute autre valeur que « an » : éteinte → l'hôte rend exactement ce qu'il rendait (aucun nœud, aucun appel).
//  Fiche : docs/schalter/concept-v2-ausfuehrung-1218.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { SPEICHER_SCHALTER } from "../../dossier/speicher.js";

export const AUSFUEHRUNG_SCHALTER = "concept:v2_ausfuehrung_1218";
const an = (karte, k) => { try { return karte(k) === true; } catch { return false; } };
/** Vrai si l'écran d'exécution ET le dossier stocké sont « an ». */
export const v2AusfuehrungAn = (karte = schalterAn) => an(karte, AUSFUEHRUNG_SCHALTER) && an(karte, SPEICHER_SCHALTER);
/** AUDIT §19.3 (18.12) : les trois questions du dossier terminé, dans l'écran d'exécution — clé concept:v2_audit_19_1218, AUS. */
export const AUDIT19_SCHALTER = "concept:v2_audit_19_1218";
export const audit19An = (karte = schalterAn) => an(karte, AUDIT19_SCHALTER);
/** LOT concept:v2_geste_nachweis_1220 (20.12) : la preuve propre au geste dans chaque ligne (nachweisAnzeige.js), AUS par défaut. */
export const GESTE_NACHWEIS_SCHALTER = "concept:v2_geste_nachweis_1220";
export const gesteNachweisAn = (karte = schalterAn) => an(karte, GESTE_NACHWEIS_SCHALTER);
/** LOT concept:v2_ausfuehrung_bleibt_1220 (20.12) : ce que le dossier garde malgré la correction (stand.js bleibtImDossier), AUS par défaut. */
export const AUSFUEHRUNG_BLEIBT_SCHALTER = "concept:v2_ausfuehrung_bleibt_1220";
export const ausfuehrungBleibtAn = (karte = schalterAn) => an(karte, AUSFUEHRUNG_BLEIBT_SCHALTER);
/** LOT concept:v2_ausfuehrung_basis_1220 (20.12) : avant Ja / Nein / Einspruch / Verwerfen / Rückgängig, l'état présent du dossier est relu (basis1220.js), AUS par défaut. */
export const AUSFUEHRUNG_BASIS_SCHALTER = "concept:v2_ausfuehrung_basis_1220";
export const ausfuehrungBasisAn = (karte = schalterAn) => an(karte, AUSFUEHRUNG_BASIS_SCHALTER);
/** LOT concept:v2_wiederaufnahme_1220 (20.12) : reprise partielle d'un dossier tombé et correction explicite d'un effet déjà reçu (wieder1220.js), AUS par défaut. */
export const WIEDERAUFNAHME_SCHALTER = "concept:v2_wiederaufnahme_1220";
export const wiederaufnahmeAn = (karte = schalterAn) => an(karte, WIEDERAUFNAHME_SCHALTER);
/** LOT concept:v2_storno_bedingungen_1220 (20.12) : en cas de renoncement, annulable ?, coût, autorisation, condition du module (storno1220.js), AUS par défaut. */
export const STORNO_BEDINGUNGEN_SCHALTER = "concept:v2_storno_bedingungen_1220";
export const stornoBedingungenAn = (karte = schalterAn) => an(karte, STORNO_BEDINGUNGEN_SCHALTER);
