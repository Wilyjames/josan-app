// ============================================================
//  CONCEPT 1 N° 6 (25.12.2026, ZWILLING-SMART-3) — EINE FOLGE GEHT NICHT MIT LEEREN FELDERN LOS.
//  Schlüssel vernetzung:angaben_1225 (AUS : wie gestern). Endet ein Ablauf, stößt er seine Folgen an (ereignis.js). Viele davon brauchen eine Angabe, die der
//  Ablauf davor nicht kennt (ein Betrag, eine Frage, ein Termin). Bisher entstand trotzdem ein Auftrag, der nach der Frist oder nach dem Ja « nicht gelungen » hieß.
//  Jetzt : fehlt eine Pflichtangabe, entsteht kein Auftrag, und die Antwort sagt, welche fehlt. Sind alle da, geht die Folge los wie immer.
//  Und eine Folge, die zurücknimmt, was der Ablauf davor gerade entschieden hat (« Genehmigung zurücknehmen » gleich nach dem Umsetzen), wird nicht mehr gefragt : HEBT_AUF.
//  Die Stufe wird hier nicht gelesen und nicht geändert.
// ============================================================
import { schalterAn } from "../schalterKarte.js";

export const ANGABEN_SCHALTER = "vernetzung:angaben_1225";
export const angabenAn = (lies = schalterAn) => { try { return lies(ANGABEN_SCHALTER) === true; } catch { return false; } };
/** Geste → [die Pflichtangaben ihrer Tür, wer sie kennt]. Leere Liste : der ganze Entwurf kommt aus der Ansicht. */
export const BRAUCHT = Object.freeze({
  "ln.ln.anfordern.lnAnfordern": [["key", "empfaenger"], "der Fund « Nachweis fehlt » (lnFehlt1225.js) bringt sie mit"],
  "pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen": [["besitzerRolle", "titel"], "wer die Aufgabe vergibt"],
  "pl.koordination.organisationVorschlagen.organisationVorschlagen": [["id", "organisationDeadline"], "wer die Aufgabe hat, nennt seinen Termin"],
  "km.todo.zugewieseneAufgabeBearbeiten.organisationVorschlagen": [["id", "organisationDeadline"], "wer die Aufgabe hat, nennt seinen Termin"],
  "ln.ln.klaerung.klaerungFragen": [["ref", "frage"], "wer den Nachweis prüft, stellt die Frage"],
  "ln.ln.zeitraum.boxAkzeptieren": [["tag", "bi", "von", "bis"], "wer den Nachweis liest, kennt den Zeitraum"],
  "nt.notation.stellungnahmeAnfordern.stellungnahmeErfassen": [["betreff", "text", "verursacher"], "wer den Vorfall kennt"],
  "pj.projektierung.planLesen.dossierSpeichern": [[], "der gelesene Sicherungsplan"],
  "te.phasec.kontrolle.qmFreigabeErteilen": [["vorlage", "version"], "das QM gibt frei"],
  "gd.statistik.kostenZuordnung.kostenmodellSetzen": [["kategorie", "wirkung", "monat"], "die Buchhaltung wählt"],
  "gd.statistik.wirtschaftsAlarme.wirtschaftRegelnSetzen": [["feld", "wert"], "die Geschäftsführung setzt die Grenze"],
  "rs.fahrgemeinschaft.ablauf.fahrten.anlegen": [[], "wer die Fahrt plant"],
  "rs.fahrgemeinschaft.ablauf.pflege.fahrgemeinschaften.aendern": [["id", "feld", "wert"], "wer die Gruppe ändert"],
  "rs.kraftstoff.ablauf.einstellungen.verbrauchRegelnSpeichern": [["schwelleProzent"], "die Geschäftsführung setzt die Grenze"],
  "rs.kraftstoff.ablauf.leitstandPruefung.belegPruefen": [["belegId", "betragFinal"], "wer den Beleg sieht, kennt den Betrag"],
  "rs.kraftstoff.ablauf.papierkorb.tankbelegWiederherstellen": [["belegId"], "wer den Beleg zurückholen will"],
  "rs.material.ablauf.baustellen_qr.baustellenQrErzeugen": [["baustelle"], "wer die Baustelle wählt"],
  "rs.material.ablauf.verlust.verlustMaEntscheiden": [["id", "entscheid"], "wer über den Verlust entscheidet"],
  "dok.archivieren": [["id", "nachfolger"], "die neue Fassung (oder der Fund « Fassung ersetzt »)"],
  // bis Stufe 3 : eine Frage ohne ihren Gegenstand kann niemand beantworten
  "pj.dokumentation.erstellenSenden.erstellen": [["abteilungId"], "wer die Dokumentation schreibt"],
  "nt.notation.vorschlagEntscheiden.faktVorschlagen": [["mitarbeiterId", "refId"], "wer den Vorfall kennt"],
  "pj.projektierung.pruefung.dossierSpeichern": [[], "der gelesene Sicherungsplan"],
  "gd.statistik.entscheidungUmsetzen.entscheidungStatusSetzen": [["id", "status"], "wer die Entscheidung umsetzt"],
  "rs.fahrgemeinschaft.ablauf.vorschlag.speichern": [[], "wer die Fahrt plant"],
  "rs.kraftstoff.ablauf.rueckforderung.rueckzahlungAnfordern": [["anfrageId", "maId", "betrag"], "wer den Beleg geprüft hat"],
  "rs.kraftstoff.ablauf.leitstandEntscheidung.annehmen": [["anfrageId", "betragFreigegeben"], "wer den Betrag freigibt"],
  "rs.kraftstoff.ablauf.leitstandBelegverfolgung.erinnern": [["belegId"], "der fehlende Beleg"],
  "rs.material.ablauf.ausgabe.vorschlagEntscheiden": [[], "wer den Vorschlag liest"],
  "rs.material.ablauf.katalog.inventarSpeichern": [[], "wer den Artikel anlegt"],
  "pj.projekte.ablauf.nachtragBeantragen.nachtragAusLosBeantragen": [[], "wer den Nachtrag schreibt"],
  "rs.unterkunft.ablauf.vertragZahlung.vertragZurFiche": [[], "wer den Vertrag hat"],
  "rs.unterkunft.ablauf.zuordnung.unterkunftZuordnung.anlegen": [[], "wer das Bett vergibt"],
  "rs.unterkunft.ablauf.entscheidung.kandidatHinzufuegen": [[], "wer die Unterkunft gefunden hat"],
});
/** [Ablauf, der gerade endet → Geste, die genau das zurücknimmt] : nur ein Mensch, der es will, drückt das auf seinem Bildschirm. */
export const HEBT_AUF = Object.freeze([
  ["D4.antraege.tauschEntscheiden", "pl.antraege.antragKorrigieren.genehmigungZuruecknehmen"],
  ["D4.todo.aufgabePruefen", "km.todo.aufgabeWiederoeffnen.aufgabeWiederoeffnen"],
  ["DL.lohn.monatAbschluss", "lo.DL.lohn.monatsabschlussOeffnen.monatOeffnen"],
]);
export const hebtAuf = (ablauf, geste) => HEBT_AUF.some(([a, g]) => a === ablauf && g === geste);
const leer = (v) => v == null || v === -1 || String(v).trim() === "";
/** Die Pflichtangaben, die für DIESEN Anstoß fehlen ; [] : alles da, oder diese Geste steht nicht in der Liste. */
export function fehlendeAngaben(g, ctx = {}) {
  const b = g && Object.hasOwn(BRAUCHT, g.id) ? BRAUCHT[g.id][0] : null; if (!b) return [];
  let e; try { e = g.entwurf(ctx) || {}; } catch { e = {}; }
  return b.length ? b.filter((k) => leer(e[k])) : Object.values(e).every(leer) ? ["entwurf"] : [];
}
