// ============================================================
//  JOSAN · L'AIGUILLAGE DU CATALOGUE (Z1, 14.12.2026) — clé `josan:katalog_ziel_1214`.
//
//  Constat de la propriétaire (14.12, ~07:20 Berlin) : « pourquoi sur les questions, on dit que ce n'est pas encore
//  lesbar … qu'est-ce que tu as donc fait ? ». Mesuré avec la carte de prod, profil chefin :
//   · l'écran « Was kann ich dich fragen? » disait « 8 davon schon lesbar » : il ne connaissait que les 9 familles
//     d'origine (lib/smart/katalog.js, `stand`), jamais les ~70 domaines de Josan voll (13.12, lib/assistent/wissen) ;
//   · 32 questions du catalogue n'étaient pas comprises du tout, et plusieurs l'étaient mal (« Welche Häuser sind frei? »
//     allait aux absences, « Welche Scans … zugeordnet? » au Fuhrpark) : la reconnaissance se fait par mots.
//
//  LA RÈGLE, clé AN : une phrase du catalogue (mot pour mot, casse et ponctuation ignorées) va au lecteur choisi ici,
//  ligne par ligne. Ce que la phrase demande : `domain` = un domaine de lib/assistent/wissen (le droit reste celui du
//  domaine, darfDomain) ; `familie` = une famille d'origine (inchangée : son chemin d'hier répond). Une question
//  « lesbar » est une question qui a un lecteur ICI ou une famille. Rien n'est inventé : une question sans lecteur
//  reste « noch nicht lesbar » et figure dans OHNE_LESER, avec sa raison.
//  Les ORDRES (Aufträge) ne sont pas traités ici : un ordre se prépare (auftragKatalog), il ne se lit pas.
//  Paie : du Lohn, seuls le type d'anomalie et le rôle responsable (contrat des domaines kf_lohn_pruefung,
//  kf_monatsabschluss, zeitbefund) ; aucune question sur une somme, un taux ou des Zuschläge d'une personne.
//  Clé AUS : le catalogue et Josan d'hier, bit pour bit.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const KATALOG_ZIEL_SCHALTER = "josan:katalog_ziel_1214";
export const katalogZielAn = () => { try { return schalterAn(KATALOG_ZIEL_SCHALTER) === true; } catch { return false; } };

/** id du catalogue → domaine de Josan voll. Les familles d'origine (familie dans katalog.js) ne sont pas répétées. */
export const KATALOG_ZIEL = Object.freeze({
  "fg-f1": "fahrgemeinschaft", "qm-f6": "zwilling_erfahrung",
  // Planung
  "plan-f4": "bestaetigung", "plan-f5": "schichten_problem", "plan-f6": "schichten_unbesetzt", "plan-f7": "schichten_problem",
  "plan-f8": "abwesenheit", "plan-f9": "wochenplan", "plan-f10": "wochenplan",
  // Personen & Verwaltung
  "pers-f1": "dokumente_ablauf", "pers-f2": "pflicht_vor_einsatz", "pers-f3": "pflicht_vor_einsatz", "pers-f4": "qualifikationen",
  "pers-f5": "abwesenheit", "pers-f6": "antraege_sonstige", "pers-f8": "qualifikationen",
  // Leistungsnachweise
  "ln-f1": "kf_ln", "ln-f2": "kf_ln", "ln-f3": "kf_ln_postfach", "ln-f4": "kf_ln", "ln-f5": "kf_ln_pruefscore", "ln-f6": "kf_ln",
  // Lohn : type d'anomalie et responsable seulement
  "lohn-f1": "kf_lohn_pruefung", "lohn-f2": "kf_monatsabschluss", "lohn-f3": "kf_lohn_pruefung", "lohn-f4": "zeitbefund",
  "lohn-f6": "zeitbefund", "lohn-f7": "kf_lohn_pruefung",
  // Material
  "mat-f1": "material_ausgabe", "mat-f2": "material_ausgabe", "mat-f3": "material_bestand", "mat-f4": "material_ausgabe",
  "mat-f5": "material_ausgabe",
  // Fuhrpark
  "fz-f1": "fuhrpark_fahrzeuge", "fz-f2": "fuhrpark_zuordnung", "fz-f3": "fuhrpark_tuev", "fz-f4": "fuhrpark_fuehrerschein",
  "fz-f5": "fuhrpark_fahrzeuge", "fz-f6": "fuhrpark_zuordnung", "fz-f7": "fuhrpark_anfragen",
  // Kraftstoff
  "fuel-f1": "kraftstoff_anfragen", "fuel-f2": "kraftstoff_belege", "fuel-f3": "kraftstoff_belege", "fuel-f4": "kraftstoff_anfragen",
  "fuel-f5": "kraftstoff_plausibel",
  // Unterkunft
  "unt-f1": "unterkunft_betten", "unt-f2": "unterkunft_betten", "unt-f3": "unterkunft_betten", "unt-f4": "unterkunft_fehlt",
  "unt-f5": "entscheidungsliste", "unt-f6": "unterkunft_betten",
  // Fahrgemeinschaft
  "fg-f2": "fahrgemeinschaft", "fg-f3": "fahrgemeinschaft", "fg-f4": "fahrgemeinschaft",
  // Wirtschaft & Statistik
  "wi-f1": "kf_kennzahlen", "wi-f2": "kf_kennzahlen", "wi-f4": "kf_kennzahlen", "wi-f5": "kf_kennzahlen", "wi-f6": "kf_kennzahlen",
  "wi-f7": "zwilling_bilanz",
  // Projekte & Aufträge
  "pro-f1": "kf_projekte", "pro-f2": "kf_anforderungen", "pro-f3": "zwilling_stundenkette", "pro-f4": "kf_nachtraege",
  "pro-f5": "zwilling_ketten",
  // Qualität & Audit
  "qm-f4": "kf_qm", "qm-f5": "kf_audit_probe",
  // Koordination & Aufgaben
  "koo-f1": "aufgaben", "koo-f2": "aufgaben", "koo-f3": "aufgaben", "koo-f4": "entscheidungsliste", "koo-f5": "aufgaben",
  "koo-f6": "mein_regelkreis",
  // Kommunikation
  "kom-f1": "nachrichten", "kom-f2": "nachrichten", "kom-f3": "benachrichtigungen",
  // Dokumente & Datencenter
  "dok-f1": "dokumente_ablauf", "dok-f2": "dokumente_ablauf", "dok-f3": "kf_verlauf", "dok-f4": "dokument_auffaelligkeiten",
  "dok-f5": "abteilungsberichte",
  // System
  "sys-f1": "zwilling_diagnose", "sys-f2": "kf_verlauf", "sys-f5": "zwilling_diagnose",
  // Mitarbeiter (pour lui-même)
  "ma-f1": "meine_schicht", "ma-f2": "fahrgemeinschaft", "ma-f3": "meine_schicht", "ma-f4": "meine_antraege", "ma-f5": "zeitbefund",
  "ma-f6": "abwesenheit", "ma-f7": "unterkunft_betten", "ma-f8": "fahrgemeinschaft",
});

