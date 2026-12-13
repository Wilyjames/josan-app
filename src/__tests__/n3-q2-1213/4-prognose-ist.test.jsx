// ============================================================
//  N3 « reste Q2 », point 4 (13.12.2026) — PROGNOSE GEGEN IST, côté client (clé n3:q2_reste_1213). Données INVENTÉES.
//  Le manque (AUS, le comportement d'hier) : la prévision du Vorausblick n'est gardée nulle part — aucune porte n'est
//  appelée, aucune comparaison n'est possible, la carte n'existe pas.
//  La correction (AN) :
//   ① la photographie : seulement les semaines À VENIR, les deux genres, sans nom ni motif ;
//   ② le choix de la photographie : prise 1 à 4 semaines avant le lundi, la plus récente ; aucune → « keine Prognose gespeichert » ;
//   ③ l'Ist recalculé du plan comme la prévision (bedarfsprognose → abdeckung4Wochen ; abwesenheitPrognose) ;
//   ④ la comparaison : prognose, ist, abweichung, Treffer-Quote, phrase allemande ; Ist non lisible → jamais 0 ;
//   ⑤ la porte : une fois par jour, au mieux (un refus ne casse rien) ; AUS : null, aucun appel ;
//   ⑥ les écrans : AUS la carte d'hier à l'octet ; AN la carte « Prognose gegen Ist » (aucun <select>, aucun texte brut).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import * as F from "../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { bedarfsprognose } from "../../lib/bedarfsprognose.js";
import { abdeckung4Wochen } from "../../modules/zwillingRegler/etape6/vorausblick.js";
import { abwesenheitPrognose } from "../../modules/zwillingRegler/q2/abwesenheitPrognose.js";
import {
  prognoseIstAn, schnappschuss, prognoseWaehlen, prognoseGegenIst, istAbdeckung, istAbwesenheit, montagAusKw, vergangeneMontage,
  isoJahrVon, summeSatz, KEINE_PROGNOSE, IST_UNGEMESSEN, VERGLICHEN,
} from "../../modules/zwillingRegler/q2rest/prognoseIst.js";
import { prognoseIstNachziehen, _merkerLeeren } from "../../modules/zwillingRegler/q2rest/prognoseIstLaden.js";
import PrognoseIstKarte from "../../modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx";
import Vorausblick from "../../modules/zwillingRegler/etape6/components/Vorausblick.jsx";

const CLE = "n3:q2_reste_1213";
const VB = "zwilling:ablauf_kontrolle_1213";
function karte(k) { F._readFromFuerBank(k); schalterLeserSetzen(() => k); }
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(F.readFromKarte); _merkerLeeren(); });

