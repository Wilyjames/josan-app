// 12.11.2026 · M1.ba-04 — aup-uk-03 (M2 unterkunft-projekte, routé par M1.ba-06). Le Belegungsbuch d'une SEMAINE comptait le loyer
// du MOIS entier (pas de prorata) et « Kosten je Kopf und Nacht » sortait ×4. Banc rouge de M2 repris, chiffres exacts en plus.
// Bail 1000 €/mois, 2 têtes tout novembre. KW 46 (09.–15.11) : 7/30 du mois = 233,33 € ; 14 nuits → 16,67 € par tête et nuit.
// Témoins : le mois entier reste 1000 € ; une période à cheval sur deux mois prend sa part de chacun.
import { describe, it, expect } from "vitest";
import { belegungsbuch } from "../buecher/unterkunft.js";
import { periodeSpanne } from "../logic.js";

const welt = () => ({
  unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Test (erfunden)", plaetze: 2, belegungen: [
    { id: "b1", mitarbeiterId: "m1", name: "Person A (erfunden)", von: "2026-10-01", bis: "2026-12-31" },
    { id: "b2", mitarbeiterId: "m2", name: "Person B (erfunden)", von: "2026-10-01", bis: "2026-12-31" }] }] },
  vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "", betrag: 1000, status: "Aktiv" }],
  zuordnungen: [], zahlungen: [],
});
const posten = (spanne) => {
  const buch = belegungsbuch(welt(), { spanne, jetzt: new Date("2026-12-31T12:00:00") }).buch;
  const z = buch.objekte[0].bloecke.find((b) => /^Zusammenfassung/.test(b.titel || ""));
  return Object.fromEntries((z.zeilen || []).map((r) => [r[0], String(r[1])]));
};
const geld = (s) => Number(String(s).replace(/[^0-9,.-]/g, "").replace(/\./g, "").replace(",", "."));

describe("aup-uk-03 · le coût d'une période est la part de la période", () => {
  it("KW 46 : 7/30 du loyer, et 1/14 de cette part par tête et par nuit", () => {
    const p = posten(periodeSpanne({ art: "woche", datum: "2026-11-11" }));
    expect(p["Nächte im Zeitraum"]).toBe("14");
    expect(geld(p["Kosten laut Verträgen"])).toBeCloseTo(233.33, 2);
    expect(geld(p["Kosten je Kopf und Nacht"])).toBeCloseTo(16.67, 2);
  });
  it("témoin · le mois entier reste le loyer du mois", () => {
    const p = posten(periodeSpanne({ art: "monat", datum: "2026-11-11" }));
    expect(geld(p["Kosten laut Verträgen"])).toBeCloseTo(1000, 2);
  });
  it("à cheval sur deux mois : la part de chacun (29.–31.10 = 3/31, 01.–04.11 = 4/30)", () => {
    const p = posten({ art: "frei", von: "2026-10-29", bis: "2026-11-04" });
    expect(geld(p["Kosten laut Verträgen"])).toBeCloseTo(1000 * 3 / 31 + 1000 * 4 / 30, 1);
  });
});
