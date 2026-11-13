// ROUGE VOULU (audit transverse 11.11, ancien constat RAPPORT-L04 « A ROUTER » n°15, jamais corrigé) :
// src/lib/navigation/adresse.js — `isoJahr` (copie privée) lit l'année en heure LOCALE
// (setDate/getFullYear) alors que `isoWeek` lit le calendrier de Berlin. À l'ouest de UTC,
// le lundi 29.12.2025 (KW 1 de 2026) donne l'adresse « kw1-2025 » : le lien pointe une
// semaine d'un an trop tôt. À verdir en lisant l'année ISO sur le même calendrier que isoWeek.
import { describe, it, expect, beforeAll, afterAll } from "vitest";

const avant = process.env.TZ;
let kwSegment;
beforeAll(async () => {
  process.env.TZ = "America/Los_Angeles";
  ({ kwSegment } = await import("../../lib/navigation/adresse.js"));
});
afterAll(() => { process.env.TZ = avant; });

describe("T-01 · kwSegment : l'année ISO ne dépend pas du fuseau de l'appareil", () => {
  it("le fuseau de l'essai est bien à l'ouest de UTC", () => {
    expect(new Date("2025-12-29T00:00:00Z").getTimezoneOffset()).toBeGreaterThan(0);
  });
  it("lundi 29.12.2025 → kw1-2026 (comme sous Berlin)", () => {
    expect(kwSegment("2025-12-29")).toBe("kw1-2026");
  });
});
