// AUDIT 1111 · aup-uk-03 — Le Belegungsbuch d'une SEMAINE compte le loyer d'un MOIS
// entier : buecher/unterkunft.js additionne monatsKostenAm pour chaque mois
// touché par la période, sans prorata, puis divise par les nuits de la seule
// semaine (« Kosten je Kopf und Nacht »).
import { describe, it, expect } from "vitest";
import { belegungsbuch } from "../../modules/dokumentation/buecher/unterkunft.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";

const welt = () => ({
  unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Test", plaetze: 2, belegungen: [
    { id: "b1", mitarbeiterId: "m1", name: "Person A", von: "2026-11-01", bis: "2026-11-30" },
    { id: "b2", mitarbeiterId: "m2", name: "Person B", von: "2026-11-01", bis: "2026-11-30" }] }] },
  vertraege: [{ id: "v1", unterkunftId: "u1", von: "2026-01-01", bis: "", betrag: 1000, status: "Aktiv" }],
  zuordnungen: [], zahlungen: [],
});

function posten(buch) {
  const z = buch.objekte[0].bloecke.find((b) => /^Zusammenfassung/.test(b.titel || ""));
  return Object.fromEntries((z.zeilen || []).map((r) => [r[0], r[1]]));
}

describe("aup-uk-03 · le coût d'une semaine est la part de la semaine", () => {
  it("KW 46/2026, bail 1000 €/mois, 2 têtes : ni 1000 € ni 71,43 € par nuit", () => {
    const spanne = periodeSpanne({ art: "woche", datum: "2026-11-11" });
    const p = posten(belegungsbuch(welt(), { spanne, jetzt: new Date("2026-11-16T12:00:00") }).buch);
    expect(String(p["Nächte im Zeitraum"])).toBe("14");
    expect(String(p["Kosten laut Verträgen"])).not.toMatch(/^1\.000,00/);
    expect(String(p["Kosten je Kopf und Nacht"])).not.toMatch(/^71,43/);
  });
});
