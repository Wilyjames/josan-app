// A6 (23.12.2026) — un LN garde le numéro de SON Akte. Rangée comme fiche, elle devenait « [object Object] » pour tous,
// et le LN d'une Baustelle remplaçait celui d'une autre. Données inventées.
import { describe, expect, it } from "vitest";
import { lnwEntwurf } from "../lnw.js";

const einsaetze = ["2026-07-30", "2026-07-31"].map((datum, i) => ({ sid: `s${i}`, datum, name: "Test Mensch", funktion: "100 SI", von: "07:00", bis: "15:00", pause: 30, status: "ok" }));
const akteVon = (akte) => lnwEntwurf({ kunde: { name: "Kunde Muster", lnwTyp: "FWD" }, periode: { von: "2026-07-30", bis: "2026-07-31" }, einsaetze, kopf: { baustelle: "Musterstadt" }, akte }).entwurf.akte;

describe("LN : jede Baustelle behält ihren eigenen Nachweis", () => {
  it("die Akte kommt als Fiche oder als Nummer : gespeichert wird die Nummer", () => {
    expect(akteVon({ nummer: "AKTE-2026-0007", namen: ["Musterstadt"] })).toBe("AKTE-2026-0007");
    expect(akteVon("AKTE-2026-0008")).toBe("AKTE-2026-0008");
    for (const leer of [null, "", {}, { nummer: null }]) expect(akteVon(leer)).toBe(null);
  });
});
