// P098-5 (A.l-p098) — la boîte « DATEV-Export — keine Datei » est une QUESTION,
// pas une suppression : `gefahr: false`. Et une liste vide ne plante pas ;
// « Zur Akte » n'est promis que si l'on peut ouvrir l'Akte.
import { describe, it, expect, beforeEach } from "vitest";
import { setActiveLang } from "../../../i18n.js";
import { bueroOhneSatzVerweigern } from "../bueroPlausi.js";

beforeEach(() => setActiveLang("de"));
const L = [{ maId: "m1", name: "ERFUNDEN", stunden: 4, text: "ERFUNDEN — 4 h", ziel: { view: "loehne" } }];

describe("P098-5 · bueroOhneSatzVerweigern", () => {
  it("demande une question SANS danger", async () => {
    let q = null;
    expect(await bueroOhneSatzVerweigern(L, { frage: async (o) => { q = o; return false; }, oeffne: () => {} })).toBe(false);
    expect(q.gefahr).toBe(false);
    expect(q.okLabel).toContain("Zur Akte");
  });
  it("sans `oeffne`, le bouton ne promet pas l'Akte", async () => {
    let q = null;
    await bueroOhneSatzVerweigern(L, { frage: async (o) => { q = o; return true; } });
    expect(q.okLabel).toBe("OK");
  });
  it("liste vide : false, sans plantage", async () => {
    expect(await bueroOhneSatzVerweigern([], { frage: async () => true })).toBe(false);
  });
});
