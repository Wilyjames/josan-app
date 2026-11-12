// ============================================================
//  M1.ba-02 · VT2609 #26 — la ligne Mitarbeiter du Zahlen-Cockpit ouvre le
//  profil de CETTE personne (règle (2) de le propriétaire, 04.09.2026 : « ligne par
//  Mitarbeiter … → le profil complet du Mitarbeiter »). Avant : `oeffne("stamm")`
//  sans but, les Stammdaten s'ouvraient sur la liste entière.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { stammZielFuer } from "../stammZiel.js";

describe("VT2609 #26 · Cockpit-Zeile → Stammdaten der Person", () => {
  it("die Zeile trägt die Person mit", () => {
    expect(stammZielFuer({ id: "ma-7", name: "Anna Fiktiv" })).toEqual(["stamm", { maId: "ma-7", name: "Anna Fiktiv" }]);
  });
  it("GfCockpit ruft oeffne mit dem Ziel, nicht nur mit der Ansicht", () => {
    const src = readFileSync(new URL("../components/GfCockpit.jsx", import.meta.url), "utf8");
    expect(src).toContain("klickbar(() => oeffne(...stammZielFuer(m)))");
    expect(src).not.toContain('klickbar(() => oeffne("stamm"))');
  });
  it("Zeuge: ohne Person bleibt es die Ansicht allein", () => {
    expect(stammZielFuer(null)).toEqual(["stamm"]);
    expect(stammZielFuer({ name: "  " })).toEqual(["stamm"]);
  });
});
