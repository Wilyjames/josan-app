// M9 (01.12) — les données INVENTÉES des bancs client du Leitstand (netz-leitstand.test.jsx, netz-leitstand-laden.test.jsx).
export const F = [{ id: "disposition_el", name: "Disposition" }, { id: "fuhrpark_pruefen", name: "Fuhrpark prüfen" },
  { id: "verwaltung_akte", name: "Akte führen" }, { id: "akte_ohne_traeger", name: "Akte ohne Träger" }];
export const M = [
  { id: "planung", name: "Planung", version: 1, schritte: [{ nr: 1, funktion_id: "disposition_el", titel: "Planen", frist_werktage: 2 },
    { nr: 2, funktion_id: "fuhrpark_pruefen", titel: "Prüfen", frist_werktage: 2 }] },
  { id: "fuhrpark_check", name: "Fuhrpark-Check", version: 1, schritte: [{ nr: 1, funktion_id: "fuhrpark_pruefen", titel: "Prüfen", frist_werktage: 1 },
    { nr: 2, funktion_id: "verwaltung_akte", titel: "Ablegen", frist_werktage: 2 }] },
];
export const V = [{ id: "11111111-1111-4111-8111-111111111111", tun: "starten", ablauf_id: "planung", nr: null, anlass: "planung:p1",
  quelle: "glocke:planung", draht_id: null, stufe: 1, erstellt_am: "2026-12-01T08:15:00Z" }];
export const P = { heute: "2026-12-01", ich: { name: "GF", drole: "chefin" }, repo: {}, gesten: {}, stamm: {},
  start: { modelle: M, funktionen: F, laufend: [] } };
const z = (laufend, m = {}) => ({ laufend, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0, ...m });
/** Une réponse de netz_leitstand pour la GF (même forme que le serveur, 20261201002000). */
export const GF = {
  stichtag: "2026-12-01", profil: "gf", abteilungen: [], gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 1, orange: 1, rot: 2,
    funktionen: [{ funktion_id: "akte_ohne_traeger", abteilung: "verwaltung", farbe: "rot", ...z(1, { kein_traeger: 1 }) },
      { funktion_id: "disposition_el", abteilung: "einsatzleiter", farbe: "orange", ...z(1, { verspaetet: 1 }) },
      { funktion_id: "fuhrpark_pruefen", abteilung: "fuhrpark", farbe: "gruen", ...z(1) },
      { funktion_id: "verwaltung_akte", abteilung: "verwaltung", farbe: "rot", ...z(1, { wartet_mensch: 1 }) }],
    laeufe: [
      { dossier: "funktion_folge:akte:c1", ablauf_id: "akte", nr: 1, funktion_id: "akte_ohne_traeger", abteilung: "verwaltung", motiv: "kein_traeger", farbe: "rot", frist: "2026-12-04" },
      { dossier: "funktion_folge:fuhrpark_check:b1", ablauf_id: "fuhrpark_check", nr: 2, funktion_id: "verwaltung_akte", abteilung: "verwaltung", motiv: "wartet_mensch", farbe: "rot", frist: null },
      { dossier: "funktion_folge:planung:a1", ablauf_id: "planung", nr: 1, funktion_id: "disposition_el", abteilung: "einsatzleiter", motiv: "verspaetet", farbe: "orange", frist: "2026-11-30" },
      { dossier: "funktion_folge:planung:a2", ablauf_id: "planung", nr: 2, funktion_id: "fuhrpark_pruefen", abteilung: "fuhrpark", motiv: null, farbe: "gruen", frist: "2026-12-03" }] },
  blockaden: {
    schritte: [{ ablauf_id: "akte", nr: 1, funktion_id: "akte_ohne_traeger", ...z(1, { kein_traeger: 1 }) },
      { ablauf_id: "fuhrpark_check", nr: 2, funktion_id: "verwaltung_akte", ...z(1, { wartet_mensch: 1 }) },
      { ablauf_id: "planung", nr: 1, funktion_id: "disposition_el", ...z(1, { verspaetet: 1 }) }],
    ablaeufe: [{ ablauf_id: "akte", ...z(1, { kein_traeger: 1 }) }, { ablauf_id: "fuhrpark_check", ...z(1, { wartet_mensch: 1 }) },
      { ablauf_id: "planung", ...z(2, { verspaetet: 1 }) }],
    funktionen: [],
    abteilungen: [{ abteilung: "einsatzleiter", ...z(1, { verspaetet: 1 }) }, { abteilung: "fuhrpark", ...z(1) },
      { abteilung: "verwaltung", ...z(2, { kein_traeger: 1, wartet_mensch: 1 }) }],
    betrieb: z(4, { verspaetet: 1, kein_traeger: 1, wartet_mensch: 1 }) },
  masse: { fenster_tage: 90,
    schritte: [{ ablauf_id: "fuhrpark_check", nr: 1, funktion_id: "fuhrpark_pruefen", n: 2, mittel_werktage: 0.5, frist_werktage: 1, mit_frist: 2, im_soll: 2 },
      { ablauf_id: "planung", nr: 1, funktion_id: "disposition_el", n: 1, mittel_werktage: 3, frist_werktage: 2, mit_frist: 1, im_soll: 0 }],
    funktionen: [{ funktion_id: "disposition_el", n: 1, mittel_werktage: 3, mit_frist: 1, im_soll: 0 },
      { funktion_id: "fuhrpark_pruefen", n: 2, mittel_werktage: 0.5, mit_frist: 2, im_soll: 2 }],
    im_soll_anteil: 0.667,
    engpaesse: [{ funktion_id: "akte_ohne_traeger", blockiert: 1, verspaetet: 0, laufend: 1 }, { funktion_id: "verwaltung_akte", blockiert: 1, verspaetet: 0, laufend: 1 },
      { funktion_id: "disposition_el", blockiert: 0, verspaetet: 1, laufend: 1 }],
    signale: { offen: 1, angenommen: 1, verworfen: 1, automatisch_geschlossen: 1 } },
};
