// ============================================================
//  VERNETZUNG V6.ln (17.12.2026, B5) — BRANCHEMENT DU DOMAINE ln : LE LEISTUNGSNACHWEIS (17 Abläufe D2, 47 pas).
//  Clé vernetzung:wirkung_ln_1217 (avec la maîtresse et vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT sous la
//  clé, dans le même morceau wirkung. Les Regler du lot n'ont pas d'Ablauf propre : ils nomment les Abläufe D2.ln.* que
//  voici ; chaque pas reçoit son geste, plafonné à 1 avec sa raison.
//  AUCUN déclencheur, AUCUN exécuteur : le LN mène à la facture (Erlös, RE, Zahlungseingang, Nachtrag : l'argent) ; sa
//  prüfung, sa Klärung et le Postfach sont au LNB ; écrire au Sakra ou demander une signature : un humain ; les Tankbelege
//  suivent déjà le geld-Autopilot (Freigabe au niveau 4, inchangée). Le Wächter LN que la dissection propose (autopilot
//  « ln » aux niveaux 3–4) n'est pas posé ici : il demanderait une règle sûre que les faits ne donnent pas.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { wirkungKarteLesen, ausloeserRegistrieren } from "../lauf.js";
import { ichTuerGesten } from "./ichTuer.js";   // V9c : les pas IDENTITAET par la porte ich, sous sa clé (AUS)
import { objektTuerGesten, OBJEKT_SCHALTER } from "./objektTuer.js";   // V9b : le brouillon structuré, sous sa clé (AUS)
import { ICH_SCHALTER } from "../ich.js";
import { LN_REPRISE } from "./lnReprise.js"; import { LN_FEHLT_AUSLOESER, LN_ANFORDERN_SCHALTER } from "./lnFehlt1225.js";

export const D = "ln";
const MA = "Handlung des Mitarbeiters selbst";
const LN = "Den Leistungsnachweis prüft und führt nur ein Mensch";
const GELD = "Rechnung und Zahlung: nur von Hand";
const GELDAUTO = "Folgt schon dem Geld-Autopiloten (Freigabe ab Stufe 4, unverändert)";
const ANSCHREIBEN = "Sakra oder Kunden schreibt nur ein Mensch an";
const NACHRICHT = "Eine Nachricht schreibt nur ein Mensch";

