// B.notif · AUDIT-2 G2 — l'en-tête d'un groupe ne compte pas ce que le groupe ouvert cache.
// Chefin, 1 Bericht critique : « Koordination 1 », et pas « GESCHÄFTSFÜHRUNG 1 ». DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gruppeSichtbareAnsichten, menueZentrale } from "../../modules/gemeinsam/zentralen.js";
import { gruppenZaehler } from "../../lib/menue.js";

const e = (id) => [id, id, ""];
const NAV = [["KOORDINATION", ["koord", "todosall"].map(e)], ["GESCHÄFTSFÜHRUNG", ["gfcockpit", "berichte"].map(e)]];
const file = { berichte: 1 };
const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

describe("G2 · le groupe compte ce que ses lignes visibles comptent", () => {
  it("montage : gfcockpit et berichte sont repliés sous la tête koord", () => {
    expect(menueZentrale("gfcockpit", NAV).kopf).toBe(false);
    expect(menueZentrale("berichte", NAV).kopf).toBe(false);
    expect(menueZentrale("koord", NAV).glieder).toEqual(expect.arrayContaining(["gfcockpit", "berichte"]));
  });
  it("la recette : GESCHÄFTSFÜHRUNG (rien de visible) vaut 0, KOORDINATION vaut 1", () => {
    expect(gruppenZaehler(gruppeSichtbareAnsichten(["gfcockpit", "berichte"], NAV), file, {}).zahl).toBe(0);
    expect(gruppenZaehler(gruppeSichtbareAnsichten(["koord", "todosall"], NAV), file, {}).zahl).toBe(1);
  });
  it("témoin : une entrée hors Zentrale se compte elle-même", () => {
    expect(gruppeSichtbareAnsichten(["eine-ansicht-ohne-zentrale"], NAV)).toEqual(["eine-ansicht-ohne-zentrale"]);
  });
  it("ROUGE tant que le jeton App.jsx n'est pas posé : l'en-tête passe par gruppeSichtbareAnsichten", () => {
    expect(app).toContain("const gz=gruppenZaehler(gruppeSichtbareAnsichten(items.map(it=>it[0]),NAV),menueGanz.f,menueGanz.a);");   // Z0 24.12 : la somme ganze, jamais celle qui monte encore (zahlFertig.js)
  });
});