// le plan et les Anträge (même monde que q2-abwesenheit-prognose-1213)
const leer = (uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const woche = (mo) => ({ tag: `KW-${mo}`, monday: mo, blocks: [{ titles: [0, 1, 2, 3, 4, 5, 6].map((d) => (d <= 4 ? "Baustelle Nord" : "")),
  days: [0, 1, 2, 3, 4, 5, 6].map((d) => leer(d <= 4 ? "06:00-14:30 P30" : "")),
  pers: [{ perDay: Object.fromEntries([0, 1, 2, 3, 4].map((d) => [d, { gemeldet: "Person A (erfunden)", funktion: "100" }])) },
    { perDay: Object.fromEntries([0, 1].map((d) => [d, { gemeldet: "Person B (erfunden)", funktion: "100" }])) }] }] });
const WEEKS = [woche("2026-12-14"), woche("2026-12-21")];
const ANTR = [
  { id: "u1", typ: "urlaub", status: "genehmigt", name: "Person A (erfunden)", von: "2026-12-16", bis: "2026-12-22" },
  { id: "k1", typ: "krank", status: "genehmigt", maId: "ma-c", name: "Person C (erfunden)", von: "2026-12-14", bis: "2026-12-15" },
  { id: "u2", typ: "urlaub", status: "beantragt", name: "Person B (erfunden)", von: "2026-12-14", bis: "2026-12-14" },
];
const Q = { weeks: WEEKS, sd: { mitarbeiter: [] }, antraege: ANTR, verf: null, qualis: null, vw: {} };

// après coup : mercredi de la KW 53 → semaines closes KW 52 (21.12), KW 51 (14.12), …
const HEUTE = "2026-12-30";
const ZEILEN = [
  { art: "abdeckung", iso_jahr: 2026, kw: 51, genommen_am: "2026-12-01", montag: "2026-12-14", werte: { bedarf: 6, kapazitaet: 3, defizit: 2 } },   // 13 jours : plus ancienne
  { art: "abdeckung", iso_jahr: 2026, kw: 51, genommen_am: "2026-12-05", montag: "2026-12-14", werte: { bedarf: 6, kapazitaet: 3, defizit: 3 } },   // 9 jours : retenue
  { art: "abdeckung", iso_jahr: 2026, kw: 51, genommen_am: "2026-12-11", montag: "2026-12-14", werte: { bedarf: 7, kapazitaet: 0, defizit: 7 } },   // 3 jours : trop tard
  { art: "abdeckung", iso_jahr: 2026, kw: 52, genommen_am: "2026-11-20", montag: "2026-12-21", werte: { bedarf: 1, kapazitaet: 1, defizit: 0 } },   // 31 jours : trop tôt
  { art: "abwesenheit", iso_jahr: 2026, kw: 51, genommen_am: "2026-12-05", montag: "2026-12-14", werte: { sicher: { personen: 1, tage: 2 }, moeglich: { personen: 1, tage: 3 }, schichten: 1 } },
  { art: "abwesenheit", iso_jahr: 2026, kw: 52, genommen_am: "2026-12-07", montag: "2026-12-21", werte: { sicher: { personen: 1, tage: 2 }, moeglich: { personen: 0, tage: 0 }, schichten: 2 } },
];
const IST = (art, montag) => (art === "abdeckung" ? istAbdeckung(Q, bedarfsprognose, montag) : istAbwesenheit(Q, montag));

describe("AUS — le manque reproduit : rien gardé, rien comparé, rien rendu", () => {
  it("la clé absente ou ≠ « an » : prognoseIstAn() faux ; la porte rend null SANS appel réseau", async () => {
    for (const k of [{}, { [CLE]: "aus" }, { [CLE]: "AN" }]) {
      karte(k);
      expect(prognoseIstAn()).toBe(false);
      const rpc = vi.fn(async () => ({ zeilen: [] }));
      expect(await prognoseIstNachziehen({ q: Q, f: { prognose: bedarfsprognose }, d: { abdeckung: { stand: "gemessen", wochen: [] } }, rpc })).toBeNull();
      expect(rpc).not.toHaveBeenCalled();
    }
  });
  it("le Vorausblick (classique et premium) : AUS = le rendu d'hier, sans la carte", async () => {
    const START = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 12, kapazitaet: 9, defizit: 3, funktionen: [{ funktion: "SAKRA", defizit: 3 }], ton: "gefahr" }] },
      ablauf: { stand: "gemessen", schichten: 0, treffer: [] } };
    for (const extra of [{}, { "zwilling:premium_ueberall_1213": "an" }]) {
      karte({ [VB]: "an", ...extra });
      const V = Vorausblick;
      const ohne = r(h(V, { start: START }));
      karte({ [VB]: "an", ...extra, [CLE]: "aus" });
      expect(r(h(V, { start: START }))).toBe(ohne);
      expect(ohne).not.toContain("Prognose gegen Ist");
      karte({ [VB]: "an", ...extra, [CLE]: "an" });
      const mit = r(h(V, { start: START }));
      expect(mit.startsWith(ohne)).toBe(true);           // AN : la carte d'hier, intacte, puis la carte neuve
      expect(mit).toContain("Prognose gegen Ist");
      expect(mit).toContain("Wird berechnet");
    }
  });
});

