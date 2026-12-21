// ============================================================
//  COMPTE 2 (I160H, 19.12.2026) · RÈGLE C1 07:44Z — la table des droits des bancs echt-r33, en COPIE LOCALE (recopiée par I166e pour aufenthalt-pfad-1219, à l octet sauf les chemins).
//  anschluss/__tests__/_rechte.js charge la paie (rechteKatalog.js → roles.js → lohnKontoProfile.js) : il n'est plus importé.
//  Ici, seulement les portes de l'app sans paie : lib/akteurKarte.js (aucun import) et lib/rechteSpeicher.js (→ rechteModulKarte.js).
//  ZEILEN = standardZeilen() de _rechte.js (les droits que lit sicht.js, VERLAUF_RECHT, au standard du code rechteKatalog.js),
//  RELEVÉ une fois le 19.12.2026 sur reprise/pose-1218-n-essai @ acc4708ade, sous scripts/paie-garde.wache.mjs
//  (origin/reprise/c-paie-scripts-1219 @ 6389f71fe3) avec lib/lohnKontoProfile.js en factory vi.mock : « [wache] 279 lectures, 0 paie ».
//  140 lignes { rolle, permission } — aucune ne touche la paie.
// ============================================================
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../../../../lib/rechteSpeicher.js";

const JE_ROLLE = {
  "administrator": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.dokumente", "ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzkosten", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzversicherung", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.kosten", "ansicht.material", "ansicht.matverfolgung", "ansicht.plan", "ansicht.psakleidung", "ansicht.schulungen", "ansicht.unterkunft", "ansicht.urlaubverw"],
  "einsatzleiter": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.material", "ansicht.matverfolgung", "ansicht.plan", "ansicht.unterkunft"],
  "fahrgemeinschaft": ["ansicht.abwesenheiten", "ansicht.fzliste", "ansicht.fzzuord", "ansicht.plan", "ansicht.unterkunft"],
  "fuhrpark": ["ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzkosten", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzversicherung", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.plan"],
  "geschaeftsfuehrung": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.dokumente", "ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzkosten", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzversicherung", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.kosten", "ansicht.material", "ansicht.matverfolgung", "ansicht.plan", "ansicht.psakleidung", "ansicht.schulungen", "ansicht.unterkunft", "ansicht.urlaubverw"],
  "kraftstoff": ["ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzkosten", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzversicherung", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.plan"],
  "ln_manager": ["ansicht.plan"],
  "lohn": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.plan", "ansicht.urlaubverw"],
  "materialwirtschaft": ["ansicht.material", "ansicht.matverfolgung", "ansicht.plan"],
  "projektmanager": ["ansicht.plan"],
  "qualitaetsmanagement": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.dokumente", "ansicht.fzadac", "ansicht.fzereignis", "ansicht.fzfahrten", "ansicht.fzfuehrerschein", "ansicht.fzkosten", "ansicht.fzliste", "ansicht.fzpostfach", "ansicht.fzprotokoll", "ansicht.fzversicherung", "ansicht.fzwartung", "ansicht.fzzuord", "ansicht.kosten", "ansicht.material", "ansicht.matverfolgung", "ansicht.plan", "ansicht.psakleidung", "ansicht.schulungen", "ansicht.unterkunft", "ansicht.urlaubverw"],
  "statistiker": ["ansicht.plan"],
  "teamleiter": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.material", "ansicht.matverfolgung", "ansicht.plan", "ansicht.unterkunft"],
  "unterkunft": ["ansicht.abwesenheiten", "ansicht.plan", "ansicht.unterkunft"],
  "verwaltung": ["ansicht.abwesenheiten", "ansicht.antr", "ansicht.dokumente", "ansicht.fzkosten", "ansicht.fzversicherung", "ansicht.kosten", "ansicht.plan", "ansicht.psakleidung", "ansicht.schulungen", "ansicht.unterkunft", "ansicht.urlaubverw"],
};
export const ZEILEN = Object.freeze(Object.entries(JE_ROLLE).flatMap(([rolle, l]) => l.map((permission) => Object.freeze({ rolle, permission }))));

/** La session devient ce profil (drole), avec la table standard relevée. */
export function alsProfil(drole, zeilen = ZEILEN) {
  akteurLeserSetzen(drole ? () => ({ name: "", rolle: drole, drole }) : null);
  setRechteZeilen(zeilen.map((x) => ({ ...x })));
}
/** Ni profil ni table. */
export function rechteLeeren() { akteurLeserSetzen(null); setRechteZeilen(null); }
