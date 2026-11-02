// ============================================================
//  R3.3 · 27.10.2026 — Inhaber-Entscheid (Etappe 2, Punkt 7): die Audit-Probe
//  der Akte liest die Abweichungen ihrer Baustelle.
//
//  Register (Fix 3 dieser Runde), Mitarbeiter-Meldung und Demo-Welt legen
//  eine Abweichung als `ziel: { art: "baustelle", id: <Kastentitel> }` an.
//  AkteAnsicht fragte `nkFuerProbe` mit `{ art: "akte", id: <Akte-Nummer> }`:
//  die Zeile „Nichtkonformitäten“ der Audit-Probe blieb leer, obwohl die
//  Baustelle Abweichungen hatte. Jetzt fragt sie nach allen Namen der Grappe
//  (`postfachDerGruppe(...).namen`), ohne Doppelte.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { nkFuerBaustellen } from "../nichtkonformitaeten.js";

const nk = (id, name, am = "2026-10-05T08:00:00.000Z") => ({
  id, titel: id, erfasstAm: am, ziel: { art: "baustelle", id: name, bezeichnung: name }, massnahmen: [],
});
const ALLE = [
  nk("NK-1", "Musterstadt Hbf"),
  nk("NK-2", "Musterstadt Süd"),
  nk("NK-3", "Andernorts"),
  nk("NK-4", "Musterstadt Hbf", "2026-08-01T08:00:00.000Z"),
  { id: "NK-5", erfasstAm: "2026-10-05T08:00:00.000Z", ziel: { art: "akte", id: "AKTE-2026-0042" }, massnahmen: [] },
];

describe("R3.3 · Audit-Probe der Akte — Abweichungen der Baustelle", () => {
  it("alle Namen der Grappe, ohne Doppelte, in der Periode", () => {
    const r = nkFuerBaustellen(ALLE, { namen: ["Musterstadt Hbf", "Musterstadt Süd", "Musterstadt Hbf"],
      zeitraum: { von: "2026-10-01", bis: "2026-10-31" } });
    expect(r.map((x) => x.id).sort()).toEqual(["NK-1", "NK-2"]);
  });

  it("die Akte-Nummer zählt weiter mit, wenn ein Dossier sie trägt", () => {
    const r = nkFuerBaustellen(ALLE, { namen: ["Musterstadt Hbf"], akte: "AKTE-2026-0042" });
    expect(r.map((x) => x.id).sort()).toEqual(["NK-1", "NK-4", "NK-5"]);
  });

  it("ohne Namen und Akte: nichts (nie das ganze Register)", () => {
    expect(nkFuerBaustellen(ALLE, { namen: [] })).toEqual([]);
  });

  it("AkteAnsicht fragt nach den Namen der Grappe", () => {
    const src = readFileSync("src/modules/projekte/components/AkteAnsicht.jsx", "utf8");
    expect(src).toMatch(/q\.nichtkonformitaeten = nkFuerBaustellen\(nkQ\.data \|\| \[\], \{[^}]*bund/);
  });
});
