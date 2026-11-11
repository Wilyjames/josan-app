// Z1 (c-lohn1, 11.11.2026) — sous la règle Folgemonat, le Vormonat posé à la main déclenche de
// l'argent ; le Pflichtgrund doit être demandé (interrupteur lohn:azk_vormonat_grund_folgemonat).
import { describe, it, expect, beforeEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));
const { azkVormonatGrundNoetig, azkVormonatGrundFragen, AZK_VORMONAT_FOLGEMONAT_SCHALTER } = await import("../azkVormonatGrund.js");

const SD = { mitarbeiter: [] };   // tout par défaut : Abbau bezahlen AUS, Folgemonat dès 01.09.2026
beforeEach(() => { schalter.an = {}; });

describe("Z1 · Pflichtgrund du Vormonat sous la règle Folgemonat", () => {
  it("interrupteur AN : novembre 2026 (Folgemonat) demande le motif", async () => {
    schalter.an[AZK_VORMONAT_FOLGEMONAT_SCHALTER] = true;
    expect(azkVormonatGrundNoetig({ sd: SD, monat: "2026-11", eingabe: "10" })).toBe(true);
    let gefragt = false;
    const r = await azkVormonatGrundFragen({ sd: SD, monat: "2026-11", eingabe: "10", frageFn: async () => { gefragt = true; return { ok: true, text: "Übertrag" }; } });
    expect(gefragt).toBe(true);
    expect(r).toEqual({ ok: true, grund: "Übertrag" });
  });
  it("interrupteur AN : avant la règle (août 2026) rien ne change", () => {
    schalter.an[AZK_VORMONAT_FOLGEMONAT_SCHALTER] = true;
    expect(azkVormonatGrundNoetig({ sd: SD, monat: "2026-08", eingabe: "10" })).toBe(false);
  });
  it("interrupteur AUS : comme avant", () => {
    expect(azkVormonatGrundNoetig({ sd: SD, monat: "2026-11", eingabe: "10" })).toBe(false);
  });
});
