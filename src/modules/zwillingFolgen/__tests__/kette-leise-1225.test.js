// ZWILLING-SMART-2 (25.12.2026) · Ein Druck, eine Meldung ; und eine fehlende Zeile legt der Knopf selbst an. Erfundene Welt.
import { describe, expect, it } from "vitest";
import { leiseAn, leiseAus, leiseMerken } from "../ketteLeise.js";
import { uebersetzen } from "../../planspielFassung/geste/uebersetzen.js";
describe("mitten in « Genehmigen und Ersatz übernehmen »", () => {
  it("schweigt nur für diesen Antrag, merkt sich den Satz und gibt ihn am Ende heraus ; danach redet alles wieder", () => {
    expect(leiseMerken("a", "x")).toBe(false); leiseAn("a"); expect(leiseMerken("a", "Einsatzleitung muss freigeben", "warn")).toBe(true); expect(leiseMerken("b", "x")).toBe(false); expect(leiseAus("a")).toEqual([["Einsatzleitung muss freigeben", "warn"]]); expect(leiseMerken("a", "x")).toBe(false); expect(leiseAus("a")).toEqual([]);
  });
  it("bleibt eine Kette hängen, schweigt sie nicht für immer ; ohne Antrag : nichts", () => { leiseAn("c", 0); expect(leiseMerken("c", "x", "", 121000)).toBe(false); leiseAn(null); expect(leiseMerken(null, "x")).toBe(false); leiseAus("c"); });
});
const welt = () => { const week = { tag: "04.01-10.01.99", monday: "2099-01-05", blocks: [{ titles: ["Süd"], days: [{}], pers: [{ n: "Bert Beispiel", f: "HELFER" }] }] };
  return { fenster: () => ({ stammdaten: { mitarbeiter: [{ id: "a", name: "Ada Beispiel" }] }, weeks: [week], updateWeek: () => {}, antraege: [] }), woche: async () => week, plan: async () => ({ lage: (w, o) => { const x = w.blocks[o.block].pers[o.pi]; return { abwesender: x.n, funktion: x.f }; } }) }; };
const ORT = "04.01-10.01.99|0|0", wahl = (genau, da = { [ORT]: ["Bert Beispiel"] }) => ({ titel: "T", genau, da, faelltAus: [], offen: [], schichten: [{ id: "04.01-10.01.99|0|0", weekTag: "04.01-10.01.99", block: 0, tag: 0, bau: "Süd", personen: [{ name: "Ada Beispiel", id: "a", funktion: "HELFER" }], bleiben: null }] });
describe("in der Schicht ist keine Zeile frei", () => {
  it("der Knopf legt sie an, hinter den anderen ; das Blatt fragt weiter wie bisher", async () => {
    const T = await uebersetzen(wahl(true), welt()); expect(T.selbst).toEqual([]); expect(T.aktionen[0].werte).toMatchObject({ name: "Ada Beispiel", pi: 1, neueZeile: "HELFER" });
    expect((await uebersetzen(wahl(false), welt())).selbst[0].grund).toMatch(/keinen eindeutigen Platz/);
  });
  it("inzwischen hat jemand den Platz genommen : nichts wird dazugelegt, niemand steht zu viel da", async () => {
    const T = await uebersetzen(wahl(true, { [ORT]: [] }), welt()); expect(T.aktionen.filter((a) => a.werte && a.werte.neueZeile)).toEqual([]); expect(T.selbst[0].grund).toBe("Inzwischen ist Bert Beispiel dort eingeteilt.");
    const U = await uebersetzen(wahl(true, null), welt()); expect(U.aktionen.filter((a) => a.werte && a.werte.neueZeile)).toEqual([]); expect(U.selbst[0].grund).toMatch(/keinen eindeutigen Platz/);   // nicht bekannt, wer da stand : keine neue Zeile
  });
});
