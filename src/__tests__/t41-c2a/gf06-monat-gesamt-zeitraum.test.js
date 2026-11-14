// ============================================================
//  GF-06 (train 41, couloir C2a) — dans « Monat & Statistik », la vue
//  « Gesamt » dit le TRIMESTRE des semaines chargées (« Q4/2026 »), sous
//  read_from["statistik.quartal_sprung"] (la même clé que le saut Quartal →
//  Quartalsbilanz d'App.jsx). AUS : rien ne change. Monde inventé.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { quartalSprungAn, QUARTAL_SPRUNG_SCHALTER } from "../../modules/statistik/monatSchalter.js";
import { quartalLabel } from "../../lib/dates.js";

const M = readFileSync(new URL("../../modules/statistik/MonatView.jsx", import.meta.url), "utf8");
afterEach(() => _readFromFuerBank(null));

describe("GF-06 · le trimestre de la vue Gesamt", () => {
  it("la clé est celle du saut d'App.jsx, AUS par défaut", () => {
    expect(QUARTAL_SPRUNG_SCHALTER).toBe("statistik.quartal_sprung");
    _readFromFuerBank({}); expect(quartalSprungAn()).toBe(false);
    _readFromFuerBank({ [QUARTAL_SPRUNG_SCHALTER]: "an" }); expect(quartalSprungAn()).toBe(true);
  });
  it("le libellé n'est rendu que sous EIN, à côté de « Gesamt — alle geladenen Wochen »", () => {
    expect(M).toContain('{tt("Gesamt — alle geladenen Wochen")}</span></div>{quartalSprungAn()&&quartalLabel(data)&&<span className="fns" data-anker="monat.gesamt-zeitraum">{quartalLabel(data)}</span>}');
    expect(M).toContain('import { monatIstAn, quartalSprungAn } from "./monatSchalter.js";');
  });
  it("quartalLabel : vide sans semaines (rien n'est affiché)", () => {
    expect(quartalLabel({ weeks: [] })).toBe("");
    expect(quartalLabel(null)).toBe("");
  });
});
