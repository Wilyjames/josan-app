// ============================================================
//  16.11.2026 · PROJEKTIERUNG · LES PHRASES DE LA LECTURE PLUS PROFONDE
//
//  Les Hinweise de `modell.lesung.hinweise` (siplaModell.js, `mitLesung`) et
//  du Lesebericht (lesebericht.js). Toutes de l'espèce « info » : elles
//  disent ce qui n'a pas pu être lu, jamais une supposition. Une phrase-
//  fonction tient sur un objet vide (pas de « undefined » à l'écran).
// ============================================================

const gleisWort = (g) => {
  const m = String(g || "").match(/^(agl|ngl)(\d+)$/);
  if (!m) return "dieses Gleis";
  return `${m[1] === "agl" ? "Arbeitsgleis" : "Nachbargleis"} ${m[2]}`;
};
const liste = (x) => (Array.isArray(x) && x.length ? x.join(", ") : "–");

export const LESUNG_TEXT = Object.freeze({
  lesung_fahrtrichtung_nicht_lesbar: (h = {}) => `Tabelle 2.9, ${gleisWort(h.gleis)}: „Fahrten“ ist mit „Ja“ beantwortet, die Richtung ist aber nicht lesbar${h.text ? ` („${h.text}“)` : ""}. Bitte im Sicherungsplan nachsehen.`,
  lesung_dauer_leer: (h = {}) => `${h.gleis ? gleisWort(h.gleis) : `Abschnitt 1${h.abschnitt > 1 ? ` (${h.abschnitt}.)` : ""}`}: Die Zeile „Dauer der Arbeiten“ ist im Vordruck leer.`,
  lesung_dauer_nicht_lesbar: (h = {}) => `${h.gleis ? gleisWort(h.gleis) : "Abschnitt 1"}: Die „Dauer der Arbeiten“ steht im Vordruck, Datum und Uhrzeit (TT.MM.JJJJ / hh:mm Uhr) sind darin aber nicht lesbar.`,
  lesung_fristunterschreitung: "Fristunterschreitung: Im Sicherungsplan ist angekreuzt, dass die Arbeiten nicht mindestens 20 Arbeitstage vor Baubeginn bei der BzS angezeigt wurden.",
  lesung_dauer_nach_ausserkraft: (h = {}) => `${h.gleis ? gleisWort(h.gleis) : `Abschnitt 1${h.abschnitt > 1 ? ` (${h.abschnitt}.)` : ""}`}: Die „Dauer der Arbeiten“ reicht bis ${h.bis || "–"}, der Sicherungsplan tritt aber schon am ${h.ausserKraft || "–"} außer Kraft. Bitte mit der BzS klären, welcher Zeitraum gilt.`,
  lesung_ausschluss_unklar: (h = {}) => `${gleisWort(h.gleis)}: ${h.anzahl || "Ein"} Kästchen der Spalte „Ausschlusskriterium“ nicht eindeutig lesbar. Bitte im Sicherungsplan nachsehen.`,
  lesung_ausschluss_begruendung_fehlt: (h = {}) => `${gleisWort(h.gleis)}: Maßnahme ${h.massnahme ?? "–"} ist angekreuzt, für die vorrangige(n) Maßnahme(n) ${liste(h.ohne)} wurde aber kein Ausschlusskriterium angekreuzt gefunden. Bitte im Sicherungsplan prüfen.`,
  lesung_ohne_fundstellen: "Dieser Sicherungsplan wurde vor dem 16.11.2026 gelesen: Seite und Lesesicherheit der Angaben sind nicht gespeichert. Für den vollständigen Lesebericht den Plan neu lesen.",
  lesung_kaestchen_unklar: (h = {}) => `${h.anzahl || "Ein"} Kästchen im Sicherungsplan nicht eindeutig lesbar: als „nicht angekreuzt“ wird keines gezählt.`,
});

export default LESUNG_TEXT;
