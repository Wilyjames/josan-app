// BA-05 · VT2609 material-13 : « Menge korrigieren » dit le mois clos AVANT
// d'ouvrir la boîte (la porte refusait APRÈS que l'homme a tout saisi).
// Un écran se prouve par sa source.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

describe("mengeKorrigieren · le mois d'abord", () => {
  it("interroge abschlussRepository.istGeschlossen avant zahlUndGrund, et s'arrête", () => {
    const i = VERF.indexOf("const mengeKorrigieren = async");
    const vor = VERF.slice(i, VERF.indexOf("zahlUndGrund(", i));
    expect(vor).toMatch(/abschlussRepository\.istGeschlossen\(monat\)/);
    expect(vor).toMatch(/if \(zu\) \{ toast[\s\S]*?\"err\"\); return; \}/);
  });
  it("la phrase est celle de la porte (repository monatSperrePruefen)", () => {
    const repo = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(repo).toMatch(/ist geschlossen — \$\{was\} nicht mehr möglich\. Erst den Monatsabschluss öffnen\./);
    expect(VERF).toMatch(/ist geschlossen — Menge korrigieren nicht mehr möglich\. Erst den Monatsabschluss öffnen\./);
  });
});

describe("MaterialScan · VT2609 material-9", () => {
  it("l'anti-double-scan vit au niveau du module, pas dans un useRef local", () => {
    const SCAN = readFileSync(new URL("../components/MaterialScan.jsx", import.meta.url), "utf8");
    expect(SCAN).not.toMatch(/const letzterScan = useRef\(/);
    expect(SCAN).toMatch(/^const LETZTER_SCAN = \{ current: \{ code: "", ts: 0 \} \};/m);
  });
});
