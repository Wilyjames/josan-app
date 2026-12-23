// S1-FRAGEN · 23.12.2026 : Josans Tagesantwort nennt neben einem Namen nie den Grund einer Abwesenheit. Clé éteinte : les mots d'hier. Noms INVENTÉS.
import { describe, it, expect, vi, beforeEach } from "vitest";
const AN = vi.hoisted(() => ({ eins: true }));
vi.mock("../../../modules/planspielFassung/josan/schalter.js", async (o) => ({ ...(await o()), zwillingEinsAn: () => AN.eins }));
import { formulieren } from "../formulierung.js";
import { frageStellen } from "../faktenraum.js";
import { welt } from "../wissen/fragen/__tests__/welt.js";
const chefin = { drole: "chefin", person: { name: "Probe Eins" } };
const antwort = () => { const f = formulieren(frageStellen("Wer arbeitet am 22.12.2026?", chefin, welt()), "de"); return [(f.saetze || []).filter((s) => s.block === "abwesend" && s.karte).map((s) => s.karte.pastille), JSON.stringify(f)]; };
describe("abwesend, sonst nichts", () => {
  beforeEach(() => { AN.eins = true; });
  it("allumée : « abwesend », jamais le motif", () => { const [k, t] = antwort(); expect(k.length).toBeGreaterThan(0); expect(new Set(k)).toEqual(new Set(["abwesend"])); expect(t).not.toMatch(/krank|GEHEIMER/i); });
  it("éteinte : comme hier", () => { AN.eins = false; expect(antwort()[0]).toContain("Krank"); });
});
