// Z1 · F5b M11 (13.12.2026) — scènes du groupe « app » (écrans d'App.jsx : plan, antr, finanzen, bilanz, cockpit).
// Données INVENTÉES, aucune personne réelle, aucun montant de Vorschuss. Chaque entrée : { rechne, daten, ueber }.
import { createElement as h } from "react";
import { abdeckungBefund, antrBefund, verhindertBefund, ausfallBefund } from "../../verhalten/appZwilling.js";
import ErsatzNachWirkung from "../../verhalten/ErsatzNachWirkung.jsx";
import WaErinnerung from "../../verhalten/WaErinnerung.jsx";
import { wirtschaftBefund } from "../../verhalten/geldZwilling.js";
import { kettenBefund } from "../../verhalten/leitungZwilling.js";
import { planAblaufBefund, planAuffaelligBefund } from "../../verhalten/planZwilling.js";

const HEUTE = "2026-12-13";
const LANG = "Baustelle West an der Autobahnausfahrt mit langem Namen";

// plan — la prévision par KW (forme de abdeckung4Wochen)
const kw = (n, x = {}) => ({ kw: n, isoJahr: n < 10 ? 2027 : 2026, bedarf: 42, kapazitaet: 42, defizit: 0, funktionen: [], unsicher: 0, ...x });
const ABDECKUNG = { stand: "teilweise", fehlend: ["verf"], wochen: [
  kw(51), kw(52, { bedarf: 38, kapazitaet: 29, defizit: 9, funktionen: [{ funktion: "100 SiPo", defizit: 5 }, { funktion: "200 HIB", defizit: 3 }, { funktion: "300 SAS", defizit: 1 }] }),
  kw(53, { bedarf: 30, kapazitaet: 26, defizit: 4, funktionen: [{ funktion: "100 SiPo", defizit: 4 }] }), kw(1, { unsicher: 6 }),
] };

// antr — un plan de deux semaines, cinq demandes
const TAG = "14.12-20.12.26";
const woche = (tag, monday, schichten) => ({ tag, monday, blocks: schichten.map(([d, bst, wer, z]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? "07:00-15:00" : "", ...(i === d && z ? { z } : {}) })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id } : {})) })),
})) });
const WEEKS = [
  woche("07.12-13.12.26", "2026-12-07", [[2, "Baustelle Nord", [["Carl Muster", "m3"]]]]),
  woche(TAG, "2026-12-14", [[1, "Baustelle Nord", [["Anna Beispiel", "m1"]]], [3, LANG, [["Bero Probe", "m2"]], { einweisung: { pflicht: true, status: "zu_tun" } }], [4, "Baustelle Süd", [["Anna Beispiel", "m1"]]]]),
];
const MA = [{ id: "m1", name: "Anna Beispiel" }, { id: "m2", name: "Bero Probe" }, { id: "m3", name: "Carl Muster", funktionen: ["100 SiPo"] }, { id: "m4", name: "Dora Test", funktionen: ["200 HIB"] }, { id: "m5", name: "Emil Versuch", funktionen: ["100 SiPo"] }];
const ref = (block, tag, datum, baustelle) => ({ weekTag: TAG, block, tag, pi: 0, datum, baustelle, uhrzeit: "07:00-15:00" });
const T = (id, von, vonId, ziel, r) => ({ id, typ: "tausch", status: "kollege", mitarbeiterId: vonId, name: von, zielMitarbeiterId: ziel, schichtRef: r });
const ANTR = {
  antraege: [
    T("t1", "Anna Beispiel", "m1", "m3", ref(0, 1, "2026-12-15", "Baustelle Nord")), T("t2", "Anna Beispiel", "m1", "m4", ref(0, 1, "2026-12-15", "Baustelle Nord")),
    T("t3", "Bero Probe", "m2", "m3", ref(1, 3, "2026-12-17", LANG)), T("t4", "Anna Beispiel", "m1", "m5", ref(2, 4, "2026-12-18", "Baustelle Süd")),
    { id: "v1", typ: "vorschuss", status: "beantragt", mitarbeiterId: "m2", name: "Bero Probe", createdAt: "2026-12-11T09:00:00Z" },
  ],
  weeks: WEEKS, mitarbeiter: MA, funktionenVon: (m) => m.funktionen || [], drole: "einsatzleiter",
  pruefe: (maId) => (maId === "m5" ? { planbar: false, gruende: [{ typName: "Prüfungsschein SiPo", ablaufAm: "2026-12-01" }] } : { planbar: true, gruende: [] }),
};

