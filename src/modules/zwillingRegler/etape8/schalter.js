// ============================================================
//  Z1 · ÉTAPE 8 (préparée le 13.12.2026) — RETRAIT DE L'ANCIEN (clé zwilling:alt_rueckbau_1213).
//
//  Concept : « Aujourd'hui quatre mécanismes décident séparément qui reçoit quoi : le Kompass, la bande « Josan denkt
//  mit », « Meine Schritte » et le moteur des Abläufe. Ils sont remplacés par une seule table, le catalogue, lue par tous. »
//  Mission : seulement quand les étapes 1 à 7 tournent en prod, clés allumées, depuis au moins une semaine de travail
//  réelle sans erreur client nouvelle, et annoncé à la propriétaire avant.
//
//  AN (et zwilling:katalog_verteilung_1213 AN, catalogue lu) : la file (Kompass, bande, pastilles, Lage) ne suit PLUS le
//  chemin d'hier (« l'écran atteignable ») pour une règle que le catalogue décrit : seul le catalogue (et la Vertretung du
//  jour) décide. Restent sur le chemin d'hier : les faits de paie et d'absence (ZWILLING_GESCHUETZT), et une règle sans
//  ligne de catalogue lue. Rien n'est effacé, aucune donnée, aucune table.
//  AUS, ou catalogue non lu : strictement comme avant (étape 1 : le catalogue ajoute, ne retire rien).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const RUECKBAU_SCHALTER = "zwilling:alt_rueckbau_1213";

export function rueckbauAn() {
  try { return schalterAn(RUECKBAU_SCHALTER) === true; } catch { return false; }
}
