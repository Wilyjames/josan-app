// MESURE (Z1, 13.12.2026) — la mesure inventée des bancs et de la scène de captures (zwilling:messung_alles_1213).
// DONNÉES INVENTÉES : aucun nom, aucun montant.
const Q = (basis, faelle, extra = {}) => ({ basis, faelle, seit: "2026-12-01", ...extra });
export const MESSUNG = {
  gelesen: true, seit: "2026-12-13T08:00:00Z",
  quellen: {
    datenqualitaet: Q(40, [{ id: "dq:2026-51", text: "KW 51: 2 Planzeilen mit Namen ohne Personen-ID", seit: "2026-12-10T08:00:00Z", tag: "2026-12-14" }]),
    lexoffice: Q(12, [{ id: "lx:1", text: "Tankbeleg an Lexoffice: Übertragung fehlgeschlagen (3 Versuche)", seit: "2026-12-11T08:00:00Z" }]),
    diagnose: Q(5, [{ id: "d1", text: "Wiederholter Fehler: 3× in 7 Tagen", seit: "2026-12-12" }]),
    au_3t: Q(4, [{ id: "a1", text: "Abwesenheit ohne AU-Bescheinigung seit 5 Tagen", seit: "2026-12-08" }], { fakten: { abwesenheiten_28t: 3, tage_28t: 14 } }),
    vorschuss: Q(2, [{ id: "v1", text: "Vorschuss-Antrag", seit: "2026-12-12T08:00:00Z" }]),
    schaden: Q(4, []),
    unfall: Q(0, []),
    unfall_ursache: Q(2, [{ id: "n1", text: "Ursache eines Arbeitsunfalls noch nicht bewertet", seit: "2026-12-01T08:00:00Z" }]),
    miete: Q(3, [{ id: "m1", text: "Mietmaterial seit 2 Tagen überfällig · Bauzaun", seit: "2026-12-11" }], { stand_quelle: "2026-12-10T15:20:00Z" }),
    anpassung: Q(3, [{ id: "plan:aa", text: "Planänderung · KW 50", seit: "2026-12-08T08:00:00Z", geste: "belegung_angepasst", ref: "aa" },
      { id: "plan:bb", text: "Planänderung · KW 51", seit: "2026-12-13T07:00:00Z", geste: "belegung_angepasst", ref: "bb" }]),
    leer: Q(2, [{ id: "l1", text: "Haus Nord · KW 49: 7 Nächte bezahlt ohne Belegung", seit: "2026-11-30" }], { stand_quelle: "2026-12-13T06:40:00Z" }),
    fahrt_person: Q(4, []),
    wirtschaft: Q(2, [{ id: "w1", text: "A7 Nord · noch nie geprüft", seit: null, geste: "wirtschaft_geprueft", ref: "p1" },
      { id: "w2", text: "B3 Süd", seit: "2026-12-11T08:00:00Z", geste: "wirtschaft_geprueft", ref: "p2" }], { stand_quelle: "2026-12-12T13:05:00Z" }),
    notenpunkte: Q(6, [
      { id: "note:tb:1", text: "Person A (erfunden): Tankbeleg fehlt seit 9 Tagen · noch nicht in der Notation", seit: "2026-12-06T08:00:00Z", geste: "notation", ref: "tb:a1" },
      { id: "note:pv:1", text: "Pünktlichkeit: Vorschlag offen (in der Notation entscheiden)", seit: "2026-12-12T08:00:00Z", geste: "notation", ref: "pv:1" }]),
  },
  lokal: {
    ausser_lv: { basis: 2, faelle: [{ id: "ohne-lv:p1:150", text: "A7 Nord · Funktion 150: 12 h ohne LV-Position", stunden: 12 }] },
    schalter_fiche: { basis: 900, faelle: [] },
  },
};

