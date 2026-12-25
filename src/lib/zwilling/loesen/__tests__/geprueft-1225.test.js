// 25.12.2026 · WAS GEPRÜFT IST, STEHT AUCH MORGEN NOCH DA (ZWILLING-SMART-3). ERFUNDENE Welt.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { anwenden, HOECHSTENS, merkId, schichtOrt, teile, wannWort } from "../geprueft.js";
import { geprueftListe, geprueftMerken, geprueftSetzen, wiederGestern, wiederLeer, wiederPruefen } from "../geprueft-speicher.js";
import { beweisAlleAus, beweisStarten, dossierSetzen } from "../beweis-lauf.js";
import { wiederOffen, wiederSatz } from "../../../../components/loesen/erledigt.js";
import { zeilenVon } from "../../../../components/loesen/geloest.js";

const am = new Date("2026-12-25T13:05:00Z"), wer = { id: "k1" }, S = "schicht:2026-12-21:0-4", K = `person¦${S}`;
vi.mock("../../../akteurKarte.js", async (o) => ({ ...(await o()), verlaufAkteur: () => ({ id: "k1", drole: "einsatzleiter", name: "Test" }) }));
beforeEach(() => { dossierSetzen(true); geprueftSetzen({ kontoAn: () => false }); wiederLeer(); }); afterEach(() => { beweisAlleAus(); dossierSetzen(null); geprueftSetzen(); wiederLeer(); });

