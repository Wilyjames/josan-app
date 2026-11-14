// AUDIT-1111 Lohn · lot 2 ⑦ (lohn.md:116) — `lib/dates.js#minutenSeitBasisRoh` dépend du fuseau de la MACHINE :
// en TZ=UTC, la nuit du 24./25.10.2026 (22:00–06:00, 9 h écoulées à Berlin) valait 8 h, soit 7,5 h nettes au lieu de 8,5 h.
// Le banc joue sous TZ=UTC et sous TZ=Europe/Berlin. Interrupteur `lohn:minuten_seit_basis_berlin` :
// EIN → les deux fuseaux donnent Berlin ; AUS → sous Berlin la lecture d'avant, identique. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { minutenSeitBasis, datesSchalterLeserSetzen, MINUTEN_BERLIN } from "../../dates.js";
import { netMinutes } from "../../lohn.js";
const TZ0 = process.env.TZ;
const zone = (tz) => { process.env.TZ = tz; };
afterAll(() => { zone(TZ0); datesSchalterLeserSetzen(null); });
const nacht = () => {
  // une Date neuve par fuseau (le cache par texte est contourné : la base est un objet)
  const basis = new Date(Date.UTC(2026, 9, 24, 10, 0));   // 24.10.2026, midi à Berlin comme à UTC
  return { bis: minutenSeitBasis(basis, 1, 360), von: minutenSeitBasis(basis, 0, 1320) };
};
describe("⑦ EIN · la nuit du changement d'heure ne dépend plus de la machine", () => {
  beforeAll(() => datesSchalterLeserSetzen((k) => k === MINUTEN_BERLIN));
  for (const tz of ["UTC", "Europe/Berlin", "America/New_York"]) {
    it(`TZ=${tz} : 22:00 → 06:00 = 540 min écoulées, 8,5 h nettes`, () => {
      zone(tz);
      const n = nacht();
      expect(n.bis - n.von).toBe(540);
      expect(netMinutes("22:00", "06:00", "2026-10-24")).toBe(510);
      expect(netMinutes("22:00", "06:00", "2026-10-14")).toBe(450);   // une nuit ordinaire ne bouge pas
      expect(netMinutes("22:00", "06:00", "2027-03-27")).toBe(390);   // fin mars : 7 h écoulées
    });
  }
});
describe("⑦ AUS (livré éteint) · sous Europe/Berlin, la paie d'avant", () => {
  beforeAll(() => { datesSchalterLeserSetzen(null); zone("Europe/Berlin"); });
  it("22:00 → 06:00 : 540 le 24.10, 480 un jour ordinaire, 420 fin mars", () => {
    const n = nacht();
    expect(n.bis - n.von).toBe(540);
    const b = new Date(Date.UTC(2026, 9, 14, 10, 0)), m = new Date(Date.UTC(2027, 2, 27, 10, 0));
    expect(minutenSeitBasis(b, 1, 360) - minutenSeitBasis(b, 0, 1320)).toBe(480);
    expect(minutenSeitBasis(m, 1, 360) - minutenSeitBasis(m, 0, 1320)).toBe(420);
  });
});
