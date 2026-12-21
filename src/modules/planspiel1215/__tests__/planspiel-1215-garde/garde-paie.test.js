// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ① : la paie est grise, jamais jouée, jamais importée.
//  Aucun fichier de src/modules/planspiel1215/** (bancs compris) n'importe lohn*, lohnsaetze, src/lib/lohn*,
//  src/modules/lohn/** ni AbwesenheitenView ; lecteurs et gestes n'importent pas la Machbarkeit.
// ============================================================
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht } from "./_garde.js";
import { regelPaie, regelMachbarkeit, istLohnPfad } from "./_regeln.js";

const F = "src/modules/planspiel1215/host/Probe.jsx";
describe("H4 ① paie — la règle mord", () => {
  it("chaque forme d'import de la paie est vue, avec le fichier fautif nommé", () => {
    for (const q of [
      'import { x } from "../../../lib/lohn.js";',
      'import S from "../../../lib/lohnsaetze.js";',
      'export { a } from "../../lohn/components/LohnBereich.jsx";',
      'const m = await import("../../abwesenheit/components/AbwesenheitenView.jsx");',
      'const r = require("../../zwillingZustand/lohnPruefung.js");',
      'import "../../../lib/lohnWocheSchaetzung";',
    ]) {
      const b = regelPaie(F, q);
      expect(b.length, q).toBe(1);
      expect(bericht(b)).toContain(F);
    }
    expect(regelPaie(F, 'import { tt } from "../../../i18n.js"; import { x } from "../lesen/ablaeufe.js";')).toEqual([]);
    expect(istLohnPfad("src/modules/lohn/x/y.js")).toBe(true);
    expect(istLohnPfad("src/modules/planspiel1215/lesen/regelkreis.js")).toBe(false);
  });
  it("Machbarkeit : vue dans lesen/ et gesten/, pas ailleurs", () => {
    const q = 'import { m } from "../../../lib/zwilling/machbarkeit.js";';
    expect(regelMachbarkeit("src/modules/planspiel1215/lesen/wasWaere.js", q).length).toBe(1);
    expect(regelMachbarkeit("src/modules/planspiel1215/gesten/soll.js", q).length).toBe(1);
    expect(regelMachbarkeit("src/modules/planspiel1215/host/Planspiel.jsx", q)).toEqual([]);
  });
});

describe("H4 ① paie — tout src/modules/planspiel1215/**", () => {
  it("aucun import de la paie", () => { expect(bericht(pruefeAlle(regelPaie))).toBe(""); });
  it("lecteurs et gestes : aucune Machbarkeit", () => { expect(bericht(pruefeAlle(regelMachbarkeit))).toBe(""); });
});
