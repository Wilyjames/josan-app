// ============================================================
//  VERNETZUNG V6.projekte (17.12.2026, B5) — BRANCHEMENT DU DOMAINE projekte : AUSHÄNGE, BAUTAGEBUCH, DOKUMENTATION,
//  PROJEKTIERUNG, NACHTRAG (17 Abläufe D2 et le Kreislauf du Nachtrag, 18 Abläufe, 29 pas). Clé vernetzung:wirkung_projekte_1217 ; chargé par lauf.js SEULEMENT sous la clé.
//  Deux déclencheurs depuis P3 (projekteAuto1223.js, 23.12) ; exécuteurs depuis V6.reprise (projekteReprise.js, LOT 45) — à l'origine : la Projektierung (Sicherungsplan, Dossier, Vier-Augen-Prüfung, Schichten) et ce qui
//  part au Auftraggeber sont humains ; le Mitarbeiter écrit son Bautagebuch et confirme ses Aushänge ; le Monatsarchiv suit
//  le Monatsabschluss. Les Glocken de la Projektierung sont déjà automatiques. Piste notée : la relance d'un Aushang non
//  confirmé pourrait suivre le modèle du rappel d'Anforderung (après Ja) — non posée ici.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { wirkungKarteLesen, ausloeserRegistrieren } from "../lauf.js";
import { ichTuerGesten } from "./ichTuer.js";   // V9c : les pas IDENTITAET par la porte ich, sous sa clé (AUS)
import { objektTuerGesten, OBJEKT_SCHALTER } from "./objektTuer.js";   // V9b : le brouillon structuré, sous sa clé (AUS)
import { ICH_SCHALTER } from "../ich.js";
import { PROJEKTE_REPRISE } from "./projekteReprise.js";   // V6.reprise (LOT 45) : le plafond = ce que la porte permet
import { projekteSichern, PROJEKTE_AUTO_AUSLOESER } from "./projekteAuto1223.js";   // P3 (23.12) : plafonds sûrs, deux Auslöser
import { HINWEIS_GESTEN, HINWEIS_AUSLOESER } from "./projekteHinweise1223.js";   // P3 lot 4 : Aushang, Nachweis, Behinderung : trois lignes
import { LIEGT_GESTEN, LIEGT_AUSLOESER } from "./projekteLiegt1223.js";   // P3 lot 3 : un Nachtrag qui dort est dit
import { LOS_GESTEN, LOS_AUSLOESER } from "./projekteLos1223.js";   // P3 lot 2 : LV-Alarm → brouillon de Nachtrag, après un Ja
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";   // LOT projekte-deckel : un pas de paie → signal seul

export const D = "projekte";
const MA = "Handlung des Mitarbeiters selbst";
const SELBST = "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an";
const PROJ = "Die Projektierung nach dem Sicherungsplan macht und prüft nur ein Mensch";
const AUFTRAGGEBER = "Was an den Auftraggeber geht, gibt nur ein Mensch frei";
const GELD = "Ein Nachtrag ist Geld: nur von Hand";

