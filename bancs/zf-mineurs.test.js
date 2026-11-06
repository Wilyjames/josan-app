// AUDIT ZEITERFASSUNG · Mineurs. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { abwesenheitUeberschneidung } from "../../modules/abwesenheit/logic.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js";

describe("ZF-m1 · le garde-fou « un jour ne compte jamais deux fois » et la graphie", () => {
  const da = [{ id: "u1", typ: "urlaub", name: "Anna Muster", maId: "m-1", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt" }];
  it("témoin : même graphie → conflit", () => {
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
  it("double espace (saisie bureau) → conflit aussi", () => {
    // logic.js:676 compare trim().toLowerCase() sans réduire les espaces ni lire maId ;
    // deckung.js:51 (norm) et gleicherName les réduisent : deux règles pour un même nom.
    expect(abwesenheitUeberschneidung(da, { typ: "urlaub", name: "Anna  Muster", von: "2026-11-18", bis: "2026-11-18" })).not.toBe(null);
  });
});

describe("ZF-m2 · Krank un samedi PLANIFIÉ (à confirmer par le propriétaire)", () => {
  it("le samedi planifié et non travaillé pour cause de Krank apparaît dans les journées payées", () => {
    const ma = { id: "m-1", name: "Anna Muster", vertrag: "vollzeit" };
    const k = { id: "k1", typ: "krank", name: "Anna Muster", von: "2026-11-14", bis: "2026-11-14", status: "genehmigt", fileId: "f" };
    const einsaetze = [{ name: "Anna Muster", date: new Date(2026, 10, 14), von: "07:00", bis: "15:00", net: 450 }];
    const t = kategorienAusDaten({ monat: "2026-11", ma, antraege: [k], einsaetze });
    expect(t.some((x) => x.datum === "2026-11-14" && x.kuerzel === "Krank")).toBe(true);   // prod : jeTag saute samedi/dimanche (nachweis.js:1170)
  });
});
