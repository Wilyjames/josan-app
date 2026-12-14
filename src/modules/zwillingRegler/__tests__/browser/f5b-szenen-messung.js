// Z1 · F5b tour 2 (13.12.2026) — scènes du groupe « messung » (module 11) : verlauf / speicher (rückgängig machen),
// diagnose (Vorhersage gegen Ist), ziele (Ist gemessen). Données INVENTÉES, aucune personne réelle, aucun montant.
// Chaque entrée : { el } ou { rechne, daten, ueber } — voir f5b-szenen.js.
import { createElement as h } from "react";
import { speicherBefund } from "../../verhalten/gedaechtnisZwilling.js";
import { VerlaufZwillingPanel } from "../../verhalten/GedaechtnisZwilling.jsx";
import DiagnoseZwillingPanel from "../../verhalten/DiagnoseZwilling.jsx";
import { zieleIstBefund } from "../../verhalten/zieleZwilling.js";
import { vorhersageIstBefund } from "../../verhalten/vorhersageZwilling.js";
import { VL, LN_STATE, DIAG } from "./f5b-szenen-gedaechtnis.js";

const leer = async () => ({ ok: true, text: "Erledigt (Szene)." });
const JETZT = Date.parse("2026-12-13T16:30:00Z");
export const HEUTE_M = "2026-12-13";

// ---------- verlauf : rückgängig machen ----------
const ev = (id, ts, aktion, akteur, ref, x = {}) => ({ id, ts, aktion, akteur, rolle: "chefin", domaene: "verwaltung", ref, ...x });
export const VL_M = [
  ...VL,
  ev("r1", "2026-12-11T10:02:00Z", "dokument_geloescht", "Anna Beispiel", "dok-41", { domaene: "verwaltung" }),
  ev("r2", "2026-12-09T08:15:00Z", "akte_geloescht", "Bero Probe", "akte-7"),
  ev("r3", "2026-12-12T09:40:00Z", "entscheidung_geschlossen", "Carl Muster", "fakt-plan-12", { domaene: "koordination" }),
  ev("r4", "2026-12-12T11:05:00Z", "entscheidung_vertagt", "Carl Muster", "fakt-ln-3", { domaene: "koordination" }),
  ev("r5", "2026-12-08T13:20:00Z", "entscheidung_geschlossen", "Dora Test", "fakt-qm-9", { domaene: "koordination" }),
];
export const RUECKWEG_QUELLEN = {
  papierkorb: [
    { id: "pk1", domaene: "dokumente", eintrag_id: "dok-41", titel: "Angebot Baustelle Nord (erfunden)", entfernt_am: "2026-12-11T10:02:01Z", wiederhergestellt_am: null },
    { id: "pk2", domaene: "akten", eintrag_id: "akte-7", titel: "Akte Probe (erfunden)", entfernt_am: "2026-12-09T08:15:02Z", wiederhergestellt_am: "2026-12-10T07:00:00Z" },
  ],
  register: { entscheidungen: [{ id: "fakt-plan-12", grund: "Plan bestätigt" }], entscheidungAufschuebe: [{ id: "fakt-ln-3", lfd: "fakt-ln-3|vertagt|2026-12-18", art: "vertagt", bis: "2026-12-18" }] },
  dossiers: [{ id: "d1", faktId: "fakt-qm-9" }],
};
const RUECKWEG = { quellen: RUECKWEG_QUELLEN, darf: { lesen: true, papierkorb: true, entscheidung: true }, tueren: { wiederherstellen: leer, entscheidungZurueck: leer }, fragen: async () => true };

// ---------- diagnose : Vorhersage gegen Ist ----------
const PB = ["Baustelle Nord", "Baustelle West an der Autobahnausfahrt"];
const pw = (monday, tag, statusVon) => ({ tag, monday, blocks: PB.map((bst, bi) => ({ titles: Array(7).fill(bst),
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d < 5 ? "07:00-15:30" : "", status: d < 5 ? statusVon(bi, d) : "" })),
  pers: [0, 1].slice(0, bi + 1).map((pi) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d < 5 ? { gemeldet: ["Anna Beispiel", "Bero Probe"][pi] } : {})) })) })) });
