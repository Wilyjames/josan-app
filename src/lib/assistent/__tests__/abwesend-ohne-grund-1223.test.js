// S1-FRAGEN · 23.12.2026 : Josans Tagesantwort nennt den Grund einer Abwesenheit nur, wer ihn schon lesen darf. Mit und ohne Clé gleich (krank-wort-1223). Noms INVENTÉS.
import { describe, it, expect, vi } from "vitest";
const AN = vi.hoisted(() => ({ eins: true }));
vi.mock("../../../modules/planspielFassung/josan/schalter.js", async (o) => ({ ...(await o()), zwillingEinsAn: () => AN.eins }));
import { formulieren } from "../formulierung.js";
import { frageStellen } from "../faktenraum.js";
import { welt } from "../wissen/fragen/__tests__/welt.js";
const antwort = (drole) => { const f = formulieren(frageStellen("Wer arbeitet am 22.12.2026?", { drole, person: { name: "Probe Eins" } }, welt()), "de"); return [(f.saetze || []).filter((s) => s.block === "abwesend" && s.karte).map((s) => s.karte.pastille), JSON.stringify(f)]; };
describe("der Grund nur mit dem Recht", () => {
  it.each([[true], [false]])("Clé %s", (an) => {
    AN.eins = an;
    expect(antwort("chefin")[0]).toContain("Krank");
    const [k, t] = antwort("fuhrpark"); expect(k.length).toBeGreaterThan(0); expect(new Set(k)).toEqual(new Set(["Abwesend"])); expect(t).not.toMatch(/krank|GEHEIMER/i);
  });
});