describe("① la photographie", () => {
  it("seulement les semaines dont le lundi est après aujourd'hui ; deux genres ; aucun nom", () => {
    const heute = "2026-12-09";
    const ab = abdeckung4Wochen({ zeilen: [
      { kw: 50, isoJahr: 2026, bedarf: 4, kapazitaet: 4, defizit: 0 },
      { kw: 51, isoJahr: 2026, bedarf: 12, kapazitaet: 9, defizit: 3, funktionKurz: "SAKRA" },
      { kw: 53, isoJahr: 2026, bedarf: 2, kapazitaet: 2, defizit: 0, unsicher: ["x"] },
      { kw: 1, isoJahr: 2027, bedarf: 1, kapazitaet: 0, defizit: 1, funktionKurz: "Sipo" }], stand: { fehlendeQuellen: ["verf"] } });
    const abw = abwesenheitPrognose({ antraege: ANTR, weeks: WEEKS, heute });
    const s = schnappschuss({ abdeckung: ab, abwesenheit: abw, heute });
    expect(s.abdeckung.map((z) => [z.iso_jahr, z.kw])).toEqual([[2026, 51], [2026, 53], [2027, 1]]);   // KW 50 (en cours) écartée
    expect(s.abdeckung[0].werte).toEqual({ bedarf: 12, kapazitaet: 9, defizit: 3, unsicher: 0, funktionen: [{ funktion: "SAKRA", defizit: 3 }], fehlend: ["verf"] });
    expect(s.abwesenheit.map((z) => [z.iso_jahr, z.kw])).toEqual([[2026, 51], [2026, 52], [2026, 53], [2027, 1]]);
    expect(s.abwesenheit[0].werte).toEqual({ sicher: { personen: 2, tage: 5 }, moeglich: { personen: 1, tage: 1 }, schichten: 4 });
    expect(JSON.stringify(s)).not.toMatch(/erfunden|krank|urlaub/i);
    expect(schnappschuss({ abdeckung: { stand: "nicht_gemessen", wochen: [] }, heute })).toEqual({ abdeckung: [], abwesenheit: [] });
    expect(schnappschuss({ abdeckung: ab, heute: "" })).toEqual({ abdeckung: [], abwesenheit: [] });
  });
  it("les semaines ISO : lundi d'une KW, année ISO (KW 53 / KW 1)", () => {
    expect(montagAusKw(2026, 53)).toBe("2026-12-28");
    expect(montagAusKw(2027, 1)).toBe("2027-01-04");
    expect(montagAusKw(2027, 53)).toBeNull();
    expect(isoJahrVon("2027-01-01")).toBe(2026);
    expect(vergangeneMontage(HEUTE, 3)).toEqual(["2026-12-21", "2026-12-14", "2026-12-07"]);
  });
});

describe("② le choix de la photographie", () => {
  it("la plus récente prise entre 7 et 28 jours avant le lundi ; trop tard / trop tôt : aucune (jamais inventée)", () => {
    expect(prognoseWaehlen(ZEILEN, "abdeckung", "2026-12-14")).toMatchObject({ genommen_am: "2026-12-05", vorlauf: 9 });
    expect(prognoseWaehlen(ZEILEN, "abdeckung", "2026-12-21")).toBeNull();
    expect(prognoseWaehlen(null, "abdeckung", "2026-12-14")).toBeNull();
  });
});

describe("③ l'Ist, du plan, comme la prévision", () => {
  it("Deckung de la KW 51 : 7 Schichten au plan, personne de mobilisable → Lücke 7 ; Abwesenheit : 2 personnes accordées", () => {
    expect(istAbdeckung(Q, bedarfsprognose, "2026-12-14")).toEqual({ bedarf: 7, kapazitaet: 0, defizit: 7 });
    expect(istAbwesenheit(Q, "2026-12-14")).toMatchObject({ sicher: { personen: 2, tage: 5 } });
    expect(istAbdeckung({ ...Q, weeks: null }, bedarfsprognose, "2026-12-14")).toBeNull();   // plan non lu : null, jamais 0
    expect(istAbwesenheit({ ...Q, antraege: null }, "2026-12-14")).toBeNull();
  });
  it("la fabrique reçoit la fenêtre d'UNE semaine, à partir du lundi", () => {
    const prognose = vi.fn(() => ({ zeilen: [{ kw: 51, isoJahr: 2026, bedarf: 3, kapazitaet: 3, defizit: 0 }], stand: { fehlendeQuellen: [] } }));
    expect(istAbdeckung(Q, prognose, "2026-12-14")).toEqual({ bedarf: 3, kapazitaet: 3, defizit: 0 });
    const arg = prognose.mock.calls[0][0];
    expect(arg.horizontKW).toBe(1);
    expect([arg.jetzt.getFullYear(), arg.jetzt.getMonth() + 1, arg.jetzt.getDate()]).toEqual([2026, 12, 14]);
  });
});