/** [Ablauf, pas, texte, raison] — les Abläufe D2 que nomment les Regler du lot (VERNETZUNG-ZUORDNUNG.json, champ « gestes »). */
const ZEILEN = [
  ["D2.ln.klaerung", "ln.klaerungFragen", "Klärung zu einem LN-Eintrag stellen", LN],
  ["D2.ln.klaerung", "ln.klaerungAbschliessen", "Klärung abschließen", LN],
  ["D2.ln.postfachWoche", "ln.postfachErwartungBestaetigen", "Erwartung im Postfach bestätigen", LN],
  ["D2.ln.postfachWoche", "ln.postfachErwartungZuruecknehmen", "Erwartung zurücknehmen", LN],
  ["D2.ln.postfachWoche", "ln.postfachAusnahmeSetzen", "Ausnahme setzen", LN],
  ["D2.ln.postfachWoche", "ln.postfachAusnahmeZuruecknehmen", "Ausnahme zurücknehmen", LN],
  ["D2.ln.postfachWoche", "ln.postfachPrioritaetSetzen", "Priorität setzen", LN],
  ["D2.ln.postfachWoche", "ln.postfachKwSchliessen", "Kalenderwoche im Postfach schließen", LN],
  ["D2.ln.postfachWoche", "ln.postfachKwOeffnen", "Kalenderwoche wieder öffnen", LN],
  ["D2.ln.anfordern", "ln.lnAnfordern", "Leistungsnachweis beim Sakra anfordern", ANSCHREIBEN],
  ["D2.ln.anfordern", "ln.anfrageErledigen", "Anfrage als erledigt markieren", LN],
  ["D2.ln.dossierPhase", "ln.phaseSetzen", "Phase des Dossiers setzen", LN],
  ["D2.ln.dossierPhase", "ln.phaseZuruecknehmen", "Phase zurücknehmen", LN],
  ["D2.ln.erloes", "ln.erloesZuordnen", "Rechnungsnummer der Schicht zuordnen", GELD],
  ["D2.ln.erloes", "ln.erloesEntfernen", "Rechnungsnummer entfernen", GELD],
  ["D2.ln.zahlungseingang", "ln.zahlungseingangSetzen", "Zahlungseingang erfassen", GELD],
  ["D2.ln.nachtragAbrechnen", "ln.nachtragAbrechnen", "Nachtrag abrechnen", GELD],
  ["D2.ln.einreichung", "ln.lnEinreichen", "Leistungsnachweis einreichen", MA],
  ["D2.ln.einreichung", "ln.lnEinreichungEntfernen", "Einreichung entfernen", MA],
  ["D2.ln.pruefung", "ln.lnDrehen", "Leistungsnachweis drehen", LN],
  ["D2.ln.pruefung", "ln.lnAkzeptieren", "Leistungsnachweis akzeptieren", LN],
  ["D2.ln.pruefung", "ln.dateiLoeschen", "Datei löschen", LN],
  ["D2.ln.pruefung", "ln.dateiWiederherstellen", "Datei wiederherstellen", LN],
  ["D2.ln.pruefung", "ln.lnAkzeptanzZuruecknehmen", "Akzeptanz zurücknehmen", LN],
  ["D2.ln.pruefung", "ln.lnEntkoppeln", "Leistungsnachweis entkoppeln", LN],
  ["D2.ln.zeitraum", "ln.boxAkzeptieren", "Zeitraum der Box akzeptieren", LN],
  ["D2.ln.zeitraum", "ln.boxNeuZuordnen", "Box neu zuordnen", LN],
  ["D2.ln.zeitraum", "ln.boxZuordnungAufheben", "Zuordnung der Box aufheben", LN],
  ["D2.ln.selbstHochladen", "ln.lnArtWaehlen", "Art des Leistungsnachweises wählen", LN],
  ["D2.ln.selbstHochladen", "ln.lnSelbstHochladen", "Leistungsnachweis selbst hochladen", LN],
  ["D2.ln.selbstHochladen", "ln.lnNummerZiehen", "LN-Nummer ziehen", LN],
  ["D2.ln.mahnen", "ln.sakraAnschreiben", "Sakra wegen fehlender LN anschreiben", ANSCHREIBEN],
  ["D2.ln.rechnung", "ln.reSetzen", "RE setzen", GELD],
  ["D2.ln.rechnung", "ln.rechnungZeitraumZuordnen", "Rechnung per Zeitraum zuordnen", GELD],
  ["D2.ln.rechnung", "ln.rechnungAufheben", "Rechnung aufheben", GELD],
  ["D2.ln.kanal", "ln.kanalSenden", "Im Sakra-Kanal senden", NACHRICHT],
  ["D2.ln.kanal", "ln.kanalPinnen", "Nachricht anpinnen", NACHRICHT],
  ["D2.ln.kanal", "ln.kanalZuruecknehmen", "Nachricht zurücknehmen", NACHRICHT],
  ["D2.ln.tankbeleg", "ln.tankbelegZuordnungFreigeben", "Zuordnung des Tankbelegs freigeben", GELDAUTO],
  ["D2.ln.tankbeleg", "ln.tankbelegAufheben", "Zuordnung des Tankbelegs aufheben", GELDAUTO],
  ["D2.ln.tankbeleg", "ln.tankbelegDateiLoeschen", "Datei des Tankbelegs löschen", GELDAUTO],
  ["D2.ln.tankbeleg", "ln.tankbelegDateiWiederherstellen", "Datei des Tankbelegs wiederherstellen", GELDAUTO],
  ["D2.ln.rechnungBestaetigen", "ln.rechnungBestaetigenMitPlan", "Rechnung mit RE im Plan bestätigen", GELD],
  ["D2.ln.rechnungBestaetigen", "ln.rechnungZuordnungZuruecksetzen", "Zuordnung der Rechnung zurücksetzen", GELD],
  ["D2.ln.rechnungBestaetigen", "ln.rechnungAufheben", "Rechnung aufheben", GELD],
  ["D2.ln.unterschrift", "ln.zurUnterschriftMelden", "Zur Unterschrift senden", ANSCHREIBEN],
  ["D2.ln.unterschrift", "ln.unterschriftAnfordern", "Fehlende Unterschrift anfordern", ANSCHREIBEN],
];

// LOT projekte-deckel (18.12, décision COORD) : la facturation LN reste telle quelle (ni paie ni projet), SAUF le Nachtrag —
// objet de projet : « Nachtrag abrechnen » plafonné à 3 (jamais de départ sans Ja), aussi sous les portes V9c/V9b.
export const LN_NACHTRAG_ID = "ln.ln.nachtragAbrechnen.nachtragAbrechnen";
export const LN_NACHTRAG_GRUND = "Nachtrag = Projekt, nur nach dem Ja eines Menschen (Wunsch des Chefs)";   // 25.12. (ordre du Chef, niveaux) : 2 → 3, jamais sans Ja
export const nachtragDeckeln = (g) => (g && g.id === LN_NACHTRAG_ID && !(Number.isInteger(g.deckel) && g.deckel <= 2)
  ? Object.freeze({ ...g, deckel: 3, deckelGrund: LN_NACHTRAG_GRUND }) : g);
export const LN_GESTEN = Object.freeze(zeilenGesten("ln", ZEILEN, LN_REPRISE).map(nachtragDeckeln));   // V6.reprise : portes → exécuteurs (lnReprise.js)
export const LN_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of LN_GESTEN) gesteRegistrieren(g);
  if (wirkungKarteLesen(ICH_SCHALTER)) for (const g of ichTuerGesten(LN_GESTEN)) gesteRegistrieren(nachtragDeckeln(g));   // V9c : par-dessus, même id
  if (wirkungKarteLesen(OBJEKT_SCHALTER)) for (const g of objektTuerGesten(LN_GESTEN)) gesteRegistrieren(nachtragDeckeln(g));   // V9b : par-dessus, même id
  if (wirkungKarteLesen(LN_ANFORDERN_SCHALTER)) ausloeserRegistrieren(LN_FEHLT_AUSLOESER);   // Concept 1 n° 6 (25.12.) : le seul déclencheur de ce domaine, sous sa clé (AUS)
}
