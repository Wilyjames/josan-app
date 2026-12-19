// V2-RACCORD LOT 4e · bancs : un profil courant et la table des droits (le STANDARD du code, rechteKatalog.js, pour les
// droits du Verlauf que sicht.js lit), posés par les mêmes portes que l'app (akteurKarte, rechteSpeicher).
// I163k (compte 2, 19.12.2026, RÈGLE C1 07:44Z) — SANS PAIE À LA SOURCE : ce module n'importe plus lib/rechteKatalog.js
// (→ roles.js → lohnKontoProfile.js, lu par Vite = lecture de paie) ni sicht.js. La table standard est RELEVÉE ici, à l'identique
// et dans le même ordre que l'ancien standardZeilen() (pour chaque droit de VERLAUF_RECHT, standardRollen(droit) passé par
// DROLE_ZU_ROLLE) : 140 lignes { rolle, permission }, relevées le 19.12.2026 sur la tête f6a860c6f8 sous paie-garde.wache.mjs
// (lohnKontoProfile, lohnEntscheide1111, lohn/lohnGruppeQuelle en vi.mock par nom) : « [wache] 279 lectures, 0 paie ». Aucune ligne
// ne touche la paie. Concordance : rechte-tabelle-1219.test.js (même dossier) rougit dès que le standard du code change.
// Seules portes importées : lib/akteurKarte.js (aucun import) et lib/rechteSpeicher.js (→ rechteModulKarte.js).
import { akteurLeserSetzen } from "../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../lib/rechteSpeicher.js";

/** [droit, [rôles…]] dans l'ordre de l'ancien calcul (droits de VERLAUF_RECHT, puis standardRollen). */
export const STANDARD_TABELLE = Object.freeze([
  ["ansicht.plan", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "materialwirtschaft", "ln_manager", "projektmanager", "qualitaetsmanagement"]],
  ["ansicht.antr", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.abwesenheiten", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.dokumente", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.schulungen", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.urlaubverw", ["administrator", "geschaeftsfuehrung", "verwaltung", "lohn", "qualitaetsmanagement"]],
  ["ansicht.psakleidung", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.kosten", ["administrator", "geschaeftsfuehrung", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.fzliste", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "fahrgemeinschaft", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzzuord", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "fahrgemeinschaft", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzprotokoll", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzpostfach", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzfuehrerschein", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzadac", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzwartung", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzereignis", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzfahrten", ["administrator", "geschaeftsfuehrung", "einsatzleiter", "kraftstoff", "fuhrpark", "qualitaetsmanagement"]],
  ["ansicht.fzversicherung", ["administrator", "geschaeftsfuehrung", "kraftstoff", "fuhrpark", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.fzkosten", ["administrator", "geschaeftsfuehrung", "kraftstoff", "fuhrpark", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.unterkunft", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "verwaltung", "qualitaetsmanagement"]],
  ["ansicht.material", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "materialwirtschaft", "qualitaetsmanagement"]],
  ["ansicht.matverfolgung", ["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter", "materialwirtschaft", "qualitaetsmanagement"]],
].map((z) => Object.freeze([z[0], Object.freeze(z[1])])));

/** Les lignes { rolle, permission } du standard pour les droits que lit sicht.js. */
export function standardZeilen() {
  const z = [];
  for (const [permission, rollen] of STANDARD_TABELLE) for (const rolle of rollen) z.push({ rolle, permission });
  return z;
}
/** La session devient ce profil (drole), avec la table standard. */
export function alsProfil(drole, zeilen = standardZeilen()) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  setRechteZeilen(zeilen);
}
/** Ni profil ni table. */
export function rechteLeeren() { akteurLeserSetzen(null); setRechteZeilen(null); }
