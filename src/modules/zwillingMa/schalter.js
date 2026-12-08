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
