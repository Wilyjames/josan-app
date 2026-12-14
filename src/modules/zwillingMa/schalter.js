// ============================================================
//  M3 · 08.12.2026 — LA CLÉ DU JUMEAU ÉTENDU MITARBEITER : `zwilling:ma_erweitert_1208` (clé client, read_from).
//  Livrée AN (règle du 08.12) ; éteinte si absente, « aus », toute autre valeur, carte illisible = éteinte. Seul « an » allume.
//  AUS : aucun point d'entrée n'est rendu (ni la ligne « Mein Stand » du menu MA, ni le bouton « Zwilling » de la
//  liste du personnel), rien n'est monté (la vue est dans le bundle : import statique), aucune lecture ne part — l'app d'hier à l'identique.
//  Fiche : docs/schalter/zwilling-ma-erweitert-1208.md.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MA_ERWEITERT_SCHALTER = "zwilling:ma_erweitert_1208";

export function maErweitertAn() {
  try { return schalterAn(MA_ERWEITERT_SCHALTER) === true; } catch { return false; }
}

// ============================================================
//  DOK · 14.12.2026 — ordre de la propriétaire : « un Mein Zwilling pour le Mitarbeiter où il voit tout », jamais caché.
//  Clé `ma:mein_zwilling_sichtbar_1214` (AUS par défaut ; seul « an » allume). AN :
//   · la carte de Heute (« Dein Stand », ma:zwilling_einfach_1213) s'appelle « Mein digitaler Zwilling », montre TOUJOURS
//     tous ses maillons (même quand tout est prêt) et porte « Alles ansehen », qui ouvre la vue complète ;
//   · l'entrée du menu de l'avatar et sa feuille s'appellent « Mein digitaler Zwilling » (au lieu de « Mein Stand »).
//  AUS : l'app d'aujourd'hui au caractère près. Fiche : docs/schalter/ma-mein-zwilling-sichtbar-1214.md.
// ============================================================
export const MA_ZWILLING_SICHTBAR_SCHALTER = "ma:mein_zwilling_sichtbar_1214";
export function maZwillingSichtbarAn() {
  try { return schalterAn(MA_ZWILLING_SICHTBAR_SCHALTER) === true; } catch { return false; }
}
export const MZ_TITEL = "Mein digitaler Zwilling";   // le nom voulu par la propriétaire
export const MZ_UNTER = "Alles, was dich betrifft";
/** « Alles ansehen » sur Heute → la feuille du menu de l'avatar (MaKopfTor écoute cet événement). */
export const MZ_OEFFNEN = "josan:mein-zwilling-oeffnen";
export function meinZwillingOeffnen() {
  try { window.dispatchEvent(new CustomEvent(MZ_OEFFNEN)); } catch { /* hors navigateur : rien */ }
}
