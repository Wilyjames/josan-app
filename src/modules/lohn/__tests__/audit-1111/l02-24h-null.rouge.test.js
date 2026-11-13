// AUDIT-1111 Lohn · L02 (MAJEURE) — src/lib/lohn.js:1076 netMinutes : « 00:00–24:00 » paie 1380 min (23 h).
// Le commentaire l.1059-1066 : aucune Schicht de 24 h n'est légale, une telle saisie vaut zéro (07:00–07:00 = 0).
// ATTENDU : 0. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { netMinutes, lohnSchalterLeserSetzen, NETMIN_24H_NULL } from "../../../../lib/lohn.js";
describe("L02 .rouge · 24 h = saisie fausse = 0", () => {
  // interrupteur `lohn:netminutes_24h_null` EIN (A seul allume ; docs/schalter/lohn-netminutes-24h-null.md)
  beforeEach(() => lohnSchalterLeserSetzen((k) => k === NETMIN_24H_NULL));
  afterEach(() => lohnSchalterLeserSetzen(null));
  it("07:00–07:00 = 0 et 00:00–24:00 = 0", () => {
    expect(netMinutes("07:00", "07:00", "2026-11-02")).toBe(0);
    expect(netMinutes("00:00", "24:00", "2026-11-02")).toBe(0);   // prod : 1380
  });
});
describe("L02 · interrupteur AUS (livré éteint) : la paie d'avant, identique", () => {
  it("sans lecteur, ou lecteur à « aus » : 00:00–24:00 = 1380 comme avant, le reste inchangé", () => {
    for (const leser of [null, () => false]) {
      lohnSchalterLeserSetzen(leser);
      expect(netMinutes("00:00", "24:00", "2026-11-02")).toBe(1380);
      expect(netMinutes("07:00", "07:00", "2026-11-02")).toBe(0);
      expect(netMinutes("22:00", "24:00", "2026-11-02")).toBe(120);
      expect(netMinutes("22:00", "06:00", "2026-11-02")).toBe(450);
    }
    lohnSchalterLeserSetzen(null);
  });
  it("EIN ne touche que les 24 h pleines : 22:00–24:00, 22:00–06:00 inchangés", () => {
    lohnSchalterLeserSetzen((k) => k === NETMIN_24H_NULL);
    expect(netMinutes("22:00", "24:00", "2026-11-02")).toBe(120);
    expect(netMinutes("22:00", "06:00", "2026-11-02")).toBe(450);
    lohnSchalterLeserSetzen(null);
  });
});
