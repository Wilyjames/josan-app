// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION — où un événement arrive dans la ville, et qui en est touché. PUR.
//  Le catalogue (17 lignes), les profils qui réagissent, ce qui est à contrôler et le critère de fin viennent TOUS du moteur
//  src/modules/v2/propagation/ereignisse.js : ce fichier n'ajoute que la place dans la ville et les mots.
// ============================================================
import { EREIGNISSE } from "../../../../v2/propagation/ereignisse.js";

/** L'endroit où l'événement arrive : une gare, un pont (condition) ou un bâtiment de la ville. */
export const ORT_VON = Object.freeze({
  anfrage: "g1", auftrag_geaendert: "g1", lv_knapp: "g1", nicht_verfuegbar: "g2", schicht_verschoben: "g2", schicht_ende: "g4", baustellenende: "g4", terrain_alarm: "g4",
  ln_abgelehnt: "g5", rechnung: "g7", fahrer_fehlt: "bed.fahrt", panne: "bed.fahrzeug", material_fehlt: "bed.material", unterkunft_weg: "bed.unterkunft",
  nachweis_ablauf: "bed.person_regel", aufnahme: "bed.person_regel", verantwortlich_fehlt: "prof.teamleiter",
});

/** La gare dont l'heure est menacée par le fait (audit §3 bis, 2e temps) : le segment qui se distingue des autres traits. */
export const DROHT = Object.freeze({ nicht_verfuegbar: "g3", schicht_verschoben: "g3", fahrer_fehlt: "g3", panne: "g3", unterkunft_weg: "g3", material_fehlt: "g3", nachweis_ablauf: "g3" });

export const PROFIL_NAME = Object.freeze({
  chefin: "Geschäftsführung", master: "Administrator", teamleiter: "Teamleitung", einsatzleiter: "Einsatzleitung", projektmanager: "Projektmanager", verwaltung: "Verwaltung",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", fuhrpark: "Fuhrpark", material: "Materialwirtschaft", kraftstoff: "Kraftstoff", lnb: "LN-Management", qm: "QM",
  statistiker: "Statistik", sakra: "SAKRA der Schicht",
});

/** Ce qui est à contrôler (EREIGNISSE.pruefen) → [le mot, le profil dont c'est le module ; null = le profil qui handelt]. */
export const PRUEFEN = Object.freeze({
  projekt: ["Projekt", "projektmanager"], lot: ["Los", "projektmanager"], bedarf: ["Bedarf", "einsatzleiter"], funktionen: ["Funktionen", "einsatzleiter"], fahrt: ["Fahrt", "fahrgemeinschaft"],
  material: ["Material", "material"], unterkunft: ["Unterkunft", "unterkunft"], lv: ["Leistungsverzeichnis", "projektmanager"], versionen: ["Fassungen", null], posten: ["Posten", "einsatzleiter"],
  nachbar_einsaetze: ["Einsätze davor und danach", "einsatzleiter"], mengen: ["Mengen", "projektmanager"], daten: ["Termine", null], fahrgemeinschaft: ["Fahrgemeinschaft", "fahrgemeinschaft"],
  bett: ["Bett", "unterkunft"], bestaetigungen: ["Bestätigungen", "einsatzleiter"], dokumente: ["Dokumente", "verwaltung"], identitaet: ["Schicht", null], teilnehmer: ["Teilnehmer", "einsatzleiter"],
  bestaetigung: ["Bestätigung", "einsatzleiter"], fahrer: ["Fahrer", "fahrgemeinschaft"], ln: ["Leistungsnachweis", "lnb"], mitfahrer: ["Mitfahrer", "fahrgemeinschaft"], rueckfahrt: ["Rückfahrt", "fahrgemeinschaft"],
  transfer: ["Transfer", "fahrgemeinschaft"], fahrzeugkonflikt: ["Fahrzeug doppelt vergeben", "fuhrpark"], einsaetze_bis_rueckkehr: ["Einsätze bis zur Rückkehr", "einsatzleiter"],
  ersatzfahrzeuge: ["Ersatzfahrzeuge", "fuhrpark"], miete: ["Miete", "fuhrpark"], bestand: ["Bestand", "material"], reserviert: ["Reservierungen", "material"], versand: ["Versand", "material"],
  andere_baustellen: ["Andere Baustellen", "material"], naechte: ["Nächte", "unterkunft"], bewohner: ["Bewohner", "unterkunft"], ersatzfahrt: ["Ersatzfahrt", "fahrgemeinschaft"],
  stornobedingungen: ["Stornobedingungen", "unterkunft"], ungueltig_ab: ["Ungültig ab", "verwaltung"], betroffene_schichten: ["Betroffene Schichten", "einsatzleiter"], erneuerung: ["Erneuerung", "verwaltung"],
  ersatz: ["Ersatz", "einsatzleiter"], akte: ["Akte", "verwaltung"], konto: ["Konto", "verwaltung"], rolle: ["Rolle", "verwaltung"], ausruestung: ["Ausrüstung", "material"], zugang: ["Zugang", "verwaltung"],
  unterweisung: ["Unterweisung", "qm"], plan: ["Plan", "einsatzleiter"], feststellung: ["Feststellung", null], meldungen: ["Meldungen", null], zeiterfassung: ["Zeiterfassung", null],
  nachweis: ["Nachweis", "lnb"], schicht_version: ["Fassung der Schicht", "lnb"], korrektur: ["Korrektur", "lnb"], unterschrift: ["Unterschrift", "lnb"], kalender: ["Kalender", null],
  nachweise: ["Nachweise", "lnb"], verbrauch: ["Verbrauch", "projektmanager"], prognose: ["Prognose", "projektmanager"], nachtrag: ["Nachtrag", "projektmanager"], referenzen: ["Referenzen", null],
  schichten: ["Schichten", null], gutschrift: ["Gutschrift", null], zahlungseingang: ["Zahlungseingang", null], rueckgaben: ["Rückgaben", "material"], fahrzeuge: ["Fahrzeuge", "fuhrpark"], belege: ["Belege", null],
  restmengen: ["Restmengen", "projektmanager"], vorrangweg: ["Vorrangweg", null], berechtigte_empfaenger: ["Berechtigte Empfänger", null], nachverfolgung: ["Nachverfolgung", null], vertreter: ["Vertretung", null],
  akten: ["Akten", null], rechte: ["Rechte", null], fristen: ["Fristen", null], last: ["Auslastung", null],
});

/** Les profils touchés par un événement : ceux que le moteur prévient (`reagieren`), puis ceux qui ont seulement quelque chose à
 *  contrôler dans leur module (`prueft`). Le Lohn n'est jamais tracé (il est hors de la ville : « nur sichtbar »). */
export function betroffene(def) {
  const reagieren = def.reagieren.filter((p) => p !== "lohn");
  const prueft = [...new Set(def.pruefen.map((x) => (PRUEFEN[x] || [])[1]).filter((p) => p && !reagieren.includes(p)))];
  return { reagieren, prueft };
}
export const pruefenText = (codes = []) => [...new Set(codes.map((x) => (PRUEFEN[x] || [])[0]).filter(Boolean))];

/** Les 17 événements, tels que le code du jour les compte. */
export const WEGE = Object.freeze(EREIGNISSE.map((def) => Object.freeze({ typ: def.id, titel: def.titel, ort: ORT_VON[def.id] || "zw.tuerme", ...betroffene(def), geld: def.geld === true, pruefen: pruefenText(def.pruefen), abschluss: def.abschluss })));
