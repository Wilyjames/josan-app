// 24.12.2026 — le dépôt des Abrechnungen propose le mois dont il en manque, pas le mois en cours.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { abrechnungMonat } from "../../modules/lohn/abrechnungMonat.js";
const P = [{ id: "m1", name: "A" }, { id: "m2", name: "B" }], da = (maId, monat) => ({ maId, monat });
describe("le mois proposé", () => {
  it("décembre, novembre incomplet : novembre ; complet : décembre ; en janvier : décembre de l'année d'avant", () => {
    expect(abrechnungMonat("2026-12", [], P)).toBe("2026-11"); expect(abrechnungMonat("2026-12", [da("m1", "2026-11")], P)).toBe("2026-11");
    expect(abrechnungMonat("2026-12", [da("m1", "2026-11"), da("m2", "2026-11")], P)).toBe("2026-12"); expect(abrechnungMonat("2027-01", [], P)).toBe("2026-12");
  });
  it("entré après, ou parti avant ce mois : il ne manque rien ; une vieille ligne sans fiche compte par le nom", () => {
    const Q = [P[0], { id: "m3", name: "C", eintritt: "2026-12-01" }, { id: "m4", name: "D", austritt: "2026-10-31" }];
    expect(abrechnungMonat("2026-12", [da("m1", "2026-11")], Q)).toBe("2026-12"); expect(abrechnungMonat("2026-12", [{ name: "A", monat: "2026-11" }], [P[0]])).toBe("2026-12");
  });
  it("l'écran s'en sert", () => { const A = fs.readFileSync("src/legacy/App.jsx", "utf8"); expect(A.slice(A.indexOf("function LohnView("), A.indexOf("function LNView("))).toContain("useState(()=>abrechnungMonat(ft3Monat(ft3()),lohn,mas))"); });
});