/** [Ablauf, pas, texte, raison] — les Abläufe D2 que nomment les Regler du lot (VERNETZUNG-ZUORDNUNG.json, champ « gestes »). */
const ZEILEN = [
  ["D2.anschlaege.aushangVeroeffentlichen", "anschlaege.aushangVeroeffentlichen", "Aushang veröffentlichen", "Einen Aushang schreibt nur ein Mensch"],
  ["D2.anschlaege.erinnern", "anschlaege.erinnern", "An unbestätigten Aushang erinnern", "Eine Erinnerung schickt nur ein Mensch (Vorschlag für später notiert)"],
  ["D2.anschlaege.lesebestaetigung", "anschlaege.aushangGelesen", "Aushang lesen und bestätigen", MA],
  ["D2.bautagebuch.eintrag", "bautagebuch.eintragSpeichern", "Bautagebuch-Eintrag schreiben", MA],
  ["D2.bautagebuch.freigabe", "bautagebuch.freigeben", "Bautagebuch freigeben", AUFTRAGGEBER],
  ["D2.bautagebuch.freigabe", "dokumentation.fuerAuftraggeber", "Dokumentation für den Auftraggeber bereitstellen", AUFTRAGGEBER],
  ["D2.dokumentation.erstellenSenden", "dokumentation.erstellen", "Dokumentation erstellen", AUFTRAGGEBER],
  ["D2.dokumentation.erstellenSenden", "dokumentation.senden", "Dokumentation senden", AUFTRAGGEBER],
  ["D2.dokumentation.monatArchiv", "dokumentation.monatArchivieren", "Monat archivieren", "Gehört zum Monatsabschluss: nur von Hand"],
  ["D2.projektierung.schichtAusPlan", "projektierung.schichtAusPlanAnlegen", "Schicht aus dem Sicherungsplan anlegen", PROJ],
  ["D2.projektierung.besetzung", "projektierung.positionenAnlegen", "Offene Positionen anlegen", PROJ],
  ["D2.projektierung.dossierAblegen", "projektierung.pdfAblegen", "Geprüftes Dossier als PDF ablegen", PROJ],
  ["D2.projektierung.planLesen", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.planLesen", "projektierung.lageplanSeiteBehalten", "Seite des Lageplans behalten", PROJ],
  ["D2.projektierung.pruefung", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.pruefung", "projektierung.pdfAblegen", "Geprüftes Dossier als PDF ablegen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.wochenplanUebernehmen", "Plan in den Wochenplan übernehmen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.schichtenSerieAnlegen", "Schichten als Serie anlegen", PROJ],
  ["D2.projektierung.wochenplan", "projektierung.lagerMelden", "Material an das Lager melden", PROJ],
  ["D2.projektierung.erinnerungen", "projektierung.erinnerungenGlocke", "Erinnerungen der Projektierung als Glocke", SELBST],
  ["D2.projektierung.pflege", "projektierung.dossierLoeschen", "Dossier löschen", "Braucht einen Grund von einem Menschen"],
  ["D2.projektierung.pflege", "projektierung.hausregelnAendern", "Hausregeln ändern", "Regeln setzt nur ein Mensch"],
  ["D2.projektierung.tafelAufgaben", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D2.projektierung.planErneuern", "projektierung.dossierSpeichern", "Dossier der Projektierung speichern", PROJ],
  ["D1.projekte.planLvGlockeSenden", "projekte.planLvGlockeSenden", "Geplante Stunden gegen Rest-LV an den Projektmanager melden", SELBST],   // C2-ROUGES p14 (22.12.2026) : pas trouvé à la relecture intégrale de D1 (488 gestes), plafond 1
  ["projekte.ablauf.nachtragKreislauf", "projekte.mehrleistungAlsNachtrag", "Mehrleistung als Nachtrag erfassen", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragAendern", "Nachtrag ändern", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragNachweisSetzen", "Nachweis des Nachtrags setzen", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.ntAntragDatumFestschreiben", "Datum des NT-Antrags festschreiben", GELD],
  ["projekte.ablauf.nachtragKreislauf", "projekte.nachtragStatusSetzen", "Status des Nachtrags setzen", GELD],
];

// LOT projekte-deckel (18.12, ordre COORD) : règle du Chef — tout automatique SAUF paie et projets. Tout pas pj.* est plafonné à 2 :
// au plus un brouillon (ordre « vorschlag », aucune écriture métier) ; jamais « wartet_ja » (3) ni « einspruch_frist » (4, départ
// sans Ja). Appliqué ici ET à l'enregistrement des portes V9c/V9b (ichTuer, objektTuer), qui remplacent un geste par-dessus.
export const PROJEKTE_DECKEL = 2;
export const PROJEKTE_DECKEL_GRUND = "Projekte bleiben in Menschenhand (Wunsch des Chefs): der Zwilling legt höchstens einen Entwurf vor";
// Un pas pj.* dont l'Ablauf est de la paie (domaenen.gen.js : « lohn », p. ex. D2.dokumentation.monatArchiv) : signal seul (1).
export const PROJEKTE_PAIE_DECKEL = 1;
export const PROJEKTE_PAIE_GRUND = "Gehört zur Lohnabrechnung (Wunsch des Chefs): der Zwilling meldet nur";
/** Le geste avec un plafond fixe ≤ PROJEKTE_DECKEL (≤ 1 pour un Ablauf de paie) ; un plafond déjà plus bas garde sa raison. */
// fix:autonomie_ohne_deckel_1221 (C2-GARDES-RETRAIT-2, 21.12) AN → aucun plafond Projekte ni paie ; AUS : inchangé.
export const OHNE_DECKEL_SCHLUESSEL = "fix:autonomie_ohne_deckel_1221";
export function projekteDeckeln(g, ohneDeckel = wirkungKarteLesen(OHNE_DECKEL_SCHLUESSEL)) {
  if (ohneDeckel === true) return g;
  if (!g) return g;
  const paie = ABLAUF_DOMAENE[g.ablauf] === "lohn";
  const max = paie ? PROJEKTE_PAIE_DECKEL : PROJEKTE_DECKEL;
  if (Number.isInteger(g.deckel) && g.deckel <= max) return g;
  return Object.freeze({ ...g, deckel: max, deckelGrund: paie ? PROJEKTE_PAIE_GRUND : PROJEKTE_DECKEL_GRUND });
}
const PROJEKTE_ROH = zeilenGesten("pj", ZEILEN, PROJEKTE_REPRISE);
export const PROJEKTE_GESTEN = Object.freeze(PROJEKTE_ROH.map((g) => projekteDeckeln(g, false)));   // la liste du pupitre : toujours plafonnée
export const PROJEKTE_AUSLOESER = Object.freeze([...PROJEKTE_AUTO_AUSLOESER, ...LOS_AUSLOESER, ...LIEGT_AUSLOESER, ...HINWEIS_AUSLOESER]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  const setzen = (g) => gesteRegistrieren(projekteSichern(projekteDeckeln(g)));   // P3 : le plafond réglé se lit ICI (« .map(projekteDeckeln) » passait l'indice à la place de la clé)
  for (const g of PROJEKTE_ROH) setzen(g);
  for (const g of [...LOS_GESTEN, ...LIEGT_GESTEN, ...HINWEIS_GESTEN]) setzen(g);   // hors de PROJEKTE_GESTEN : son Ablauf n'a pas de Regler propre
  if (wirkungKarteLesen(ICH_SCHALTER)) for (const g of ichTuerGesten(PROJEKTE_ROH)) setzen(g);   // V9c : par-dessus, même id
  if (wirkungKarteLesen(OBJEKT_SCHALTER)) for (const g of objektTuerGesten(PROJEKTE_ROH)) setzen(g);   // V9b : par-dessus, même id
  for (const a of PROJEKTE_AUSLOESER) { const g = [...PROJEKTE_ROH, ...LOS_GESTEN, ...LIEGT_GESTEN, ...HINWEIS_GESTEN].find((x) => x.id === a.geste); ausloeserRegistrieren({ ...a, domaene: D, ablauf: g.ablauf, schritt: g.schritt }); }
}
