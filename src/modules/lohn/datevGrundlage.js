// ============================================================
//  06.11.2026 · AUDIT L-B3 (coord/audit-lohn, ECR-1) — LE DATEV DE LA LOHN-GRUNDLAGE
//  ÉCRIT TOUTES LES LIGNES DE SON BRUTTO.
//
//  L'écran LOHN-GRUNDLAGE (legacy LohnMonatView, `Josan_DATEV_Lohn-Grundlage_<mois>.csv`)
//  recomposait lui-même ses lignes : 1000, 1001-1004 et les Zuschläge. Il OUBLIAIT 1005
//  (VMA versé), 1006 (Aufstockung 8 h), 1007/1008/1009 (AZK-Geld — 1008 est le réglage par
//  défaut) et 1012/1013 (Ausgleich), que la colonne Brutto du MÊME écran contient. Mesuré par
//  l'audit : Brutto 160,00 €, fichier 80,00 €.
//
//  Le fichier naît désormais du DATEV du module (`datevZeilen`, une seule autorité, témoin
//  `temoin-audit-lohn-datev-gleich-schirm` : somme des lignes = Brutto de l'écran), SANS les
//  lignes de retenue (2000 Abzüge, 2001 Rundung) : cet écran est le BRUT, son nom le dit
//  (n°241). Même en-tête, mêmes colonnes, même Vermerk que la porte d'avant.
// ============================================================
import { datevZeilen, csvText } from "./logic.js";
import { csvDeutsch } from "../../lib/export/brand.js";
import { VERMERK_SPALTEN } from "../abschluss/logic.js";

/** Les Lohnarten qui ne sont PAS du brut : elles restent au DATEV du module (Auszahlung). */
export const GRUNDLAGE_OHNE_LOHNARTEN = Object.freeze([2000, 2001]);

/** Les lignes DATEV du brut d'un mois : celles du module, sans retenue ni arrondi d'Auszahlung. */
export function datevGrundlageZeilen(res, sd) {
  return datevZeilen(res, sd).filter((z) => !GRUNDLAGE_OHNE_LOHNARTEN.includes(Number(z.lohnart)));
}

/** Le texte du fichier `Josan_DATEV_Lohn-Grundlage_<mois>.csv` (Dezimalkomma + CRLF, sans BOM, comme avant).
 *  `vermerk` : la chaîne des colonnes VERMERK_SPALTEN, déjà jointe par « ; » (celle de l'écran). */
export function datevGrundlageCsv(res, sd, { vermerk = "" } = {}) {
  let out = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;" + VERMERK_SPALTEN + "\n";
  for (const z of datevGrundlageZeilen(res, sd)) {
    out += [csvText(z.personalnr), csvText(z.name), csvText(z.steuerklasse || ""), z.monat, z.lohnart, csvText(z.bezeichnung),
      (+z.stunden || 0).toFixed(2), (+z.betrag || 0).toFixed(2), vermerk].join(";") + "\n";
  }
  return csvDeutsch(out);
}