/** Les questions qui restent sans lecteur, et pourquoi (dit, jamais deviné). */
export const OHNE_LESER = Object.freeze({
  "pers-f7": "Die Kosten der Schutzausrüstung liegen in keinem lesbaren Bereich.",
  "lohn-f5": "Zuschläge einer Person sind Lohndaten: Josan nennt nur Art und Zuständigkeit.",
  "lohn-f8": "Überstunden eines Teams sind Lohndaten: Josan nennt nur Art und Zuständigkeit.",
  "lohn-f9": "Abrechnungsunterschiede sind Lohndaten: Josan nennt nur Art und Zuständigkeit.",
  "sys-f3": "Die Rechte einer Rolle stehen in der Rechteverwaltung, nicht in einem lesbaren Bereich.",
  "ma-f9": "Fachbegriffe aus Unterweisungen sind noch nicht als Wissen hinterlegt.",
  "mat-f6": "Der Materialverbrauch früherer Aufträge ist noch nicht je Auftrag vergleichbar hinterlegt.",
  "wi-f3": "Ein Vergleich zweier Monate je Kostenart ist noch nicht als Bereich hinterlegt.",
  "sys-f4": "Anmeldungen werden nicht als lesbarer Bereich geführt.",
});

const norm = (s) => String(s || "").toLocaleLowerCase("de").normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[^a-z0-9äöüß ]+/g, " ").replace(/\s+/g, " ").trim();

/** Le domaine de Josan pour une entrée du catalogue (id), ou null. */
export const zielFuerId = (id) => KATALOG_ZIEL[id] || null;

/** Une entrée est-elle lisible (famille d'origine, ou lecteur d'aiguillage) ? Les ordres gardent leur règle d'hier. */
export function katalogLesbar(e) {
  if (!e) return false;
  if (e.stand === "lesbar") return true;
  return katalogZielAn() && e.art === "frage" && !!KATALOG_ZIEL[e.id];
}

let INDEX = null;
/** La phrase tapée (ou cliquée) est-elle une question du catalogue ? → { id, domain } ou null. */
export function zielFuerText(text, katalog) {
  if (!katalogZielAn() || !Array.isArray(katalog)) return null;
  if (!INDEX || INDEX.quelle !== katalog) {
    const m = new Map();
    for (const e of katalog) if (e && e.art === "frage" && KATALOG_ZIEL[e.id]) m.set(norm(e.satz), { id: e.id, domain: KATALOG_ZIEL[e.id] });
    INDEX = { quelle: katalog, m };
  }
  return INDEX.m.get(norm(text)) || null;
}
