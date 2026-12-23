// Exemple INVENTÉ dans la forme exacte de FAELLE et ENTSCHIEDEN (planspielFassung/direkt) : aucun vrai nom, aucune vraie Baustelle.
import { berlinMinuten } from "../../../v2/kern/zeit.js";
export const WOCHE = "21.12-27.12.26", JETZT = berlinMinuten("2026-12-23", "09:30") * 60000;
const b = (tag, uhr) => berlinMinuten(tag, uhr);
const p = (person, personId, funktion, extra = {}) => ({ person, personId, funktion, sicher: true, gruende: [`für ${funktion} zulässig, frei und ausgeruht`], fahrt: "eigene Anreise, 35 Min.", unterkunft: "kein Bett nötig", ...extra });
const schicht = (tag, von, bis, personen, fahrzeug, objekt = "schicht:3-3", baustelle = "Nordhafen") => ({ objekt, von: b(tag, von), bis: b(tag, bis), baustelle, text: `${baustelle}, Do 24.12.2026, ${von}–${bis} Uhr`, stunden: 8, personen, fahrzeug });
const FZ = (name, art = "neu", fahrer = "Tom Beispiel", fahrerId = "p1") => ({ name, id: "fz-" + name, art, neu: art !== "bleibt", text: "", fahrer, fahrerId });
export const FAELLE = { nichtGelesen: [], faelle: [
  { id: "posten-nordhafen", sorte: "Stelle unbesetzt", titel: "Nordhafen: eine 250 BE Bahnerder fehlt am 24.12.2026", was: "Verlangt sind zwei Bahnerder, eingeteilt ist eine Person.", ursache: "Eine Person wurde heute um 08:10 Uhr aus der Schicht entfernt.", baustelle: "Nordhafen", stunden: 8, frist: "24.12.2026, 07:00 Uhr", fristIso: "2026-12-24T07:00", zustaendig: "einsatzleiter", objekt: "schicht:3-3",
    folgen: [{ was: "Im Wochenplan fehlt eine Person.", stunden: 8, zustand: "betroffen" }, { was: "Nordhafen, Do 24.12.2026, 07:00–15:30 Uhr: Team nicht vollständig", stunden: 8, zustand: "offen" }, { was: "Der Leistungsnachweis zeigt nur eine Person.", stunden: 8, zustand: "betroffen" }],
    ersatz: { ausgeschlossenBsp: [{ person: "Udo Gesperrt", personId: "p9" }] }, rechnung: { ids: [`${WOCHE}|3|3`], kand: `${WOCHE}|3|3` }, gesten: [{ name: "Schicht besetzen", ziel: "/?ort=x" }],
    optionen: [
      { titel: "1 Person springt ein", gerettet: 8, sicher: 8, schritte: [schicht("2026-12-24", "07:00", "15:30", [p("Tom Beispiel", "p1", "Bahnerder")], FZ("B-JO 123"))], nebenwirkungen: [{ text: "Tom Beispiel fehlt am Freitag bei Lindenweg", stunden: 4 }] },
      { titel: "1 Person springt ein", gerettet: 8, sicher: 0, schritte: [schicht("2026-12-24", "07:00", "15:30", [p("Mia Muster", "p2", "Bahnerder", { sicher: false, gruende: ["für Bahnerder zulässig, noch zu bestätigen: Nachweis Bahnerdung"], fahrt: "", unterkunft: "kein Bett frei: Unterkunft suchen" })], null)] },
      { titel: "1 Person springt ein", gerettet: 8, sicher: 8, schritte: [schicht("2026-12-24", "07:00", "15:30", [p("Udo Gesperrt", "p9", "Bahnerder")], null)] },
      { titel: "Neu einteilen", gerettet: 0, sicher: 0, schritte: [schicht("2026-12-24", "07:00", "15:30", [p("Jan Probe", "p3", "Bahnerder")], null)] },
    ] },
  { id: "abgesagt-lindenweg", sorte: "Zusage abgelehnt", titel: "Lindenweg: eine Schicht abgelehnt", was: "Eine Schicht am 25.12.2026 ist abgelehnt. Ein Ersatz fehlt.", ursache: "Die eingeteilte Person hat in der App abgelehnt.", baustelle: "Lindenweg", person: "Eva Probe", personId: "p7", stunden: 7.5, frist: "25.12.2026", fristIso: "2026-12-25", zustaendig: "einsatzleiter",
    folgen: [{ was: "Lindenweg, Fr 25.12.2026, 06:00–14:00 Uhr: fällt aus", stunden: 7.5, zustand: "offen" }], rechnung: { ev: [{ art: "ausfall", personId: "p7", von: "2026-12-25", bis: "2026-12-25" }] },
    optionen: [{ titel: "Jan Probe übernimmt, mit Fahrzeug", gerettet: 7.5, sicher: 7.5, schritte: [{ objekt: "schicht:5-4", baustelle: "Lindenweg", von: b("2026-12-25", "06:00"), bis: b("2026-12-25", "14:00"), text: "Sicherungsposten auf „Lindenweg“, Fr 25.12.2026", person: "Jan Probe", personId: "p3", fahrzeug: null, zuBestaetigen: [] },
      { objekt: "schicht:5-4", baustelle: "Lindenweg", von: b("2026-12-25", "06:00"), bis: b("2026-12-25", "14:00"), text: "Fahrzeug für „Lindenweg“, Fr 25.12.2026", person: "Jan Probe", personId: "p3", fahrzeug: "B-JO 456", fahrzeugId: "f2", zuBestaetigen: [] }], handarbeit: [{ text: "Zuerst die Abwesenheit eintragen.", ort: "verwaltung" }], nebenwirkungen: [] }] },
  { id: "tuev-bjo789", sorte: "TÜV abgelaufen", titel: "B-JO 789: der TÜV ist abgelaufen", was: "Der TÜV galt bis 20.12.2026.", ursache: "Der Termin ist vorbei.", stunden: 16, frist: "24.12.2026, 06:00 Uhr", fristIso: "2026-12-24T06:00", zustaendig: "fuhrpark", folgen: [], optionen: [], ohneOption: { text: "Kein Vorschlag", gruende: ["Kein freies Fahrzeug an diesem Tag."] }, gesten: [{ name: "Fahrzeug öffnen", ziel: "/?ort=y" }] },
  { id: "aufgabe-1", sorte: "Aufgabe überfällig", titel: "Aufgabe ohne Wahl", was: "", optionen: [], gesten: [] },
] };
export const ENTSCHIEDEN = { wahlen: [
  { id: "1", art: "stadt", titel: "Ersatz einplanen", um: "2026-12-22T14:20:00Z", von: "einsatzleiter", baustelle: "Schulstraße", grund: { t: "Kürzester Weg zur Baustelle" }, stand: "gemacht", offen: null, wirkung: "Verlorene Stunden: 24 Std. → 16 Std., also 8 Std. weniger. Auch anderes kann seitdem gewirkt haben.", zurueck: null },
  { id: "uk:2", art: "unterkunft", titel: "Unterkunft gewählt", um: "2026-12-21T09:05:00Z", von: null, person: "Mia Muster", baustelle: "Nordhafen", grund: { t: null, zu: "Betrag oder Lohn" }, stand: "gilt", zurueck: null },
], nichtGelesen: [] };
