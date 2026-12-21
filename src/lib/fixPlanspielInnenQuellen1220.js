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

// P-INNEN-OBJEKTQUELLEN · 20.12.2026 — Mitarbeiter et Baustelle, derrière LEUR clé (AUS ; fiche docs/schalter/fix-planspiel-innen-objektquellen-1220.md).
//  OBJEKT_QUELLEN ci-dessus reste exactement à 4 domaines (clé AUS = comportement d'avant, à l'octet). Sources lues dans les lecteurs :
//   · mitarbeiter (lesen/innen/mitarbeiter.js:105) : les objets = les Mitarbeiter des Stammdaten ; sans Stammdaten, les ids vus dans les autres sources
//     (alors la source « mitarbeiter » n'est pas « gelesen » → « nicht gelesen »). Aucune paie : tankanfragen, antraege … ne sont que des faits par MA.
//   · baustelle · Übersicht (baustelle.js:78-79, sans ziel) : une ligne par Baustelle ayant une Schicht dans la KW → la seule source schichten (baustellen ne fait que le nom).
//   · baustelle · ziel (baustelle.js:269) : objekte = { schichten, unterkunft, tagesberichte, ln } → ces quatre sources (en prod tagesberichte et ln ne sont pas lues : « nicht gelesen »).
export const INNEN_OBJEKTQUELLEN_1220_SCHALTER = "fix:planspiel_innen_objektquellen_1220";
export const OBJEKT_QUELLEN_1220B = Object.freeze({
  mitarbeiter: Object.freeze(["mitarbeiter"]),
  baustelle: Object.freeze(["schichten", "unterkunft", "tagesberichte", "ln"]),
});
export const BAUSTELLE_UEBERSICHT_QUELLEN = Object.freeze(["schichten"]);
/** Les 6 domaines quand la clé objektquellen est AN. */
export const OBJEKT_QUELLEN_ALLE = Object.freeze({ ...OBJEKT_QUELLEN, ...OBJEKT_QUELLEN_1220B });

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** « Keine Einträge. » si la clé est AN, aucun objet, et TOUTES les sources des objets du domaine sont « gelesen » ; sinon null. */
export function keineEintraege1220(I, objekte, { schalter = schalterAn } = {}) {
  let an = false; try { an = schalter(INNEN_QUELLEN_1220_SCHALTER) === true; } catch { an = false; }
  if (!an || !istObj(I) || (Array.isArray(objekte) && objekte.length > 0)) return null;
  const st = istObj(I.stand) && istObj(I.stand.quellen) ? I.stand.quellen : null;
  if (!st) return null;
  let qs = OBJEKT_QUELLEN[I.domaene];
  if (!qs) {
    let neu = false; try { neu = schalter(INNEN_OBJEKTQUELLEN_1220_SCHALTER) === true; } catch { neu = false; }
    if (!neu || !Object.prototype.hasOwnProperty.call(OBJEKT_QUELLEN_1220B, I.domaene)) return null;
    qs = neuQuellen(I);
    if (!qs) return null;
  }
  return qs.every((n) => st[n] === "gelesen") ? KEINE_EINTRAEGE : null;
}

/** Clé objektquellen AN : les sources du domaine pour CET intérieur, ou null si un objet est présent (la vue peut passer [] sans le dire). */
function neuQuellen(I) {
  const O = I.objekte;
  if (I.domaene === "mitarbeiter") return Array.isArray(O) && O.length === 0 ? OBJEKT_QUELLEN_1220B.mitarbeiter : null;
  if (I.domaene !== "baustelle") return null;
  if (I.uebersicht === true) {
    const kw = istObj(I.stand) ? I.stand.kw : null;
    return Array.isArray(O) && O.length === 0 && typeof kw === "string" && /\d/.test(kw) ? BAUSTELLE_UEBERSICHT_QUELLEN : null;
  }
  if (!istObj(O)) return null;
  const leerListe = (k) => Array.isArray(O[k]) && O[k].length === 0;   // « nicht gelesen » (chaîne) ou une ligne → pas de « Keine Einträge »
  return ["schichten", "unterkunft", "tagesberichte", "ln"].every(leerListe) ? OBJEKT_QUELLEN_1220B.baustelle : null;
}
