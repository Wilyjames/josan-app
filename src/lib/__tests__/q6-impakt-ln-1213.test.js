// ============================================================
//  Z1 · Q6 (13.12.2026) — concept 16.2 : l'impact d'une absence nomme aussi le Leistungsnachweis incomplet.
//  Clé zwilling:q6_konzept_1213. AN : un LN par (chantier, jour) des Schichten touchées, + la proposition.
//  AUS (absente, « aus », « AN ») : l'impact d'hier, au caractère près. Les détails médicaux ne sortent jamais.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const EIN = [
  { name: "Person A (erfunden)", baustelle: "Baustelle Nord", datum: "2026-12-14", status: "" },
  { name: "Person A (erfunden)", baustelle: "Baustelle Nord", datum: "2026-12-14", status: "" },   // même LN (même chantier, même jour)
  { name: "Person A (erfunden)", baustelle: "Baustelle Süd", datum: "2026-12-15", status: "" },
  { name: "Person A (erfunden)", baustelle: "Baustelle Süd", datum: "2026-12-16", status: "storniert" },   // annulée : rien
  { name: "Person B (erfunden)", baustelle: "Baustelle Nord", datum: "2026-12-14", status: "" },
];
const ABW = { name: "Person A (erfunden)", von: "2026-12-14", bis: "2026-12-16", grund: "Krank (Diagnose X)" };

async function impakt(karte) {
  vi.resetModules();
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const { abwesenheitsImpakt } = await import("../impakt.js");
  return abwesenheitsImpakt({ abwesenheit: ABW, einsaetze: EIN });
}
afterEach(() => vi.resetModules());

describe("Q6 · 16.2 le LN incomplet dans l'impact d'une absence", () => {
  it("AN : deux LN (Nord 14.12, Süd 15.12), la Schicht annulée ne compte pas, aucun motif médical", async () => {
    const x = await impakt({ "zwilling:q6_konzept_1213": "an" });
    const ln = x.betroffen.find((b) => b.bereich === "leistungsnachweis");
    expect(ln).toMatchObject({ anzahl: 2, text: "2 Leistungsnachweis(e) ohne diese Stunden" });
    expect(ln.details).toEqual(["Baustelle Nord · 2026-12-14", "Baustelle Süd · 2026-12-15"]);
    expect(x.vorschlaege.some((v) => v.bereich === "leistungsnachweis")).toBe(true);
    expect(JSON.stringify(x)).not.toMatch(/Diagnose|Krank/);
  });
  it("AUS (absente, « aus », « AN ») : l'impact d'hier, identique", async () => {
    const ohne = await impakt({});
    expect(ohne.betroffen.some((b) => b.bereich === "leistungsnachweis")).toBe(false);
    for (const v of ["aus", "AN"]) expect(await impakt({ "zwilling:q6_konzept_1213": v })).toEqual(ohne);
  });
});
