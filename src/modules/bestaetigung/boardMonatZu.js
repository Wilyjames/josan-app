// ============================================================
//  AUDIT-1111 · AV-12 (M2) — LE BOARD ✓ NE CHANGE PLUS UN MOIS CLOS.
//
//  `ablehnungKorrigieren` (befehle.js) refuse « Monat abgeschlossen » ; le
//  chemin du board, `rueckmeldungValidieren` → `rueckRepository.validieren`,
//  ne contrôlait rien : la confirmation d'une Schicht d'un mois CLOS changeait
//  (la paie de ce mois est déjà partie).
//
//  Le refus est NEUF, donc derrière un interrupteur client AUS par défaut :
//  `app_config.read_from["verwaltung:av12_board_monat_zu"] = "ein"`.
//  AUS (absent ou toute autre valeur) : rien ne change, aucune lecture en plus.
//  EIN : le retour est refusé si UNE des Schichten qu'il couvre tombe dans un
//  mois clos (même règle et même texte que `ablehnungKorrigieren`).
//  Fiche : docs/schalter/verwaltung-av12-board-monat-zu.md.
//  Fichier NEUF : befehle.js et repository.js sont cités par numéro de ligne.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { sGet } from "../../lib/storage.js";
import { dayDate, monthKey } from "../../lib/dates.js";
import { gedeckteEinsaetze } from "./rueck.js";
import { RUECK_KEY } from "./repository.js";

export const AV12_SCHALTER = "verwaltung:av12_board_monat_zu";
export const MONAT_ZU_TEXT = "Monat abgeschlossen: keine Änderung mehr möglich.";

/** L'interrupteur. Une carte illisible = AUS (jamais un refus par accident). */
export function av12BoardMonatZuAn() {
  try { return readFromKarte()[AV12_SCHALTER] === "ein"; } catch { return false; }
}

/** Le motif du refus (texte allemand, à traduire par l'appelant) ou `null`. */
export async function boardMonatZuFehler(week, id) {
  if (!av12BoardMonatZuAn() || !week || !id) return null;
  const alle = await sGet(RUECK_KEY, []);
  const rueck = (Array.isArray(alle) ? alle : []).find((r) => r && r.id === id && r.st === "offen");
  if (!rueck) return null;   // la porte dit elle-même « rien à valider »
  const monate = new Set(gedeckteEinsaetze(week, rueck)
    .map((e) => monthKey(dayDate(week.monday, e.tag))).filter(Boolean));
  if (!monate.size) return null;
  const { abschlussRepository } = await import("../abschluss/repository.js");
  for (const m of monate) if (await abschlussRepository.istGeschlossen(m)) return MONAT_ZU_TEXT;
  return null;
}