describe("④ la comparaison", () => {
  it("par semaine : prognose, ist, abweichung, Treffer, Quote, phrase ; semaine sans photographie : « keine Prognose gespeichert »", () => {
    const v = prognoseGegenIst({ zeilen: ZEILEN, ist: IST, heute: HEUTE, wochen: 6 });
    expect(v.stand).toBe("gemessen");
    expect(v.wochen.map((w) => w.kw)).toEqual([52, 51, 50, 49, 48, 47]);
    const w51 = v.wochen[1].arten;
    expect(w51.abdeckung).toMatchObject({ stand: VERGLICHEN, prognose: { defizit: 3 }, ist: { bedarf: 7, defizit: 7 }, abweichung: { bedarf: 1, defizit: 4 }, treffer: true, quote: 43, vorlaufTage: 9 });
    expect(w51.abdeckung.satz).toBe("KW 51: vorhergesagt 3 Schichten Lücke, tatsächlich 7 Schichten Lücke — Lücke richtig erkannt, 4 Schichten mehr als vorhergesagt.");
    expect(w51.abwesenheit).toMatchObject({ stand: VERGLICHEN, abweichung: { personen: 1, tage: 3 }, treffer: false, quote: 40 });
    expect(w51.abwesenheit.satz).toBe("KW 51: vorhergesagt 1 Person sicher abwesend (+1 beantragt), tatsächlich 2 Personen — 1 Person mehr als vorhergesagt.");
    expect(v.wochen[0].arten.abdeckung).toEqual({ stand: KEINE_PROGNOSE, satz: "KW 52: keine Prognose gespeichert." });
    expect(v.wochen[0].arten.abwesenheit).toMatchObject({ stand: VERGLICHEN, treffer: true, satz: "KW 52: vorhergesagt 1 Person sicher abwesend, tatsächlich 1 Person — Treffer." });
    expect(v.summe.abdeckung).toEqual({ verglichen: 1, treffer: 1, quote: 100, genauigkeit: 43 });
    expect(v.summe.abwesenheit).toMatchObject({ verglichen: 2, treffer: 1, quote: 50 });
    expect(summeSatz(v.summe.abwesenheit, "abwesenheit")).toBe("In 1 von 2 Wochen lag die Prognose für die Zahl der Abwesenden richtig.");
  });
  it("Lücke vorhergesagt mais pas venue / non vue ; Ist illisible → « Ist nicht gemessen », jamais 0", () => {
    const z = [{ art: "abdeckung", iso_jahr: 2026, kw: 52, genommen_am: "2026-12-10", werte: { bedarf: 5, kapazitaet: 3, defizit: 2 } },
      { art: "abdeckung", iso_jahr: 2026, kw: 51, genommen_am: "2026-12-03", werte: { bedarf: 5, kapazitaet: 5, defizit: 0 } }];
    const v = prognoseGegenIst({ zeilen: z, ist: (art, mo) => (mo === "2026-12-21" ? { bedarf: 5, kapazitaet: 5, defizit: 0 } : { bedarf: 6, kapazitaet: 4, defizit: 2 }), heute: HEUTE });
    expect(v.wochen[0].arten.abdeckung).toMatchObject({ treffer: false, satz: "KW 52: vorhergesagt 2 Schichten Lücke, tatsächlich gedeckt — vorhergesagte Lücke trat nicht ein." });
    expect(v.wochen[1].arten.abdeckung).toMatchObject({ treffer: false, satz: "KW 51: vorhergesagt gedeckt, tatsächlich 2 Schichten Lücke — Lücke nicht vorhergesagt." });
    const u = prognoseGegenIst({ zeilen: z, ist: () => null, heute: HEUTE });
    expect(u.wochen[0].arten.abdeckung).toMatchObject({ stand: IST_UNGEMESSEN, satz: "KW 52: Ist nicht gemessen — der Wochenplan dieser Woche nicht geladen." });
    expect(u.wochen[0].arten.abdeckung.ist).toBeUndefined();
    expect(u.summe.abdeckung).toEqual({ verglichen: 0, treffer: 0, quote: null, genauigkeit: null });
    expect(prognoseGegenIst({ zeilen: null, ist: IST, heute: HEUTE }).stand).toBe("nicht_gemessen");
  });
});

