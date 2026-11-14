// ============================================================
//  TUTORIAL · LES GRANDS DOMAINES DU BUREAU, ET LEURS VUES. (T33, 12.11.2026 ;
//  concept travail/concepts/T33.md : « un chapitre par grand domaine de chaque
//  profil bureau ».)
//
//  LE CONSTAT QUI OUVRE CE LOT. Sur la 33a, chaque profil du bureau a TROIS
//  chapitres propres, plus le Kompass et le Josan-Assistent
//  (src/lib/tutorial/kapitel/master.js:18 pour l'Administrator). Ses vues, elles,
//  se comptent par dizaines : 68 pour l'Administrator, 67 pour la
//  Geschäftsführung, 36 pour l'Einsatzleitung. Le Mitarbeiter, lui, a neuf
//  chapitres pour cinq onglets. Le bureau apprenait donc son métier par trois
//  écrans sur soixante.
//
//  CE FICHIER N'INVENTE AUCUNE VUE. Il range les vues que la matrice des droits
//  donne déjà (`DISPO_ALLOW` de lib/roles.js) en GRANDS DOMAINES — un domaine
//  est une tâche du métier, pas un écran — et il dit, pour chacun, sous quelle
//  vue son chapitre se pose et par quelles ancres il se montre. Le banc tient
//  les deux bouts : aucune vue hors domaine, aucun domaine sans chapitre.
//
//  UN DOMAINE SANS CHAPITRE SE NOMME, AVEC SA RAISON, et sa raison se PROUVE :
//   · `ohne: "anker"` — l'écran ne porte encore aucune ancre `data-anker` : un
//     chapitre n'y montrerait aucune zone. Le banc vérifie qu'il n'en existe
//     vraiment aucune, pour que l'exemption tombe le jour où l'écran en reçoit.
//   · `ohne: "fremd"` — le domaine appartient à une autre ligne de travail ;
//     on n'écrit pas par-dessus. Le banc vérifie seulement qu'il est nommé.
//
//  CE FICHIER NE TOUCHE RIEN DE `src/lib`. Les chapitres de la maison (lib/
//  tutorial/kapitel) restent à leur propriétaire ; ce module AJOUTE les siens
//  par-dessus, et le registre (./index.js) refuse tout doublon.
// ============================================================
import { DISPO_ALLOW, DROLE_ORDER } from "../../../lib/roles.js";

/** Les quinze profils du bureau, dans l'ordre de la matrice. Le Mitarbeiter
 *  n'est pas du bureau : ses neuf chapitres couvrent déjà ses cinq onglets. */
export const BUERO_PROFILE = Object.freeze(["master", ...DROLE_ORDER]);

/**
 *  LES GRANDS DOMAINES. `sichten` : les vues de la matrice que le domaine
 *  couvre. `sicht` : celle sous laquelle son chapitre se pose (toujours une des
 *  `sichten`). `anker` : les préfixes d'ancres de ses écrans — c'est ce que le
 *  banc interroge pour prouver une exemption « anker ».
 */
