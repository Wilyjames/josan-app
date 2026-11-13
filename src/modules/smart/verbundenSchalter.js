// ============================================================
//  PLAN SMART 12.11 · CH5 — « VERBUNDEN » SUR LES HUIT OBJETS.
//
//  INTERRUPTEUR AUS par défaut : `read_from["smart.verbunden_alle"] = "ein"`.
//  À AUS, rien ne change : la personne, la Schicht et la Baustelle gardent
//  leur volet (déjà en prod), et les cinq objets neufs (LN, Fahrzeug, Monat,
//  Dossier, Dokument) n'affichent AUCUN bouton. Absent, ou toute autre valeur
//  que "ein" : AUS. Fiche : docs/schalter/smart-verbunden-alle.md.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

export const SMART_VERBUNDEN_ALLE = "smart.verbunden_alle";

/** Les cinq objets que CH5 ajoute (les trois autres sont déjà montés). */
export const VERBUNDEN_NEUE_OBJEKTE = Object.freeze(["ln", "fahrzeug", "monat", "dossier", "dokument"]);

export function verbundenAlleAn(karte) {
  try {
    const k = karte === undefined ? readFromKarte() : karte;
    return !!k && typeof k === "object" && k[SMART_VERBUNDEN_ALLE] === "ein";
  } catch { return false; }
}
