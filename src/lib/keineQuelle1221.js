// ============================================================
//  C2-NICHT-GELESEN P6a (22.12.2026, compte 2) — clé fix:keine_quelle_1221 (AUS par défaut). Décision COORD2 (22.12 05:34Z).
//  Trois textes disaient « nicht gelesen » pour une donnée qu'AUCUNE source ne porte (rien n'est lu, rien ne peut l'être) :
//    · Planspiel › Steuerpult › Pilot der V2 : « Stand » de chaque Los L0–L7 (l'état d'un Los n'est mesuré nulle part) ;
//    · Lage › fünf Fragen : « Art des Auftrags (fest, Rahmen, angefragt, Hypothese) » (la nature du contrat client n'est pas stockée) ;
//    · Planspiel › fiche « Einstellen » : « Vertragspriorität » (la priorité du contrat client n'est pas stockée).
//  Ce sont des données que le concept demande et qui n'existent pas encore. AN : ces trois textes disent « keine Quelle » (plus vrai :
//  aucune lecture n'a échoué). AUS : le texte d'hier à l'octet. Rien d'autre n'est touché : une lecture qui échoue reste « nicht gelesen ».
//  Feuille : seulement schalterKarte.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const KEINE_QUELLE_SCHALTER = "fix:keine_quelle_1221";
export const KEINE_QUELLE = "keine Quelle";
export const keineQuelleAn = () => { try { return schalterAn(KEINE_QUELLE_SCHALTER) === true; } catch { return false; } };
/** `text` tel quel ; clé AN : le « nicht gelesen » FINAL remplacé par « keine Quelle » (rien d'autre). */
export const ohneQuelle = (text) => (typeof text === "string" && keineQuelleAn() ? text.replace(/nicht gelesen$/, KEINE_QUELLE) : text);
