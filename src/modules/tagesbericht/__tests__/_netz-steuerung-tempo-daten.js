// ============================================================
//  NETZ · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé client zwilling:steuerung_tempo_1204) — les données des bancs AUS.
//  Le petit verlauf de netz-steuerung.test.jsx (une étape ouverte, une fermeture simulée), deux versions. DONNÉES INVENTÉES.
// ============================================================
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";

export const M = [
  { id: "arbeitsunfall", name: "Arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", titel: "Aufnehmen" }, { nr: 2, funktion_id: "verwaltung", titel: "Melden" }] },
  { id: "lohn_monat", name: "Monatsabschluss", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Abschluss" }] },
  { id: "rechnung_folge", name: "Rechnung", schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Mahnen" }] },
];
export const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "verwaltung", name: "Verwaltung" }];
const VG = "00000000-0000-4000-8000-000000000101";
export const VERLAUF = Object.freeze({
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: 0 })) })),
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null, "ablauf:lohn_monat": "paie",
    "schritt:lohn_monat#1": "paie", "ablauf:rechnung_folge": "kunde", "schritt:rechnung_folge#1": "kunde", "signal:glocke:arbeitsunfall": null },
  stand: "0123456789abcdef0123456789abcdef",
  feiertage: [], funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: ["2026-11-04"], ohne_vertretung: [] }],
  gf_anzahl: 1, vorschlaege: [], dossiers: [],
  vorgaenge: [{ id: VG, ablauf_id: "arbeitsunfall", nr: 1, anlass: "d1", herkunft: "dossier", funktion_id: "einsatzleitung",
    frist: "2026-11-03", eroeffnet_am: "2026-11-03T08:00:00Z", stand: "offen" },
  { id: "00000000-0000-4000-8000-000000000102", ablauf_id: "rechnung_folge", nr: 1, anlass: "d2", herkunft: "dossier", funktion_id: "verwaltung",
    frist: "2026-10-20", eroeffnet_am: "2026-10-15T08:00:00Z", stand: "offen" }],
  aktionen: [{ id: "a1", schluessel: `sim:schliessen:vorgang:${VG}`, aktion: "schliessen", vorgang_id: VG, ablauf_id: "arbeitsunfall", nr: 1,
    grund: "erledigt", stufe: 1, zustand: "simuliert", erstellt_am: "2026-11-04T08:00:00Z" }],
});
export const VERSIONEN = Object.freeze({ version: 4, mit_momentaufnahme: true, liste: [
  { version: 4, art: "anwenden", grund: "Test B", geaendert_am: "2026-11-29T10:00:00Z", von_ich: true, stufen: [] },
  { version: 3, art: "ausgangslage", grund: null, geaendert_am: "2026-11-28T10:00:00Z", von_ich: false, von_rolle: "chefin", stufen: [] }] });
export const TEMPO_SCHALTER = "zwilling:steuerung_tempo_1204";
/** Les formes d'AUS : clé absente, « aus », « AN » (seul « an » allume), et sans carte. */
export const AUS_KARTEN = Object.freeze([{}, { [TEMPO_SCHALTER]: "aus" }, { [TEMPO_SCHALTER]: "AN" }, null]);
export const FIXTURE = "src/modules/tagesbericht/__tests__/fixtures/netz-steuerung-tempo-1204-aus.json";
