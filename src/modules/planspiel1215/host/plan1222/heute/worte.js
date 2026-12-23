// ============================================================
//  PLANSPIEL 1222 · heute/ — LES MOTS : les noms du catalogue des Abläufe, lisibles. Le catalogue vient du code ; quelques noms y
//  portent un identifiant, un mot français ou « ae/oe/ue ». Ici seulement l'affichage : les ids et le catalogue ne changent pas.
//  PUR.
// ============================================================
import { TITEL_1223 } from "./worteTitel1223.js"; import { TITEL_1223 as TITEL_ABLAUF } from "./titel1223.js";   // zwei Listen desselben Tages : die Worte der Seite, dann die Titel der Abläufe
const STAMM = ["ankuend", "bestaetig", "buero", "fuehr", "empfaeng", "pruef", "klaer", "luecke", "rueck", "konformitaet", "praesenz", "schaetz", "faell", "stoer", "taeglich", "traeger", "traegt", "tuer", "tuev",
  "kuerz", "vorschlaeg", "aender", "raeum", "loesch", "oeffn", "fuenf", "fuer", "laeuft", "naechst", "noetig", "stuend", "ueber", "knuepf", "waehl"];
const uml = (s) => s.replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü").replace(/Ae/g, "Ä").replace(/Oe/g, "Ö").replace(/Ue/g, "Ü");
const STAMM_RE = new RegExp(STAMM.join("|"), "gi");

/** Un texte qui n'est lisible par personne → sa phrase. Clé : le texte exact du catalogue. */
const FEST = Object.freeze({
  "Fil « Alle Mitarbeiter »": "Kanal „Alle Mitarbeiter“", "Nachrichten aus App.jsx übernehmen": "Nachrichten übernehmen", "D1.koordination.leserBreiteMerken": "Breite des Lesefensters merken",
  "Aufbewahrung 6 Monate: event_log, notifications, Sicherungen löschen, Kette versiegeln": "Aufbewahrung 6 Monate: alte Protokolle, Meldungen und Sicherungen löschen",
  "Mitarbeiter meldet Problem im Chat -> Fall problem_gemeldet an seiner Schicht": "Mitarbeiter meldet im Chat ein Problem an seiner Schicht",
  "Geplante Dispo-Erinnerung (sichtbar_ab) und Push-Zustellung": "Geplante Erinnerung zur richtigen Zeit zustellen", "Fehler der KV-Spiegel — stündlicher Sammelalarm an die Chefin": "Speicherfehler: Sammelmeldung jede Stunde an die Geschäftsführung",
  "Eingeplante Person ohne App-Konto -> Fall konto_fehlt fuer den Administrator": "Eingeplante Person ohne App-Konto: Meldung an den Administrator", "LN abgelehnt → Ereignis ln_abgelehnt": "Abgelehnter Leistungsnachweis wird gemeldet",
  "LN aus dem Mitarbeiter-Plan hochgeladen → Glocke ln_eingereicht und Anforderung schliessen": "Leistungsnachweis hochgeladen: Glocke, und die Anforderung ist erledigt", "Nachweis läuft ab → Ereignis nachweis_ablauf": "Ein Nachweis läuft ab: wird gemeldet",
  "Projekt angelegt → Ereignis neuer_auftrag": "Neues Projekt angelegt: wird gemeldet", "Lohn-Monat prüfen und abschließen (Prüfassistent, Abschlussprüfung, MonatsAbschluss)": "Lohn-Monat prüfen und abschließen",
  "Lohntabellen und Fiches an den KV-Block angleichen (Abgleich)": "Lohntabellen abgleichen", "Mitarbeiter umbenennen trotz Paie-Garden des geschlossenen Monats": "Mitarbeiter umbenennen bei geschlossenem Lohn-Monat",
  "Paie-Signal (abwesenheit_offen, lohn_abrechnung_ungesehen, lohn_ist_abweichung, monat_nicht_abschliessbar) einer Buero-Funktion im Wochenvorrat zuteilen": "Lohn-Signal einer Funktion im Büro zuteilen",
  "Lektion beachten (nur wenn Kontext lektionSchritte traegt)": "Lehre beachten, wenn es eine gibt", "Zusatzschritt lektion_beachten aus einer Lehre mit Aktion (Schalter smart.erfahrung_verbunden)": "Zusätzlicher Schritt aus einer Lehre",
  "fuehrerschein_erneuern (Kern)": "Führerschein erneuern", "fuehrerschein_einsaetze_sichern (einsatzleiter)": "Einsätze ohne gültigen Führerschein sichern", "materialrueckgabe_erneuern (Kern)": "Materialrückgabe klären", "materialrueckgabe_einsaetze_sichern (einsatzleiter)": "Einsätze mit diesem Material sichern",
  "nachweis_erneuern (Kern)": "Nachweis erneuern", "nachweis_einsaetze_sichern (einsatzleiter)": "Einsätze ohne gültigen Nachweis sichern", "tuev_erneuern (Kern)": "TÜV erneuern", "tuev_einsaetze_sichern (einsatzleiter)": "Einsätze mit diesem Fahrzeug sichern",
  "ersatz_schichten_suchen (Kern)": "Ersatz für die Schichten suchen", "ersatz_nachweis_pruefen (einsatzleiter)": "Nachweise des Ersatzes prüfen", "Nachtrag aus dem Los-Alarm beantragen (chiffré)": "Nachtrag aus dem Los-Alarm beantragen (mit Betrag)",
});
/** Une note de travail en fin de titre : le profil technique, « Kern », « ohne Aufrufer ». */
const REST = / \((?:(?:einsatzleiter|projektmanager|teamleiter|verwaltung|unterkunft|material|kraftstoff|fuhrpark|chefin|master|lnb|lohn|qm)(?:, Kern)?|Kern|ohne Aufrufer)\)$/;
/** Le texte du catalogue, en allemand simple ; déjà lisible → tel quel. */
export function klarName(t) {
  const s = String(t == null ? "" : t).trim(); for (const l of [TITEL_1223, FEST, TITEL_ABLAUF]) if (Object.prototype.hasOwnProperty.call(l, s)) return l[s];
  return s.replace(REST, "").replace(/\bMA\b/g, "Mitarbeiter").replace(/\bGF\b/g, "Geschäftsführung").replace(STAMM_RE, uml).replace(/« ?/g, "„").replace(/ ?»/g, "“").replace(/\bschliessen\b/g, "schließen").replace(/ ?-> ?/g, " → ");
}
