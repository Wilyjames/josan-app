// « Wer ist da? » hinter den Knöpfen des Zwillings (SMART-2, 26.12.2026 ; clé plan:verfuegbarkeit_woche_1226) : « Sverre einsetzen » stand noch da, obwohl er « Nicht verfügbar » war.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _werDaLeeren, werDaSetzen, WER_DA_SCHALTER } from "../../../lib/verfuegbarkeit/wirksam1226.js";
import { werDaZeichen } from "../../../lib/verfuegbarkeit/nummer1226.js";
import { ersatzWissenSetzen, wegVon } from "../../../lib/zwilling/loesen/u-ersatz.js";
import { frischVergessen, mitFernenWochen, standHeute } from "../rechnen.js";

const MO = "2026-12-21", W = { tag: "21.12-27.12.26", monday: MO, blocks: [] }, W2 = { tag: "28.12-03.01.27", monday: "2026-12-28", blocks: [] };
const sd = { mitarbeiter: [{ id: "ma-1", name: "Ida Übung" }, { id: "ma-2", name: "Falk Übung" }] }, roh = { "ma-2": { "2026-12-23": "ja" } };
const nicht = (woche = MO) => ({ zeilen: [{ ma_id: "ma-1", woche, stand: "nicht", tage: null }], geprueft: [] }), AS = { appStand: () => ({ weeks: [W], sd, verf: roh }) };
const drausen = () => { frischVergessen(); return standHeute(AS, async () => ({ weeks: [W], sd, verf: roh }), { imPlan: () => false }); };
beforeEach(() => { _werDaLeeren(); schalterLeserSetzen(() => ({ [WER_DA_SCHALTER]: "an" })); ersatzWissenSetzen("", null); });
afterEach(() => { _werDaLeeren(); schalterLeserSetzen(null); });

describe("das Wort der Einsatzleitung bleibt auch außerhalb des Wochenplans", () => {
  it("niemand hat etwas gesagt : dieselbe Karte, derselbe Gegenstand", async () => { expect((await drausen()).verf).toBe(roh); werDaSetzen({ zeilen: [], geprueft: [] }); expect((await drausen()).verf).toBe(roh); });
  it("neu gelesen vom Server, das « Nicht verfügbar » steht darüber ; zurückgenommen : wie vorher", async () => {
    werDaSetzen(nicht()); const v = (await drausen()).verf; expect(v["ma-1"]["2026-12-23"]).toBe("nein"); expect(v["ma-2"]).toEqual(roh["ma-2"]);
    werDaSetzen({ zeilen: [], geprueft: [] }); expect((await drausen()).verf).toBe(roh);
  });
  it("eine Woche, die nur für diese Rechnung dazukommt, liest es auch", async () => {
    werDaSetzen(nicht("2026-12-28")); const s = await mitFernenWochen({ weeks: [W], sd, verf: roh }, [{ datum: "2026-12-30" }], { laden: async () => ({ weeks: [W2], ungelesen: [] }), heute: new Date("2026-12-23T08:00:00Z") });
    expect(s.weeks).toHaveLength(2); expect(s.verf["ma-1"]["2026-12-30"]).toBe("nein"); expect((s.verf["ma-1"] || {})["2026-12-23"]).toBeUndefined();
  });
});
describe("der Name hinter dem Knopf", () => {
  const je = { "schicht:1": { wege: [{ kennung: "a", namen: ["Ida Übung"], folgen: [], rest: 0 }] } }, name = () => (wegVon("person", "schicht:1") || { namen: [] }).namen.join();
  it("eine Antwort ändert sich : der Name ist gleich weg ; neu gerechnet : der neue steht da", () => {
    ersatzWissenSetzen("person", je); expect(name()).toBe("Ida Übung"); werDaSetzen({ zeilen: [], geprueft: [] }); expect(name()).toBe("Ida Übung");   // gelesen, keine Antwort : nichts verschwindet
    werDaSetzen(nicht()); expect(name()).toBe(""); ersatzWissenSetzen("person", { "schicht:1": { wege: [{ ...je["schicht:1"].wege[0], namen: ["Falk Übung"] }] } }); expect(name()).toBe("Falk Übung");
  });
  it("die Rechnung lief schon, als die Antwort kam : ihr Ergebnis zählt nicht", () => { const z = werDaZeichen(); werDaSetzen(nicht()); ersatzWissenSetzen("person", je, z); expect(name()).toBe(""); });
});
