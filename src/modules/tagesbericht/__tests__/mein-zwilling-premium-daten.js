// ============================================================
//  « MEIN ZWILLING PREMIUM » — les réponses de tagesbericht_mein_zwilling_lesen pour les bancs AUS / AN et la scène
//  Chromium (DONNÉES INVENTÉES, aucun réseau). fuhrpark / material / leer : les profils de la scène du lot (05.12) ;
//  ruhe : une fonction, rien en cours (le cas vu par la propriétaire) ; vertretung : rien en cours, Vertretung seule ;
//  eins : une seule section non vide (Aufträge) ; fehler / schritteFehlen : les échecs de lecture.
// ============================================================
export const H = "2026-12-09";
const vertretung = (ich, mich) => ({ ich_vertrete: ich, mich_vertreten: mich });
const leer = { schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: vertretung([], []) };

export const ZUSTAENDE = {
  fuhrpark: {
    heute: H,
    funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }, { funktion_id: "lager", name: "Lager & Material", als: "vertretung" }],
    schritte: [
      { kette_id: "funktion_folge:fuhrpark_check:a1", aufgabe_id: "kette:funktion_folge:fuhrpark_check:a1:folge_1", ablauf_id: "fuhrpark_check",
        name: "Fahrzeugwechsel", nr: 1, anzahl: 3, titel: "Fahrzeug prüfen und Schäden melden", funktion_id: "fp", funktion: "Fuhrpark", frist: "2026-12-10",
        naechster: { nr: 2, funktion_id: "vw", name: "Verwaltung" } },
      { kette_id: "funktion_folge:neue_baustelle:b4", aufgabe_id: "kette:funktion_folge:neue_baustelle:b4:folge_3", ablauf_id: "neue_baustelle",
        name: "Neue Baustelle", nr: 3, anzahl: 3, titel: "Material für die erste Woche bereitstellen", funktion_id: "lager", funktion: "Lager & Material", frist: "2026-12-11",
        naechster: null },
    ],
    schritte_gelesen: true,
    auftraege: [
      { id: "tba-aaaaaaaa-0001", titel: "Winterreifen für drei Transporter bestellen", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-11T10:00:00Z", empfang: null },
      { id: "tba-bbbbbbbb-0002", titel: "Ladungssicherung nachkaufen", funktion: "Lager & Material", als: "vertretung", frist: "2026-12-12T10:00:00Z", empfang: { art: "uebernommen", von_mir: true } },
    ],
    signale: [{ typ: "fahrzeug_bedarf", funktion_id: "fp", funktion: "Fuhrpark" }, { typ: "bestand_niedrig", funktion_id: "lager", funktion: "Lager & Material" }],
    vertretung: vertretung([{ funktion_id: "lager", funktion: "Lager & Material", datum: H, rang: 1, titular: "Lena Lager" }, { funktion_id: "lager", funktion: "Lager & Material", datum: "2026-12-10", rang: 1, titular: "Lena Lager" }],
      [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Quentin Qualität", heute: false }]),
  },
  material: {
    heute: H,
    funktionen: [{ funktion_id: "vw", name: "Verwaltung", als: "vertretung" }],
    schritte: [{ kette_id: "funktion_folge:akte:b1", aufgabe_id: "kette:funktion_folge:akte:b1:folge_1", ablauf_id: "akte", name: "Personalakte", nr: 1, anzahl: 2,
      titel: "Akte anlegen", funktion_id: "vw", funktion: "Verwaltung", frist: "2026-12-09", naechster: { nr: 2, funktion_id: "fp", name: "Fuhrpark" } }],
    schritte_gelesen: true,
    auftraege: [{ id: "tba-cccccccc-0003", titel: "Unterlagen für die Prüfung nachreichen", funktion: "Verwaltung", als: "vertretung", frist: "2026-12-10T10:00:00Z", empfang: null }],
    signale: [],
    vertretung: vertretung([{ funktion_id: "vw", funktion: "Verwaltung", datum: H, rang: 1, titular: "Vera Verwaltung" }], []),
  },
  leer: { heute: H, funktionen: [], ...leer },
  ruhe: { heute: H, funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }], ...leer },
  vertretung: { heute: H, funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }], ...leer,
    vertretung: vertretung([{ funktion_id: "vw", funktion: "Verwaltung", datum: "2026-12-11", rang: 2, titular: "Vera Verwaltung" }],
      [{ funktion_id: "fp", funktion: "Fuhrpark", rang: 1, name: "Quentin Qualität", heute: true }]) },
  eins: { heute: H, funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }], ...leer,
    auftraege: [{ id: "tba-dddddddd-0004", titel: "TÜV-Termin für den Kipper vereinbaren", funktion: "Fuhrpark", als: "haupt", frist: "2026-12-10T10:00:00Z", empfang: null }] },
  fehler: { fehler: "Keine Berechtigung", code: "42501" },
  schritteFehlen: { heute: H, funktionen: [{ funktion_id: "fp", name: "Fuhrpark", als: "haupt" }], ...leer, schritte_gelesen: false },
};
