// Z1 · 25.12.2026 — Smart aus « Start » : der Plan wird gelesen, wenn ihn noch niemand gelesen hat ; die Karte « Gesamtschleife » behält, was gelesen ist.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import { standMitWoche } from "../../modules/v2/anschluss/wocheSelbst1221.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";

describe("standMitWoche", () => {
  beforeEach(() => _appStandLeeren()); afterEach(() => _appStandLeeren());
  const legen = () => appStandMelden({ weeks: [{ tag: "21.12-27.12.26" }], sd: {} }, { an: () => true });
  it("kein Plan da : einmal lesen, dann der Plan", async () => { const f = vi.fn(async () => { legen(); }); expect((await standMitWoche(f)).weeks).toHaveLength(1); expect(f).toHaveBeenCalledWith({ sofort: true }); });
  it("schon da : keine Lesung", async () => { legen(); const f = vi.fn(); expect((await standMitWoche(f)).weeks).toHaveLength(1); expect(f).not.toHaveBeenCalled(); });
  it("Lesung gefallen oder kein Recht : null, nie ein erfundener Plan", async () => { expect(await standMitWoche(async () => false)).toBeNull(); });
  it("beide Rechnungen von Smart gehen durch diese Tür", () => {
    for (const f of ["einsatzsteuerung/besterPlan/rechnen.js", "zwillingNacht/rechnen.js"]) expect(fs.readFileSync("src/modules/" + f, "utf8")).toContain("await WS.standMitWoche()");
  });
});
