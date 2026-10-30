// K4-Lücke G26 (Audit 25 #5) — la liste des projets ne recalcule plus
// `projektIst` à chaque rendu (chaque frappe dans la recherche du registre) :
// un memo, et `weekEinsaetze` une fois par semaine pour tous les projets.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "../../modules/projekte/logic.js";
import { woche, projekt } from "./_welt.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const schirm = readFileSync(join(RACINE, "src/modules/projekte/components/ProjekteBereich.jsx"), "utf8");

describe("G26 · Projektliste mit Memo", () => {
  it("projektListeIst rechnet dasselbe wie projektIst + Korrektur + budgetStand je Projekt", () => {
    expect(typeof L.projektListeIst).toBe("function");
    const weeks = [woche({ tag: "10.08-16.08.26", monday: "2026-08-10", kaesten: 3 }),
      woche({ tag: "17.08-23.08.26", monday: "2026-08-17", pnr: "P-2" })];
    const p2 = { ...projekt, id: "pj2", pnr: "P-2", istKorrektur: { 100: 10 } };
    const nachtraege = [{ projektId: "pj1", status: "genehmigt", betrag: 200 }];
    const liste = L.projektListeIst({ weeks, projekte: [projekt, p2], kataloge: {}, nachtraege, bis: "2026-10-30" });
    for (const p of [projekt, p2]) {
      const ist = L.mitIstKorrektur(L.projektIst({ weeks, projekt: p, katalogKunde: {}, bis: "2026-10-30" }), p, {});
      expect(liste.get(p.id).ist).toEqual(ist);
      expect(liste.get(p.id).stand).toEqual(L.budgetStand(p, ist, nachtraege.filter((n) => n.projektId === p.id)));
    }
  });
  it("die Liste liest ein Memo und ruft projektIst nicht mehr im Rendern auf", () => {
    expect(schirm).toMatch(/const listeIst = useMemo\(\(\) => projektListeIst\(/);
    const liste = schirm.slice(schirm.indexOf("{projekte.map((p) => {"), schirm.indexOf("<BudgetBalken stand={pStand} />"));
    expect(liste.length).toBeGreaterThan(100);
    expect(liste).not.toMatch(/projektIst\(|budgetStand\(|mitIstKorrektur\(/);
  });
});