export const DOMAENEN = Object.freeze([
  // ---------- les domaines que CHAQUE profil du bureau traverse ----------
  { id: "lage", titel: "Lage", sicht: "lage", sichten: ["lage"], anker: ["start.", "lage."] },
  { id: "plan", titel: "Wochenplan", sicht: "plan", sichten: ["plan"], anker: ["wochenplan.", "planung."] },
  { id: "zahlen", titel: "Monat, Quartal, Wochenbilanz", sicht: "bilanz", sichten: ["monat", "quartal", "bilanz"], anker: ["bilanz."] },
  { id: "postfach", titel: "Baustellen-Postfach", sicht: "postfach", sichten: ["postfach"], anker: ["postfach.", "bau-postfach."] },
  { id: "datencenter", titel: "Datencenter", sicht: "datencenter", sichten: ["datencenter"], anker: ["datencenter."] },
  { id: "dokumentation", titel: "Dokumentation", sicht: "dokumentation", sichten: ["dokumentation"], anker: ["dokumentation."] },
  { id: "abweichungen", titel: "Abweichungen", sicht: "abweichungen", sichten: ["abweichungen"], anker: ["nk."] },
  { id: "assistent", titel: "Josan-Assistent", sicht: "assistent", sichten: ["assistent"], anker: ["assistent."], ohne: "fremd",
    grund: "Smart und der Josan-Assistent gehören einer anderen Arbeitslinie; ihr Kapitel steht schon in lib/tutorial/kapitel/gemeinsam.js." },
  { id: "team", titel: "Team", sicht: "showroom", sichten: ["showroom", "msgs"], anker: ["team."] },
  { id: "aufgaben", titel: "Aufgaben", sicht: "todos", sichten: ["todos", "todosall"], anker: ["aufgabe-panel", "todo."] },
  { id: "konto", titel: "Mein Konto", sicht: "konto", sichten: ["konto"], anker: ["konto."] },

  // ---------- les domaines de métier ----------
  { id: "stammdaten", titel: "Stammdaten", sicht: "stamm", sichten: ["stamm"], anker: ["stammdaten."] },
  { id: "diagnose", titel: "System-Health", sicht: "diagnose", sichten: ["diagnose"], anker: ["dg.", "diagnose."] },
  { id: "verlauf", titel: "Verlauf", sicht: "verlauf", sichten: ["verlauf"], anker: ["verlauf."] },
  { id: "speicher", titel: "Speicher und Sicherung", sicht: "speicher", sichten: ["speicher"], anker: ["master-backup-"] },
  { id: "fuehrung", titel: "Cockpit und Führung", sicht: "gfcockpit", sichten: ["cockpit", "gfcockpit", "koord", "ziele", "ueberwachung", "berichte"], anker: ["gf.", "koord-"] },
  { id: "wirtschaft", titel: "Wirtschaft", sicht: "finanzen", sichten: ["finanzen", "rentab", "statzuord", "statkosten", "defizit"], anker: ["wirtschaft.", "statistik.", "rentab."] },
  { id: "projekte", titel: "Projekte und Nachträge", sicht: "projekte", sichten: ["projekte"], anker: ["projekte.", "machbarkeit."] },
  { id: "entscheidungen", titel: "Entscheidungen", sicht: "entscheidungen", sichten: ["entscheidungen"], anker: ["entscheidung.", "dossier."] },
  { id: "qm", titel: "Qualitätsmanagement", sicht: "qmcockpit", sichten: ["qmcockpit"], anker: ["qm."] },
  { id: "auditmappe", titel: "Audit-Mappe", sicht: "auditmappe", sichten: ["auditmappe"], anker: ["auditmappe."] },
  { id: "notation", titel: "Stellungnahme", sicht: "notation", sichten: ["notation"], anker: ["notation."] },
  { id: "ln", titel: "Leistungsnachweise", sicht: "ln", sichten: ["ln"], anker: ["ln-postfach.", "ln.", "lnw", "lnd-", "lnb-"] },
  { id: "bestaetigung", titel: "Durchführung und Bestätigung", sicht: "durchfuehrung", sichten: ["durchfuehrung", "unbest", "bestaetigungen", "wa"], anker: ["df.", "checkliste."] },
  { id: "material", titel: "Material", sicht: "material", sichten: ["material", "matverfolgung"], anker: ["mat.", "material-"] },
  { id: "fuhrpark", titel: "Fuhrpark", sicht: "fzliste", sichten: ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis", "fzfahrten", "fzversicherung", "fzkosten", "fzteam"], anker: ["fp.", "fuhrpark-", "fzbedarf-"] },
  { id: "kraftstoff", titel: "Kraftstoff", sicht: "fuel", sichten: ["fuel"], anker: ["kraftstoff.", "kraftstoff-"] },
  { id: "unterkunft", titel: "Unterkunft", sicht: "unterkunft", sichten: ["unterkunft"], anker: ["unterkunft."] },
  { id: "fahrgemeinschaft", titel: "Fahrgemeinschaft", sicht: "fahrgemeinschaft", sichten: ["fahrgemeinschaft"], anker: ["fg.", "fg-"] },
  { id: "lohn", titel: "Lohn", sicht: "lohnmonat", sichten: ["lohn", "lohnmonat", "loehne", "lohnauto"], anker: ["lohn-", "kondition.", "ze-abr"] },
  { id: "personalakte", titel: "Personalakte", sicht: "dokumente", sichten: ["dokumente", "schulungen", "psakleidung", "medizinisch", "kosten"], anker: ["akte.", "dokument.", "verwaltung-"] },

  // ---------- les domaines nommés SANS chapitre, avec leur raison ----------
  { id: "antraege", titel: "Anträge und Abwesenheiten", sicht: "antr", sichten: ["antr", "abwesenheiten", "urlaubverw"], anker: ["antrag.", "team.antr."], ohne: "fremd",
    grund: "Urlaub, Anträge und Abwesenheiten gehören einer anderen Arbeitslinie; dieses Lot schreibt nicht darüber." },
]);

const PRO_SICHT = (() => {
  const m = {};
  for (const d of DOMAENEN) for (const s of d.sichten) m[s] = d.id;
  return Object.freeze(m);
})();

/** Le domaine d'une vue, ou `null` : une vue hors domaine est une FAUTE que le
 *  banc nomme, jamais un silence. */
export function domaeneVonSicht(sicht) {
  return PRO_SICHT[String(sicht || "")] || null;
}

export function domaeneNach(id) {
  return DOMAENEN.find((d) => d.id === id) || null;
}

/** Les domaines d'un profil : ceux dont au moins une vue est dans SON menu. */
export function domaenenVon(profil) {
  const vues = DISPO_ALLOW[String(profil || "")] || [];
  if (!vues.length) return [];
  const satz = new Set(vues);
  return DOMAENEN.filter((d) => d.sichten.some((s) => satz.has(s)));
}

/** La vue sous laquelle le chapitre d'un domaine se pose POUR CE PROFIL : la
 *  vue d'usage du domaine si le profil l'a, sinon la première qu'il a. Un
 *  profil ne reçoit jamais un chapitre sur une vue que son menu n'ouvre pas. */
export function sichtFuer(profil, domaene) {
  const vues = new Set(DISPO_ALLOW[String(profil || "")] || []);
  const d = typeof domaene === "string" ? domaeneNach(domaene) : domaene;
  if (!d) return null;
  if (vues.has(d.sicht)) return d.sicht;
  return d.sichten.find((s) => vues.has(s)) || null;
}
