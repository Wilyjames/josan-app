// S1-FRAGEN · le monde inventé de la Kommunikation : fils des Baustellen (heure, auteur), Postfächer des Abteilungen, réponses aux Schichten (state:conf2).
const m = (ts, von, rolle = "") => ({ ts, von, rolle, text: "GEHEIM: Text einer Nachricht" });
export const quellen = () => ({
  bauChat: [
    { baustelle: "Bahnhof Muster", weekTag: "KW51", nachrichten: [m("2026-12-14T08:00:00Z", "Max Muster"), m("2026-12-15T08:00:00Z", "Max Muster"), m("2026-12-15T09:00:00Z", "planung@beispiel.invalid", "einsatzleiter"), m("2026-12-16T07:30:00Z", "Max Muster")] },
    { baustelle: "Gleis Beispiel", weekTag: "KW51", nachrichten: [m("2026-12-15T21:00:00Z", "Beispiel Ben")] },
  ],
  planWa: {}, aushang: null,   // S2 25.12 : Versand per WhatsApp und Schwarzes Brett, hier leer
  maNachrichten: [],   // Z0 24.12 : die Mitarbeiter-Nachrichten, hier keine ungelesen
  chatFaeden: { abteilungen: ["lohn", "verwaltung"], faeden: [
    { konvId: "a_lohn_1", abteilungId: "lohn", abteilung: "Lohnbuchhaltung", wer: "Max Muster", maId: "m1", letzteTs: "2026-12-16T05:00:00.000Z", vomBuero: false, letzterText: "GEHEIM" },
    { konvId: "a_verw_1", abteilungId: "verwaltung", abteilung: "Verwaltung", wer: "Beispiel Ben", maId: "m2", letzteTs: "2026-12-13T08:00:00.000Z", vomBuero: false },
    { konvId: "a_verw_2", abteilungId: "verwaltung", abteilung: "Verwaltung", wer: "Anna Musterfrau", maId: "m3", letzteTs: "2026-12-13T08:00:00.000Z", vomBuero: true },
    { konvId: "a_verw_3", abteilungId: "verwaltung", abteilung: "Verwaltung", wer: "GEHEIM Archiv", maId: "m4", letzteTs: "2026-12-01T08:00:00.000Z", vomBuero: false, archiviert: true },
  ] },
  maVerfuegbar: { m3: { "2026-12-16": "nein", "2026-12-17": "ja", "2026-12-22": "nein" } },
  bestStand: { conf: {}, conf2: {
    "KW51_max muster": { schichten: { "b0:t2:p0": { st: "bestaetigt", v: "a", aktuelleVersion: "b", ts: "2026-12-12T08:00:00Z" }, "b1:t3:p1": { st: "bestaetigt", ts: "2026-12-12T08:00:00Z" } } },
    "KW51_beispiel ben": { schichten: { "b1:t0:p0": { st: "bestaetigt", v: "a", aktuelleVersion: "b" }, "b1:t4:p0": { st: "bestaetigt", v: "a", aktuelleVersion: "b" } } },
  } },
});
