import { describe, it, expect } from "vitest";
import { teil, bsPlan, kwTag } from "../teile/bsplan.js";
const w = (tag, ...titles) => ({ tag, blocks: [{ titles }] });
describe("planspielFassung · direkt · bsplan", () => {
  it("liest die Kalenderwoche aus dem Titel der Woche, auch über den Jahreswechsel", () => {
    expect(kwTag("21.12-27.12.26")).toBe("2026-W52"); expect(kwTag("28.12-03.01.27")).toBe("2026-W53"); expect(kwTag("04.01-10.01.27")).toBe("2027-W01"); expect(kwTag("29.12-04.01.26")).toBe("2026-W01"); expect(kwTag("Vorlage")).toBe(null); expect(kwTag(null)).toBe(null);
  });
  it("nimmt für eine leere Baustelle ihre letzte Woche, egal wie der Name geschrieben ist", () => {
    const weeks = [w("07.12-13.12.26", "Alpha  Bf"), w("28.12-03.01.27", "Beta"), w("14.12-20.12.26", "alpha bf"), w("Vorlage", "Alpha Bf")];
    expect(bsPlan({ "Alpha Bf": { objekte: [] }, Beta: { objekte: [{ id: 1 }] }, Gamma: { objekte: [] } }, weeks)).toEqual({ "Alpha Bf": "2026-W51", Gamma: null });
  });
  it("eine nicht gelesene Baustelle gilt nicht als leer", () => { expect(bsPlan({ A: { fehler: "x" }, B: { art: "fehler" }, C: null }, [w("07.12-13.12.26", "A", "B", "C")])).toEqual({}); });
  it("ohne Wochenplan ist der Teil ein Fehler, kein leerer Plan", async () => { await expect(teil.rechne({ IQ: {}, EINZEL: { bs: {} } })).rejects.toThrow(/nicht gelesen/); });
});