describe("die Zeile", () => {
  it("eine Schicht ohne Montag meint die Woche von heute ; person, absage und niemand sind dasselbe", () => {
    expect(merkId("absage", "schicht:0-4", am)).toBe(K); expect(merkId("niemand", S)).toBe(K); expect(merkId("ln", "ln-woche:3:x", am)).toBe("ln¦ln-woche:2026-12-21:3:x"); expect(merkId("beleg", "anfrage:7-1")).toBe("beleg¦anfrage:7-1"); expect(teile(K)).toEqual({ ursache: "person", ding: S });
    expect(merkId("person", "schicht:0-4", new Date("2027-01-01T10:00:00Z"))).not.toBe(K);
  });
  it("neu zuerst, einmal je Sache, höchstens so viele wie der Server nimmt ; zurückgenommen ist weg", () => {
    let l = anwenden([], { ids: ["a", "b"], da: true }, "1"); l = anwenden(l, { ids: ["a"], da: true }, "2"); expect(l).toEqual([{ id: "a", am: "2" }, { id: "b", am: "1" }]); expect(anwenden(l, { ids: ["a"], da: false }, "3")).toEqual([{ id: "b", am: "1" }]);
    expect(anwenden(Array.from({ length: HOECHSTENS }, (_, i) => ({ id: `x${i}`, am: "1" })), { ids: ["neu"], da: true }, "2")).toHaveLength(HOECHSTENS);
  });
  it("auf dem Schirm : Ort und Tag aus dem Plan, die Uhrzeit, gestern heißt gestern ; was wieder offen ist, fehlt ; ohne Plan nur das Wort", () => {
    const weeks = [{ monday: "2026-12-20T23:00:00.000Z", blocks: [{ titles: ["", "", "", "", "Testdorf BÜ", "", ""] }] }], l = [{ id: K, am: am.toISOString() }], morgen = new Date("2026-12-26T08:00:00Z");
    expect(schichtOrt(S, weeks)).toEqual({ ort: "Testdorf BÜ", tag: "2026-12-25" }); expect(zeilenVon(l, new Set(), weeks, morgen)).toEqual([{ id: K, was: "Testdorf BÜ, 25.12.2026: Schicht besetzt", wann: "gestern um 14:05" }]); expect(zeilenVon(l, new Set([K]), weeks, morgen)).toEqual([]); expect(zeilenVon(l, new Set(), null, am)[0]).toMatchObject({ was: "Schicht besetzt", wann: "heute um 14:05" });
  });
});
describe("der Beweis merkt es", () => {
  const los = async (lagen, tun = () => {}) => { const w = []; let i = 0; const x = await beweisStarten({ ursache: "person", porte: "ersatzEinsetzen", dinge: [{ id: S }] }, () => {}, { lesen: async () => new Map([[S, lagen[Math.min(i++, lagen.length - 1)]]]), warte: (f) => { w.push(f); return w.length; }, stopp: () => {}, jetzt: () => am }); while (w.length && i < lagen.length) { const f = w.shift(); const p = f(); await Promise.resolve(); while (w.length && i < lagen.length && w[0].length === 1) w.shift()(); await p; } tun(x); return x; };
  it("geprüft : gemerkt mit der Uhrzeit ; nicht gelesen : nichts ; zurückgenommen : weg", async () => {
    await los([null]); expect(geprueftListe(wer)).toEqual([]); const x = await los([{ offen: false }]); expect(geprueftListe(wer)).toEqual([{ id: K, am: am.toISOString() }]); x.zurueck(); expect(geprueftListe(wer)).toEqual([]);
  });
  it("Schlüssel aus : nichts gemerkt, nichts gelesen", async () => { dossierSetzen(false); expect(geprueftMerken("person", [{ id: S }], true, { wer })).toBe(false); expect(geprueftListe(wer)).toBe(null); });
});
describe("am Tag danach", () => {
  it("heute, gestern, sonst das Datum ; Berliner Tag, nicht der von London", () => { const a = "2026-12-24T23:30:00Z"; expect([wannWort(a, new Date("2026-12-25T10:00:00Z")), wannWort(a, new Date("2026-12-26T10:00:00Z")), wannWort(a, new Date("2026-12-27T10:00:00Z"))]).toEqual(["heute um 00:30", "gestern um 00:30", "am 25.12.2026 um 00:30"]); });
  let uhr = +am; const jetzt = () => new Date(uhr += 61000), l = [{ ursache: "absage", ding: { id: S } }];
  it("es steht wieder in der Liste : erst die Quelle sagt « wieder offen », mit der alten Uhrzeit ; neu gelöst, ist es wieder weg", async () => {
    geprueftMerken("person", [{ id: S }], true, { wer, am }); await wiederPruefen(l, { wer, jetzt, noch: [], lesen: async () => new Map([[S, { offen: false }]]) }); expect(wiederGestern()).toEqual({});
    await wiederPruefen(l, { wer, jetzt, noch: [], lesen: async () => { throw new Error("weg"); } }); expect(wiederGestern()).toEqual({}); await wiederPruefen(l, { wer, jetzt, noch: [], lesen: async () => new Map([[S, null]]) }); expect(wiederGestern()).toEqual({});
    await wiederPruefen(l, { wer, jetzt, noch: [], lesen: async () => new Map([[S, { offen: true, grund: "Hier fehlt noch jemand." }]]) }); expect(Object.keys(wiederOffen())).toEqual([K]); expect(wiederSatz("person", [{ id: S }])).toMatch(/^Wieder offen: war (heute|gestern|am 25\.12\.2026) um 14:05 gelöst\. Hier fehlt noch jemand\.$/);
    geprueftMerken("person", [{ id: S }], true, { wer }); expect(wiederOffen()).toEqual({});
  });
  it("noch nicht gerechnet : fragt noch einmal, und erst dann steht es da", async () => {
    geprueftMerken("person", [{ id: S }], true, { wer, am }); let n = 0; const ms = []; await wiederPruefen(l, { wer, warte: async (x) => { ms.push(x); }, lesen: async () => { n += 1; if (n === 1) throw new Error("weg"); return new Map([[S, n === 2 ? null : { offen: true, grund: "" }]]); } }); expect(n).toBe(3); expect(ms).toHaveLength(2); expect(Object.keys(wiederGestern())).toEqual([K]);
  });
  it("dieselbe Sache höchstens einmal je Minute", async () => { geprueftMerken("person", [{ id: S }], true, { wer, am }); const lesen = vi.fn(async () => new Map([[S, { offen: false }]])), o = { wer, jetzt: () => am, lesen }; await Promise.all([wiederPruefen(l, o), wiederPruefen(l, o)]); await wiederPruefen(l, o); expect(lesen).toHaveBeenCalledTimes(1); });
  it("was nie geprüft war, wird nicht nachgelesen", async () => { const lesen = vi.fn(); await wiederPruefen(l, { wer, lesen }); expect(lesen).not.toHaveBeenCalled(); });
});
