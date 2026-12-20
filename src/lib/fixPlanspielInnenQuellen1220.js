// ============================================================
//  P-INNEN-QUELLEN · 20.12.2026 — « Keine Einträge » au lieu de « nicht gelesen » quand la source des objets d'un intérieur a été
//  LUE et ne contient aucune ligne réelle (règle n°88 de COORD2). Clé fix:planspiel_innen_quellen_1220 (AUS ; fiche
//  docs/schalter/fix-planspiel-innen-quellen-1220.md). « nicht gelesen » reste quand la lecture n'a pas eu lieu ou a échoué.
//  Avant : la vue (InnenAnsicht, fix:planspiel_null_1218) écrivait « Objekte: nicht gelesen. » dès qu'UNE source quelconque manquait
//  (Stammdaten, Signale …), même si la seule source d'où viennent les objets avait été lue, vide.
//  OBJEKT_QUELLEN : par domaine, les sources d'où viennent TOUS ses objets (lu dans les lecteurs lesen/innen/*). Un domaine absent
//  de la table : rien ne change.
//  AUS (ou clé illisible) : null → la vue écrit ce qu'elle écrivait, à l'octet.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const INNEN_QUELLEN_1220_SCHALTER = "fix:planspiel_innen_quellen_1220";
export const KEINE_EINTRAEGE = "Keine Einträge.";

/** domaine → sources d'où viennent tous ses objets. */
export const OBJEKT_QUELLEN = Object.freeze({
  kraftstoff: Object.freeze(["leitstand"]),          // anfragen, rückzahlungen, belege, papierkorb ; les Fahrzeuge suivent une Anfrage
  fuhrpark: Object.freeze(["uebersicht"]),
  unterkunft: Object.freeze(["unterkuenfte"]),
  fahrgemeinschaft: Object.freeze(["fahrgemeinschaften", "vorschlaege", "probleme"]),
});

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** « Keine Einträge. » si la clé est AN, aucun objet, et TOUTES les sources des objets du domaine sont « gelesen » ; sinon null. */
export function keineEintraege1220(I, objekte, { schalter = schalterAn } = {}) {
  let an = false; try { an = schalter(INNEN_QUELLEN_1220_SCHALTER) === true; } catch { an = false; }
  if (!an || !istObj(I) || (Array.isArray(objekte) && objekte.length > 0)) return null;
  const qs = OBJEKT_QUELLEN[I.domaene];
  const st = istObj(I.stand) && istObj(I.stand.quellen) ? I.stand.quellen : null;
  if (!qs || !st) return null;
  return qs.every((n) => st[n] === "gelesen") ? KEINE_EINTRAEGE : null;
}
