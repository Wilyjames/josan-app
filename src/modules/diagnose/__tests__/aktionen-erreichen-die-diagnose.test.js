// ============================================================
//  24.09.2026 — ⑥ « AKTIONEN » RESTAIT « NICHT GEPRÜFT » À L'ÉCRAN.
//
//  Lu sur le staging juste après la bascule de 07:49 (index-C6cFlrZZ) :
//  « ⓘ Nicht geprüft (keine Daten geladen): Aktionen ». La vue calculait
//  bien `aktionenFuerDiagnose(GATE_SWEEP)` et le passait à `diagnoseDaten`,
//  qui ne le recopiait pas : `diagnose()` ne recevait jamais rien. Le banc
//  des onze contrôles appelait `diagnose()` en direct et ne pouvait pas le
//  voir — le déclencheur manquant, une fois de plus.
//
//  KETTE : le VRAI registre du Gate Sweep, les vrais collecteurs, la vraie
//  `diagnoseDaten`, le vrai contrôle — exactement le chemin de DiagnoseView.
// ============================================================
import { describe, it, expect } from "vitest";
import GATE_SWEEP from "../../../diagnose/gate-sweep.json";
import { diagnoseDaten, aktionenFuerDiagnose, aktionenQuelleFuerDiagnose } from "../sammler.js";
import { diagnose } from "../../../lib/diagnose.js";

const kette = () => diagnose(diagnoseDaten({
  aktionen: aktionenFuerDiagnose(GATE_SWEEP),
  aktionenQuelle: aktionenQuelleFuerDiagnose(GATE_SWEEP),
}));

describe("KETTE · ⑥ reçoit le registre par le chemin de l'écran", () => {
  it("le contrôle s'exécute : « Aktionen » n'est plus dans les non-exécutés", () => {
    expect(aktionenFuerDiagnose(GATE_SWEEP), "le registre porte des portes écrivantes").not.toBe(null);
    expect(kette().nichtGeprueft).not.toContain("Aktionen");
  });

  it("son verdict dit d'où il vient et de quand", () => {
    const b = (kette().befunde || []).find((x) => x.pruefung === "aktionen_ohne_verlauf");
    expect(b, "un verdict ⑥ existe").toBeTruthy();
    const quelle = aktionenQuelleFuerDiagnose(GATE_SWEEP);
    expect(quelle).toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(JSON.stringify(b)).toContain(quelle);
  });

  it("témoin : sans registre, il reste honnêtement non exécuté", () => {
    expect(diagnose(diagnoseDaten({ aktionen: null })).nichtGeprueft).toContain("Aktionen");
  });
});
