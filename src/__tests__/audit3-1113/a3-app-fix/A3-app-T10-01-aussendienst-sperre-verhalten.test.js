// A3-app-T10-01 (porteur, 13.11) — la garde du mois clos du bouton « Außendienst », EXERCÉE (pas lue dans le source).
// AUS (défaut) : rien n'est lu, "" ; EIN : mois clos → refus nommé ; lecture tombée ou pas sûre → refus « nicht lesbar ».
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { aussendienstMonatSperre, aussendienstMonatssperreAn, AUSSENDIENST_MONATSSPERRE_SCHALTER }
  from "../../../modules/lohn/components/nachweis/AussendienstKnopf.jsx";

describe("A3-app-T10-01 · aussendienstMonatSperre", () => {
  it("le nom de l'interrupteur et AUS par défaut", () => {
    expect(AUSSENDIENST_MONATSSPERRE_SCHALTER).toBe("lohn.aussendienst_monatssperre");
    expect(aussendienstMonatssperreAn({})).toBe(false);
    expect(aussendienstMonatssperreAn({ "lohn.aussendienst_monatssperre": "ein" })).toBe(true);
  });
  it("AUS : rien n'est lu, le geste passe", async () => {
    let gelesen = 0;
    const s = await aussendienstMonatSperre("2026-12-03", { an: false, istGeschlossen: async () => { gelesen++; return true; } });
    expect(s).toBe(""); expect(gelesen).toBe(0);
  });
  it("EIN : mois clos → refus qui nomme le mois", async () => {
    const s = await aussendienstMonatSperre("2026-12-03", { an: true, istGeschlossen: async (m) => m === "2026-12", sicher: () => true });
    expect(s).toContain("2026-12"); expect(s).toContain("geschlossen");
  });
  it("EIN : mois ouvert et lu → passe", async () => {
    expect(await aussendienstMonatSperre("2027-01-04", { an: true, istGeschlossen: async () => false, sicher: () => true })).toBe("");
  });
  it("EIN : lecture tombée ou pas sûre → traité comme clos, et le dit (décision b)", async () => {
    const a = await aussendienstMonatSperre("2026-12-03", { an: true, istGeschlossen: async () => { throw new Error("x"); }, sicher: () => true });
    const b = await aussendienstMonatSperre("2026-12-03", { an: true, istGeschlossen: async () => false, sicher: () => false });
    for (const s of [a, b]) { expect(s).toContain("nicht lesbar"); expect(s).not.toMatch(/Monat 2026-12 ist geschlossen/); }
  });
});