// finanzen — les lignes de la Rentabilität (même forme que la scène rentab du groupe geld)
const tage = (bs, von, n) => Array.from({ length: n }, (_, i) => { const d = new Date(`${von}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i); return { baustelle: bs, datum: d.toISOString().slice(0, 10), zaehlt: true }; });
const EIN = [...tage("Baustelle Nord", "2026-12-01", 10), ...tage("Baustelle Nord", "2026-12-15", 12), ...tage(LANG, "2026-12-01", 10), ...tage(LANG, "2026-12-15", 8), ...tage("Baustelle Süd", "2026-12-01", 10), ...tage("Baustelle Süd", "2026-12-16", 3)];
const RZ = [
  { baustelle: "Baustelle Nord", erloes: 18400, kosten: 14200, kostenJeTag: { "2026-12-05": 14200 } },
  { baustelle: LANG, erloes: 9100, kosten: 11300, kostenJeTag: { "2026-12-05": 11300 } },
  { baustelle: "Baustelle Süd", erloes: 0, kosten: 2600, erloesFehlt: true, kostenJeTag: { "": 2600 } },
];

// bilanz — la semaine du 07.12 : cinq faits fermés par un geste
const S = (sid, iso, stunden, baustelle, von = "07:00") => ({ sid, iso, stunden, baustelle, e: { von } });
const f = (regel, sid, text, zeit) => ({ id: `${regel}:${sid}`, regel, text, aktion: "Fall gelöst", wer: "Einsatzleitung", zeit });
const BILANZ = { stand: "offen", zeitraum: { von: "2026-12-07", bis: HEUTE }, verschwunden: { gelesen: true, liste: [{ id: "x:1" }, { id: "x:2" }] }, angenommen: { gelesen: true, liste: [
  f("bestaetigungOffen", "s1", "Schicht nicht bestätigt", "2026-12-08T09:00:00Z"), f("ersatzFehlt", "s2", "Ersatz fehlt nach Absage", "2026-12-09T15:00:00Z"),
  f("nachweisAbgelaufen", "s3", "Nachweis läuft vor der Schicht ab", "2026-12-10T08:00:00Z"), f("tauschOffen", "s4", "Schichttausch wartet auf Entscheidung", "2026-12-12T09:00:00Z"),
  f("lnFehlt", "gesamt", "Leistungsnachweis fehlt", "2026-12-11T10:00:00Z"),
] } };
const EIN_B = [S("s1", "2026-12-10", 8, "Baustelle Nord"), S("s2", "2026-12-11", 10.5, LANG, "06:00"), S("s3", "2026-12-12", 8, "Baustelle Süd"), S("s4", "2026-12-11", 6, "Baustelle Nord")];

// cockpit — une semaine passée en partie
const KW_WOCHE = woche("07.12-13.12.26", "2026-12-07", [[0, "Baustelle Nord", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]]], [1, LANG, [["Carl Muster", "m3"]]], [2, "Baustelle Süd", [["Dora Test", "m4"]]]]);

// plan / cockpit — Ersatz nach Wirkung : la réponse du serveur (forme de ersatzNachWirkung.js), déjà lue
const AUSFALL = [{ zelle: { tag: TAG, block: 1, tagnr: 3, pi: 0 }, datum: "2026-12-17", baustelle: LANG, funktion: "100 SiPo" }, { zelle: { tag: TAG, block: 2, tagnr: 4, pi: 0 }, datum: "2026-12-18", baustelle: "Baustelle Süd", funktion: "100 SiPo" }];
const ERSATZ = { optionen: [
  { rang: 1, name: "Carl Muster", text: "Übernimmt die Schicht (8 Std.) · keine andere Schicht wird verschoben · Woche danach 16 Std. in 2 Einsätzen" },
  { rang: 2, name: "Emil Versuch", text: "Übernimmt die Schicht (8 Std.) · keine andere Schicht wird verschoben · Woche danach 24 Std. in 3 Einsätzen" },
  { rang: 3, name: "Dora Test", text: "Übernimmt die Schicht (8 Std.) · keine andere Schicht wird verschoben · Woche danach 32 Std. in 4 Einsätzen" },
], grund: null, weitere: 2, ausgeschlossen: { eingeplant: 3, abwesend: 1 } };
const ERSATZ_SZENE = [{ rechne: ausfallBefund, daten: { zellen: AUSFALL }, ueber: "Zwilling · Ausfälle" }, { el: h(ErsatzNachWirkung, { an: true, zelle: AUSFALL[0].zelle, start: ERSATZ }) }, { el: h(ErsatzNachWirkung, { an: true, zelle: AUSFALL[1].zelle, start: { optionen: [], grund: "niemand_frei", weitere: 0, ausgeschlossen: { eingeplant: 5 } } }) }];

// wa — « Wann erinnern? » (WaErinnerung.jsx, HF3 annexe 5) : habitude de deux semaines passées
const WA_CONF2 = {}, WA_STATE = {};
for (const [tag, gesendet] of [["30.11-06.12.26", "2026-11-30T08:00:00Z"], ["23.11-29.11.26", "2026-11-23T08:00:00Z"]]) {
  const plus = (std) => new Date(new Date(gesendet).getTime() + std * 3600000).toISOString();
  WA_CONF2[`${tag}_anna beispiel`] = { schichten: { "b0:t1:p0": { st: "bestaetigt", ts: plus(30) } } }; WA_STATE[`${tag}_anna beispiel`] = gesendet;
  WA_CONF2[`${tag}_bero probe`] = { schichten: { "b0:t1:p1": { st: "bestaetigt", ts: plus(2) } } }; WA_STATE[`${tag}_bero probe`] = gesendet;
}
const wE = (id, name, tag, von = "07:00") => ({ id, name, tag, von, uhrzeit: `${von}-15:00`, baustelle: "Baustelle Nord" });
const WA_EINS = [wE("a1", "Anna Beispiel", 3), wE("b1", "Bero Probe", 4), wE("c1", "Carl Muster", 3, "06:00"), wE("d1", "Dora Test", 1)];

// plan — Ablauf der nächsten Woche (KW 52 ab Mo 21.12.) et Gewohnheit des 8 semaines (planZwilling.js)
const plusT = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const tagV = (mo) => { const so = plusT(mo, 6); return `${mo.slice(8, 10)}.${mo.slice(5, 7)}-${so.slice(8, 10)}.${so.slice(5, 7)}.${so.slice(2, 4)}`; };
const wocheP = (mo, schichten) => ({ tag: tagV(mo), monday: mo, blocks: schichten.map(([d, bst, wer, uhr = "07:00-15:00"]) => ({
  titles: Array.from({ length: 7 }, (_, i) => (i === d ? bst : "")),
  days: Array.from({ length: 7 }, (_, i) => ({ status: i === d ? "Erfolgreich" : "", uhrzeit: i === d ? uhr : "" })),
  pers: wer.map(([n, id]) => ({ perDay: Array.from({ length: 7 }, (_, i) => (i === d ? { funktion: "100 SiPo", gemeldet: n, abgerechnet: "", maId: id || "" } : {})) })),
})) });
const MO52 = "2026-12-21";
const NAECHSTE = wocheP(MO52, [[0, "Baustelle Nord", [["Anna Beispiel", "m1"], ["Carl Muster", "m3"]]], [1, LANG, [["Bero Probe", "m2"], ["", ""]]], [2, "Baustelle Süd", [["Dora Test", "m4"], ["", ""]]], [3, "Baustelle Nord", [["Emil Versuch", "m5"]]]]);
const WA52 = { [`${NAECHSTE.tag}_anna beispiel`]: "2026-12-15T08:00:00Z", [`${NAECHSTE.tag}_carl muster`]: "2026-12-15T08:00:00Z", [`${NAECHSTE.tag}_bero probe`]: "2026-12-16T07:00:00Z", [`${NAECHSTE.tag}_dora test`]: "2026-12-15T08:00:00Z" };
const ST52 = new Map([[`${NAECHSTE.tag}_0_0_0`, { st: "offen" }], [`${NAECHSTE.tag}_0_0_1`, { st: "bestaetigt" }], [`${NAECHSTE.tag}_1_1_0`, { st: "offen" }], [`${NAECHSTE.tag}_2_2_0`, { st: "abgelehnt" }], [`${NAECHSTE.tag}_3_3_0`, { st: "offen" }]]);
const FERTIG = wocheP(MO52, [[0, "Baustelle Nord", [["Anna Beispiel", "m1"]]]]);
const REF = (mo) => wocheP(mo, [...[0, 1, 2, 3, 4].map((d) => [d, "Baustelle Nord", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"]]]), ...[0, 1, 2].map((d) => [d, LANG, [["Dora Test", "m4"]]]), ...[1, 2, 3].map((d) => [d, "Baustelle Ost", [["Carl Muster", "m3"]]])]);
const REFS8 = Array.from({ length: 8 }, (_, i) => REF(plusT(MO52, -7 * (8 - i))));
const ZIEL52 = wocheP(MO52, [...[0, 1, 2, 3, 4].map((d) => [d, "Baustelle Nord", [["Anna Beispiel", "m1"], ["Bero Probe", "m2"], ["Emil Versuch", "m5"]]]), [5, "Baustelle Süd", [["Anna Beispiel", "m1"]], "06:00-18:00"], [6, "Baustelle Süd", [["Anna Beispiel", "m1"]], "06:00-18:00"], [1, "Baustelle Ost", [["Carl Muster", "m3"]]]]);
const PLAN_AUFF = [
  { rechne: planAblaufBefund, daten: { weeks: [NAECHSTE], heute: "2026-12-16", jetzt: "2026-12-16T12:00:00Z", statusMap: ST52, waState: WA52, fristen: null, oeffnen: () => {} }, ueber: "Zwilling · Ablauf der nächsten Woche" },
  { rechne: planAblaufBefund, daten: { weeks: [FERTIG], heute: "2026-12-16", jetzt: "2026-12-16T12:00:00Z", statusMap: new Map([[`${FERTIG.tag}_0_0_0`, { st: "bestaetigt" }]]), waState: { [`${FERTIG.tag}_anna beispiel`]: "2026-12-15T08:00:00Z" } }, ueber: "Zwilling · Ablauf der nächsten Woche" },
  { rechne: planAuffaelligBefund, daten: { weeks: [...REFS8, ZIEL52], week: ZIEL52 }, ueber: "Zwilling · Gewohnheit der Woche" },
  { rechne: planAuffaelligBefund, daten: { weeks: [...REFS8.slice(6), ZIEL52], week: ZIEL52 }, ueber: "Zwilling · Gewohnheit der Woche" },
];

export const SZENEN_APP = {
  plan: [{ rechne: abdeckungBefund, daten: { abdeckung: ABDECKUNG, oeffnen: () => {} }, ueber: "Zwilling · Abdeckung der nächsten Wochen" }, { rechne: abdeckungBefund, daten: { abdeckung: { stand: "gemessen", fehlend: [], wochen: [kw(51), kw(52)] } }, ueber: "Zwilling · Abdeckung der nächsten Wochen" }, ...ERSATZ_SZENE, ...PLAN_AUFF],
  antr: [{ rechne: antrBefund, daten: ANTR, ueber: "Zwilling · Vor der Entscheidung" }, { rechne: antrBefund, daten: { antraege: [] }, ueber: "Zwilling · Vor der Entscheidung" }],
  finanzen: [{ rechne: wirtschaftBefund, daten: { zeilen: RZ, einsaetze: EIN, heute: HEUTE, von: "2026-01-01", bis: "2026-12-31" }, ueber: "Zwilling · Wirtschaftlichkeit" }],
  bilanz: [{ rechne: verhindertBefund, daten: { bilanz: BILANZ, einsaetze: EIN_B }, ueber: "Zwilling · Verhindert diese Woche" }, { rechne: verhindertBefund, daten: { bilanz: null }, ueber: "Zwilling · Verhindert diese Woche" }],
  wa: [{ el: h(WaErinnerung, { an: true, week: { tag: TAG, monday: "2026-12-14" }, eins: WA_EINS, statusVon: (x) => ({ st: x.name === "Dora Test" ? "bestaetigt" : "offen" }), waState: WA_STATE, conf2: WA_CONF2, jetzt: "2026-12-13T08:00:00Z" }) }],
  cockpit: [{ rechne: kettenBefund, daten: { week: KW_WOCHE, lnState: {}, faelle: [], heute: HEUTE, stand: "2026-12-13T10:00:00Z" }, ueber: "Zwilling · Kette der Stunde" }, ...ERSATZ_SZENE],
};
