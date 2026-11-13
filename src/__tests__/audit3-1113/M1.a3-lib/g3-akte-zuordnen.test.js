// ============================================================
//  A3-lib-08 — akteZuordnen : le dossier choisi prend la grappe, l'autre la
//  rend (et garde son numéro). Un numéro hors des candidats : refus motivé.
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { akteZuordnen, akteFuerGruppe, AKTE_UNBEKANNT } from "../../../lib/akte.js";

const reg = { zaehler: {}, eintraege: [
  { nummer: "AK-1", schluessel: ["a:a-1001", "n:bau-nord-fiktiv"], baustelle: "BAU-NORD-FIKTIV" },
  { nummer: "AK-2", schluessel: ["a:a-2002", "n:bau-sued-fiktiv"], baustelle: "BAU-SUED-FIKTIV" },
] };
const gruppe = { baustelle: "BAU-NORD-FIKTIV", namen: ["BAU-SUED-FIKTIV"], anrs: ["A-1001", "A-2002"] };
const ALLE = ["a:a-1001", "a:a-2002", "n:bau-nord-fiktiv", "n:bau-sued-fiktiv"];

describe("A3-lib-08 · akteZuordnen", () => {
  it("le dossier choisi prend toutes les clés ; l'autre les rend et garde son numéro", () => {
    const r = akteZuordnen(reg, gruppe, "AK-1", new Date("2026-11-13T10:00:00Z"));
    expect(r.ok).toBe(true);
    const ak1 = r.register.eintraege.find((e) => e.nummer === "AK-1"), ak2 = r.register.eintraege.find((e) => e.nummer === "AK-2");
    expect(ak1.schluessel).toEqual(ALLE);
    expect(akteFuerGruppe(r.register, gruppe).nummer).toBe("AK-1");
    expect(ak2.schluessel).toEqual([]);
    expect(r.register.eintraege.map((e) => e.nummer)).toEqual(["AK-1", "AK-2"]);
  });
  it("un numéro qui n'est pas candidat est refusé avec son motif, rien ne change", () => {
    const r = akteZuordnen(reg, gruppe, "AK-9");
    expect(r.ok).toBe(false);
    expect(r.grund).toBe(AKTE_UNBEKANNT);
    expect(r.register.eintraege).toEqual(reg.eintraege);
  });
});