describe("⑤ la porte, clé AN", () => {
  const D = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [
    { kw: 53, isoJahr: 2026, bedarf: 2, kapazitaet: 0, defizit: 2, funktionen: [], unsicher: 0 },
    { kw: 1, isoJahr: 2027, bedarf: 4, kapazitaet: 4, defizit: 0, funktionen: [], unsicher: 0 }] }, ablauf: { stand: "gemessen", treffer: [] } };
  const JETZT = new Date("2026-12-23T09:00:00Z");   // mercredi KW 52 à Berlin
  it("photographie une fois par jour (les deux genres), puis lit et compare", async () => {
    karte({ [CLE]: "an" });
    const rpc = vi.fn(async (name, args) => (name === "n3_prognose_ist_merken" ? { neu: args.p_zeilen.length } : { heute: "2026-12-23", zeilen: ZEILEN }));
    const v = await prognoseIstNachziehen({ q: Q, f: { prognose: bedarfsprognose }, d: D, jetzt: JETZT, rpc });
    const merk = rpc.mock.calls.filter(([n]) => n === "n3_prognose_ist_merken");
    expect(merk.map(([, a]) => a.p_art)).toEqual(["abdeckung", "abwesenheit"]);
    expect(merk[0][1].p_zeilen.map((z) => z.kw)).toEqual([53, 1]);
    expect(merk[1][1].p_zeilen.length).toBe(4);   // Abwesenheit recalculée même sans la clé Q2
    expect(v.gespeichert).toBe(6);
    expect(v.wochen[0].kw).toBe(51);
    expect(v.wochen[0].arten.abdeckung.stand).toBe(VERGLICHEN);
    const zweit = await prognoseIstNachziehen({ q: Q, f: { prognose: bedarfsprognose }, d: D, jetzt: JETZT, rpc });
    expect(rpc.mock.calls.filter(([n]) => n === "n3_prognose_ist_merken")).toHaveLength(2);   // même jour : pas de 2e photographie
    expect(zweit.gespeichert).toBeNull();
  });
  it("un refus d'écrire ne casse rien ; un refus de lire → { fehler } (la carte le dit, le Vorausblick reste)", async () => {
    karte({ [CLE]: "an" });
    const refus = Object.assign(new Error("Nur für das Büro"), { code: "42501" });
    const rpc = vi.fn(async (name) => { if (name === "n3_prognose_ist_merken") throw refus; return { heute: HEUTE, zeilen: [] }; });
    const v = await prognoseIstNachziehen({ q: Q, f: { prognose: bedarfsprognose }, d: D, jetzt: JETZT, rpc });
    expect(v.stand).toBe("gemessen");
    expect(v.gespeichert).toBe(0);
    _merkerLeeren();
    expect(await prognoseIstNachziehen({ q: Q, f: {}, d: D, jetzt: JETZT, rpc: async () => { throw refus; } })).toEqual({ fehler: true });
  });
});

describe("⑥ la carte « Prognose gegen Ist »", () => {
  const V = prognoseGegenIst({ zeilen: ZEILEN, ist: IST, heute: HEUTE });
  const bad = (html) => { expect(html).not.toMatch(/<select|type="date"/); expect(html.replace(/<[^>]+>/g, " ")).not.toMatch(/\b(undefined|null|NaN|Error|\[object)\b/); };
  it("le tableau : Treffer-Quote en tête, les deux genres, les phrases, « keine Prognose gespeichert »", () => {
    const html = r(h(PrognoseIstKarte, { v: V }));
    bad(html);
    expect(html).toContain("Prognose gegen Ist");
    expect(html).toContain("100 %");
    expect(html).toContain("Deckung je KW");
    expect(html).toContain("Abwesenheiten je KW");
    expect(html).toContain("keine Prognose gespeichert");
    expect(html).toContain("Lücke richtig erkannt");
    expect(html).toContain("Krankheit wird nicht vorhergesagt.");
  });
  it("états : wird berechnet, échec lisible, aucune photographie encore", () => {
    const lade = r(h(PrognoseIstKarte, { v: undefined }));
    expect(lade).toContain("Wird berechnet");
    const fehl = r(h(PrognoseIstKarte, { v: { fehler: true } }));
    expect(fehl).toContain("Prognose gegen Ist konnte nicht gelesen werden.");
    expect(fehl).not.toMatch(/42501|permission|denied/i);
    const leer0 = r(h(PrognoseIstKarte, { v: prognoseGegenIst({ zeilen: [], ist: IST, heute: HEUTE }) }));
    expect(leer0).toContain("Noch keine gespeicherte Prognose");
    [lade, fehl, leer0].forEach(bad);
  });
});
