// A5 · 26.12.2026 — Wily antwortet sofort (josan:sofort_1226) : dieselben Worte wie der ganze Wily, sonst still. Erfundene Namen.
import { describe, expect, it } from "vitest";
import { sofortAntwort } from "../../lib/assistent/sofort1226.js"; import { fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
const NAMEN = ["Enno Sandmark", "Arvid Brachfeld", "Elif Übungsberg", "Cleo Musterfeld", "Falk Demowski", "Falk Probsthain"], MA = NAMEN.map((name, i) => ({ id: `m${i}`, name })), jetzt = new Date("2026-12-22T09:30:00Z");
const kasten = (ort, u, fn, je) => ({ titles: Array.from({ length: 7 }, (_, d) => (je[d] ? ort : "")), days: Array.from({ length: 7 }, (_, d) => (je[d] ? { uhrzeit: u } : {})), pers: Array.from({ length: 3 }, (_, i) => ({ perDay: Array.from({ length: 7 }, (_, d) => { const n = (je[d] || [])[i]; return n ? { gemeldet: n, maId: `m${NAMEN.indexOf(n)}`, funktion: fn } : {}; }) })) });
const woche = (mo, blocks) => ({ tag: mo, monday: new Date(`${mo}T00:00:00`), blocks }), [A, B, E, C] = NAMEN;
const WEEKS = [woche("2026-12-21", [kasten("Musterstadt Gbf", "07:00-15:00", "100 SI", { 0: [A, C], 1: [A], 2: [A, C], 3: [A] }), kasten("Probeheim Strecke", "22:00-06:00", "100 SI", { 1: [B, E], 2: [B, E], 3: [B] })])];
const ANTRAEGE = [{ id: "a1", name: C, maId: "m3", typ: "urlaub", status: "genehmigt", von: "2026-12-23", bis: "2026-12-24" }, { id: "a2", name: "Falk Demowski", maId: "m4", typ: "krank", status: "genehmigt", von: "2026-12-22", bis: "2026-12-23" }, { id: "a3", name: B, maId: "m1", typ: "urlaub", status: "beantragt", von: "2026-12-23", bis: "2026-12-23" }];
const WELT = { jetzt, data: { weeks: WEEKS, stammdaten: { mitarbeiter: MA, kunden: [], baustellenAdr: { "Musterstadt Gbf": "Am Gleis 1, 00000 Musterstadt" } } }, antraege: ANTRAEGE, verfuegbarkeit: {} };
const GANZ = { ...WELT, fragen: { maVerfuegbar: { wert: {}, stand: jetzt.toISOString() } } };
const kurz = (q, o = {}) => sofortAntwort(q, { welt: WELT, kontext: { drole: "chefin" }, jetzt, ...o }), ganz = (q, id = "") => (fragenStellen(id ? `⇢${id} ${q}` : q, { drole: "chefin" }, GANZ, { roh: q }) || {}).antwort;

const PLAN = ["Wo arbeitet Enno Sandmark morgen?", "Wo ist Enno morgen?", "Wann fängt Elif morgen an?", "Wer arbeitet morgen in Musterstadt?", "Wer ist heute auf Probeheim Strecke?", "Wie viele Leute sind morgen eingeteilt?", "Welche Schicht hat Enno am Mittwoch?", "Wer arbeitet heute Nacht?", "Was macht Arvid heute?", "Wer ist morgen frei?", "Wer arbeitet morgen?", "Wann beginnt die Schicht in Musterstadt morgen?", "Arbeitet Elif am Donnerstag?"];
const FEHLT = ["Wer fehlt morgen?", "Wer fehlt heute?", "Wer ist morgen krank?", "Wer hat morgen Urlaub?", "Wer ist heute krank?", "Wer ist morgen abwesend?", "Wer fehlt?"];
const ADR = ["Adresse von Musterstadt Gbf", "Was ist die Adresse der Baustelle Musterstadt?", "Wo ist die Baustelle Musterstadt Gbf?", "Adresse Probeheim Strecke"];

describe("Wily sofort : dieselbe Antwort wie der ganze Wily", () => {
  it.each(PLAN)("Plan : %s", (q) => { const k = kurz(q), g = ganz(q, "plan-f50"); expect(k, q).toBeTruthy(); expect(k.kopf).toBe(g.kopf); expect(k.zeilen).toEqual((g.zeilen || []).map((z) => z.text)); });
  it.each(FEHLT)("Abwesend : %s", (q) => { const k = kurz(q), g = ganz(q); expect(g && g.katalog, q).toBe("plan-f8"); expect(k, q).toBeTruthy(); expect(k.kopf).toBe(g.kopf); expect(k.zeilen).toEqual((g.zeilen || []).map((z) => z.text)); expect(k.grenze).toBe(g.grenze || ""); });
  it.each(ADR)("Adresse : %s", (q) => { const k = kurz(q), g = ganz(q, "plan-f14"); expect(k, q).toBeTruthy(); expect(k.kopf).toBe(g.kopf); });
});

describe("Wily sofort : lieber still als falsch", () => {
  it.each(["Teile Enno morgen in Musterstadt ein", "Wer fehlt morgen und wer springt ein?", "Was kostet Musterstadt?", "Wie viele Stunden hat Enno diesen Monat?", "Wo arbeitet Falk morgen?", "Wo arbeitet Grete morgen?", "Wer arbeitet nächste Woche?", "Wer arbeitet am 14. Januar?", "Wer fehlt am 14.01.2027?", "Adresse von Enno Sandmark", "Adresse von Neuland", "Telefonnummer von Enno", "Wer fährt morgen nach Musterstadt?", "Welches Auto hat Enno morgen?", "Melde Enno krank", "Wer ist morgen nicht krank?", "Hallo", "", "Wer fehlt morgen in Musterstadt?", "Schick Enno den Plan für morgen", "Warum fehlt Falk?", "Storniere die Schicht von Enno morgen", "Wer war gestern zu spät?", "Wer arbeitet morgen nicht?"])("%s", (q) => { expect(kurz(q)).toBeNull(); });
  it("ohne Recht auf den Plan, ohne Büroprofil, ohne gelesene Daten : still", () => {
    for (const kontext of [null, { drole: null }, { drole: "" }]) expect(kurz(PLAN[0], { kontext })).toBeNull();
    for (const welt of [null, {}, { ...WELT, antraege: null }, { ...WELT, verfuegbarkeit: null }, { ...WELT, data: { ...WELT.data, weeks: [] } }, { ...WELT, data: { weeks: WEEKS, stammdaten: { mitarbeiter: [] } } }]) expect(kurz(FEHLT[0], { welt })).toBeNull();
    expect(kurz(PLAN[0], { ungelesen: () => ({ fehlt: (n) => n === "plan", teil: () => "" }) })).toBeNull(); expect(kurz(FEHLT[0], { ungelesen: () => ({ fehlt: () => false, teil: (n) => (n === "plan" ? "die Bestätigungen" : "") }) })).toBeNull();
  });
});
