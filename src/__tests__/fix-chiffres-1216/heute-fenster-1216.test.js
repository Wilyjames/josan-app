// FIX-CHIFFRES 16.12.2026 — G6 / G11 (clé hotfix:heute_fenster_1216) : la Kette s'arrête à hier comme la Lage, et ce qui
// bloque se mesure dès aujourd'hui, comme la Lage (stundenKette.bedingungsEinsaetze). Clé AUS : l'objet d'hier, à l'octet.
import { describe, it, expect, vi, afterEach } from "vitest";

async function lade(karte) {
  vi.resetModules();
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  return import("../../modules/zwillingRegler/kettePremium/wahrheit.js");
}
afterEach(() => vi.resetModules());

describe("G6/G11 · une fenêtre", () => {
  it("clé AUS : bis = heute, à venir = demain (hier)", async () => {
    const w = await lade({});
    const z = w.zeitraum("2026-12-16");
    expect(z.bis).toBe("2026-12-16");
    expect(z.zukunft.von).toBe("2026-12-17");
    expect(z.text).toMatch(/16\.12\.2026$/);
  });
  it("clé AN : bis = hier (jours clos), à venir = dès aujourd'hui — la fin du Vorlauf ne bouge pas", async () => {
    const aus = (await lade({})).zeitraum("2026-12-16");
    const w = await lade({ "hotfix:heute_fenster_1216": "an" });
    const z = w.zeitraum("2026-12-16");
    expect(z.von).toBe(aus.von);
    expect(z.bis).toBe("2026-12-15");
    expect(z.text).toMatch(/15\.12\.2026$/);
    expect(z.zukunft.von).toBe("2026-12-16");
    expect(z.zukunft.bis).toBe(aus.zukunft.bis);
    expect(z.zukunft.text).toMatch(/16\.12\./);
  });
  it("le lundi : la semaine passée entière, rien de la semaine en cours n'est « perdu »", async () => {
    const w = await lade({ "hotfix:heute_fenster_1216": "an" });
    const z = w.zeitraum("2026-12-14");
    expect([z.von, z.bis]).toEqual(["2026-12-07", "2026-12-13"]);
  });
  it("fensterGrenzen : jour invalide → null (jamais d'exception)", async () => {
    const { fensterGrenzen } = await import("../../lib/hotfixHeuteFenster1216.js");
    expect(fensterGrenzen("x")).toBeNull();
    expect(fensterGrenzen("2027-01-01")).toEqual({ bis: "2026-12-31", zukunftVon: "2027-01-01" });
  });
});
