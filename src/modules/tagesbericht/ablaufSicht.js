// ============================================================
//  M3-AS (07.12) — « ABLAUF-SICHT » : LA CLÉ CLIENT tagesbericht:ablauf_sicht_1207 ET SES FONCTIONS PURES.
//  Clé `read_from` lue par le CLIENT seul (absente = AUS ; seule « an » allume ; carte illisible = AUS).
//  Les ruptures communes des audits de circuits, côté écran (fiche docs/schalter/tagesbericht-ablauf-sicht-1207.md) :
//   ① comptes à plusieurs profils : l'écran transmet TOUS les profils du compte (drole + droles de la session), comme
//      le serveur (netz_profil_mitglieder compte aussi droles) — un membre au profil SECONDAIRE voit sa tâche et la relaie ;
//   ② « Meine Ablauf-Schritte » aussi dans « Meine Aufgaben » (la vue de tous les profils) quand le profil courant n'est
//      pas le principal (le principal a « Mein Tagesbericht ») ;
//   ③ l'Anlass de la chaîne (kette.kontext.anlass, le texte de la GF) dans la tâche et dans « Meine Ablauf-Schritte » ;
//   ④ « Wo? » : le NOM d'un écran métier, en TEXTE (P5 : jamais un lien) ; fonction inconnue ou paie → rien.
//  Clé AUS : aucune de ces fonctions ne change une forme (les appelants gardent la forme d'hier).
//  Aucune donnée de paie, aucun nom de personne ajouté (l'Anlass est déjà au dossier).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { ohneTechnik } from "./netzCockpit.js";   // M3 08.12 (relecture) : le même nettoyage que le Cockpit

export const SICHT_SCHALTER = "tagesbericht:ablauf_sicht_1207";

/** La clé. Carte illisible : faux (AUS). */
export function ablaufSichtAn() {
  try { return schalterAn(SICHT_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v).trim());

/**
 * L'acteur de l'écran, tiré de la session (`verlaufAkteur()` : drole courant + droles du compte).
 * AUS : { kontoId, name, drole } (la forme d'hier). AN : + `rollen` = le profil courant d'abord, puis les autres profils du compte.
 */
export function sitzungsIch(kontoId, akteur) {
  const a = akteur && typeof akteur === "object" ? akteur : null;
  const ich = { kontoId: txt(kontoId), name: (a && a.name) || "", drole: (a && a.drole) || "" };
  if (!ablaufSichtAn()) return ich;
  const alle = [ich.drole, ...(a && Array.isArray(a.droles) ? a.droles : [])].map(txt).filter(Boolean);
  return { ...ich, rollen: [...new Set(alle)] };
}

/** La rolle qui rend compte d'une tâche : le profil du compte qui la porte (besitzerRolle), sinon le profil courant. */
export function meldeRolle(aufgabe, ich, rollen) {
  const b = txt(aufgabe && aufgabe.besitzerRolle);
  return b && Array.isArray(rollen) && rollen.includes(b) ? b : txt(ich && ich.drole);
}

const UUID = /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/gi;
const JETON = /\bpt_[0-9a-f]{12}\b/gi;
export const ANLASS_MAX = 120;

/** L'Anlass d'une chaîne, en texte court et sans jeton technique ; rien → "". */
export function anlassText(kette) {
  const roh = txt(kette && kette.kontext && kette.kontext.anlass);
  const s = ohneTechnik(roh.replace(UUID, "").replace(JETON, ""));
  return s.length > ANLASS_MAX ? `${s.slice(0, ANLASS_MAX - 1).trimEnd()}…` : s;
}

/**
 * « Wo? » : la fonction d'une étape (ou, à défaut, le profil qui la porte) → le nom de l'écran métier (groupe › entrée du
 * menu). Liste FERMÉE ; une fonction absente → rien. La paie (personal_lohn, lohn) n'y est PAS : aucune piste vers la paie.
 */
export const WO_FUNKTION = Object.freeze({
  einsatzleitung: "Planung › Wochenplan",
  verwaltung: "Personal & Kosten › Dokumente & Befähigungen",
  qm: "Qualität › Abweichungen & Maßnahmen",
  ln_ausgang: "Planung › Leistungsnachweise",
  tank_ln: "Kraftstoff",
  fuhrpark_uebergabe: "Fuhrpark › Übergabe-Protokolle",
  lager_fuhrpark: "Fuhrpark › Fahrzeugliste",
  material_logistik: "Material",
  rechnung_unterkunft: "Unterkunft & Fahrten › Unterkunft",
});
export const WO_PROFIL = Object.freeze({
  einsatzleiter: "Planung › Wochenplan",
  lnb: "Planung › Leistungsnachweise",
  kraftstoff: "Kraftstoff",
  unterkunft: "Unterkunft & Fahrten › Unterkunft",
  fahrgemeinschaft: "Unterkunft & Fahrten › Fahrgemeinschaft",
  fuhrpark: "Fuhrpark",
  material: "Material",
  verwaltung: "Personal & Kosten",
  qm: "Qualität",
});
const eigen = (o, k) => (k && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : "");

/** { funktion_id, profil } → le nom de l'écran, ou "". */
export function woText(s) {
  if (!s || typeof s !== "object") return "";
  return eigen(WO_FUNKTION, txt(s.funktion_id)) || eigen(WO_PROFIL, txt(s.profil));
}

/** Le complément de la tâche d'une étape (clé AN) : « · Anlass: … · Wo? … » ; AUS ou rien à dire : "". */
export function beschreibungZusatz(kette, schritt) {
  if (!ablaufSichtAn()) return "";
  const a = anlassText(kette);
  const w = woText(schritt);
  return `${a ? ` · Anlass: ${a}` : ""}${w ? ` · Wo? ${w}` : ""}`;
}

/** ② « Meine Ablauf-Schritte » dans « Meine Aufgaben » : clé AN, Ablauf allumé, et profil courant NON principal. */
export function todoAblaufZeigen({ haupt = false, ablaufAn = false } = {}) {
  return ablaufSichtAn() && ablaufAn === true && haupt !== true;
}
