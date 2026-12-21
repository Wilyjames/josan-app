// ============================================================
//  11.11.2026 · M1.ba-01 — audit Wortlaut, clause 558 ③ (06.11, Inhaber : « ça doit être eindeutig… ça doit être
//  Wochenplan bestätigen ») : « Le geste de la semaine dit toujours « Wochenplan bestätigen » ». Le Plan actif du
//  Mitarbeiter (maDesign2, MQ2.plan) disait encore « ✓✓ Ganze Woche bestätigen » dans sa bande « N Schichten warten ».
//  Le mot vient d'UN endroit (WOCHENPLAN_KNOPF, ma/maPlanLogik.js), comme naechsteAktion.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { WOCHENPLAN_KNOPF } from "../../ma/maPlanLogik.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const code = PLAN.split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

describe("Wortlaut 558 ③ · un seul mot pour le geste de la semaine", () => {
  it("le mot de la maison est « Wochenplan bestätigen »", () => { expect(WOCHENPLAN_KNOPF).toBe("Wochenplan bestätigen"); });
  it("le Plan du Mitarbeiter n'écrit plus « Ganze Woche bestätigen » ; le bouton de la semaine lit WOCHENPLAN_KNOPF", () => {
    expect(code).not.toContain('tt("Ganze Woche bestätigen")');
    expect(code).toMatch(/onClick=\{wocheOk\}>✓✓ \{tt\(WOCHENPLAN_KNOPF\)\}<\/button>/);
  });
});
