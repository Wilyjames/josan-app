// Z1 HOTFIX 2 (13.12) — les cas de rendu de « Was bei dir liegt » (données inventées), partagés par le banc et par la
// prise de l'empreinte AUS (fixtures/hotfix-profil-1213-aus.json, rendue par le composant d'AVANT le hotfix, 7786e015ba).
export const H = "2026-12-10";   // un jeudi
const k = (modell, name, nr, anzahl, titel, frist, profil, extra = {}) => ({ kette_id: `funktion_folge:${modell}:p1`, aufgabe_id: `kette:funktion_folge:${modell}:p1:folge_${nr}`,
  ablauf_id: modell, name, nr, anzahl, titel, frist, funktion: null, via: "katalog", profil, vertretung: false, ...extra });
export const KATALOG_ALT = [
  k("fahrzeug_schaden", "Panne, Schaden oder Unfall mit einem Fahrzeug", 1, 4, "Schaden aufnehmen", "2026-12-04", "fuhrpark"),
  k("fahrzeug_nehmen", "Fahrzeug nehmen", 1, 2, "Fahrzeug zuordnen", "2026-12-07", "fuhrpark"),
  k("fahrzeug_nehmen", "Fahrzeug nehmen", 2, 2, "Übergabe prüfen", "2026-12-08", "fuhrpark"),
  k("monatsabschluss_lohn", "Monatsabschluss Stunden und Lohn", 1, 5, "Einsatztabelle abschließen", "2026-12-10", "lohn"),
  k("abwesenheit_ersatz", "Krankmeldung oder Absage", 1, 3, "Krankmeldung erfassen", "2026-12-11", "verwaltung"),
  k("projekt_controlling", "Projekt-Controlling", 1, 4, "Soll/Ist prüfen", "2026-12-16", "statistiker", { vertretung: true }),
];
const n = (vorgang, name, nr, anzahl, titel, frist, funktion, extra = {}) => ({ vorgang, ablauf: vorgang, name, nr, anzahl, titel, frist, funktion, via: "funktion", ...extra });
export const NETZ = [
  n("v-rechte", "Neue Konten und Rechte", 2, 3, "Zugang freigeben", "2026-12-09", "Administration"),
  n("v-backup", "Monatliche Datensicherung", 1, 2, "Sicherung prüfen", "2026-12-10", "Administration"),
  n("v-geraet", "Geräte und Lizenzen", 3, 4, "Lizenzen verlängern", "2026-12-18", "Administration", { via: "profil", profil: "master" }),
  n("v-ohne", "Ohne Frist", 1, 1, "Irgendwann", null, "Administration"),
];
export const SCHRITT = { kette_id: "k", aufgabe_id: "kette:k:folge_3", ablauf_id: "ust", name: "Monatliche Umsatzsteuer und BWA", nr: 3, anzahl: 4,
  titel: "Ausgangsrechnungen zuordnen", funktion_id: "buchhaltung", funktion: "Buchhaltung", frist: "2026-12-10", naechster: { nr: 4, funktion_id: "steuer", name: "Steuer" } };
export const DATEN = { heute: H, funktionen: [{ funktion_id: "administration", name: "Administration", als: "haupt" }], schritte: [SCHRITT], schritte_gelesen: true,
  auftraege: [{ id: "a1", titel: "Jahresplanung vorbereiten", funktion: "Administration", als: "vertretung", frist: "2026-12-15T10:00:00Z", empfang: null }],
  signale: [{ typ: "x", text: "Signal", funktion: "Administration" }], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
export const LEER = { ...DATEN, schritte: [], auftraege: [], signale: [] };
export const OHNE = { ...LEER, funktionen: [] };
/** [name, props] — les cas rendus avec et sans catalogue, avec et sans droit de fermer. */
export const FAELLE = [
  ["voll", { daten: DATEN, netzStart: NETZ }],
  ["voll-katalog", { daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT }],
  ["voll-katalog-schliessen", { daten: DATEN, netzStart: NETZ, katalog: KATALOG_ALT, katalogSchliessen: true }],
  ["nur-katalog", { daten: LEER, netzStart: [], katalog: KATALOG_ALT }],
  ["leer", { daten: LEER, netzStart: [] }],
  ["ohne-funktion", { daten: OHNE, netzStart: [] }],
  ["laden", { daten: null, netzStart: [] }],
  ["fehler", { daten: { fehler: "x" }, netzStart: [], fehlerKnoten: "Nicht gelesen" }],
];