const ok = () => "Erfolgreich";
export const V_WEEKS = [
  pw("2026-11-16", "16.11-22.11.26", ok),
  pw("2026-11-23", "23.11-29.11.26", (bi, d) => (bi === 1 && d >= 3 ? "Storniert" : "Erfolgreich")),
  pw("2026-11-30", "30.11-06.12.26", (bi, d) => (bi === 0 && d === 4 ? "" : "Erfolgreich")),
  pw("2026-12-07", "07.12-13.12.26", ok),
  pw("2026-12-14", "14.12-20.12.26", () => ""),
];
export const V_GESPEICHERT = { v: 1, wochen: [
  { montag: "2026-11-16", stunden: 118, schichten: 15, am: "2026-11-16T07:30:00Z", wer: "Anna Beispiel" },
  { montag: "2026-11-23", stunden: 120, schichten: 15, am: "2026-11-23T07:10:00Z", wer: "Anna Beispiel" },
  { montag: "2026-11-30", stunden: 120, schichten: 15, am: "2026-11-30T07:05:00Z", wer: "Anna Beispiel" },
  { montag: "2026-12-07", stunden: 120, schichten: 15, am: "2026-12-07T06:50:00Z", wer: "Anna Beispiel" },
] };

// ---------- ziele : Ist gemessen ----------
const zl = (id, titel, periode, datum, rolle, status, x = {}) => ({ id, titel, periode, datum, rolle, status, ...x });
export const ZIELE_M = [
  zl("z1", "Alle Schichten der Woche zwei Tage vorher bestätigt", "woche", "2026-12-07", "einsatzleiter", "erreicht"),
  zl("z2", "TÜV-Termine der Woche eingeplant", "woche", "2026-12-08", "fuhrpark", "offen"),
  zl("z3", "LN der Vorwoche vollständig", "tag", "2026-12-10", "lnb", "offen"),
  zl("z4", "Nichtkonformitäten der Woche abgeschlossen", "woche", "2026-12-14", "qm", "offen"),
  zl("z5", "Sicherheitsunterweisung gelesen", "woche", "2026-12-07", null, "offen", { an: "ma:m1", anName: "Anna Beispiel" }),
  zl("z6", "Rückgaben der Baustelle Süd gebucht", "tag", "2026-12-11", "material", "gemeldet"),
];
const td = (id, rolle, deadline, status, erledigtAm = null) => ({ id, besitzerRolle: rolle, deadline, status, erledigtAm, titel: `Aufgabe ${id}` });
export const TODOS_M = [
  td("t1", "einsatzleiter", "2026-12-08", "erledigt", "2026-12-08T09:00:00Z"),
  td("t2", "einsatzleiter", "2026-12-09", "erledigt", "2026-12-11T10:00:00Z"),
  td("t3", "einsatzleiter", "2026-12-10", "in_arbeit"),
  td("t4", "fuhrpark", "2026-12-09", "erledigt", "2026-12-09T08:00:00Z"),
  td("t5", "fuhrpark", "2026-12-11", "geprueft", "2026-12-10T15:00:00Z"),
  td("t6", "lnb", "2026-12-10", "offen"),
  td("t7", "qm", "2026-12-16", "offen"),
];

export const SZENEN_MESSUNG = {
  verlauf: [{ el: h(VerlaufZwillingPanel, { an: true, eintraege: VL_M, nachspielen: () => {}, rueckweg: RUECKWEG }) }],
  speicher: [{ rechne: speicherBefund, daten: { lnState: LN_STATE }, ueber: "Zwilling · Belege vor der Freigabe" }],
  diagnose: [
    { el: h(DiagnoseZwillingPanel, { an: true, ...DIAG, jetzt: JETZT, vorhersage: { heute: HEUTE_M, quellen: { vorhersagen: V_GESPEICHERT, weeks: V_WEEKS }, tueren: { festhalten: leer } } }) },
    { rechne: vorhersageIstBefund, daten: { vorhersagen: [], weeks: V_WEEKS, heute: HEUTE_M, festhalten: leer }, ueber: "Zwilling · Vorhersage gegen Ist" },
  ],
  ziele: [
    { rechne: zieleIstBefund, daten: { ziele: ZIELE_M, todos: TODOS_M, gelesen: true, jetzt: new Date(JETZT) }, ueber: "Zwilling · Ziele mit Ist" },
    { rechne: zieleIstBefund, daten: { ziele: ZIELE_M, todos: [], gelesen: false, jetzt: new Date(JETZT) }, ueber: "Zwilling · Ziele mit Ist" },
  ],
};
