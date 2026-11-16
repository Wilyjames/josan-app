// ZF-m3 (B.zf01, 07.11.2026 ; T41 · P1 P17) — la part Zeiterfassung : le champ de la pause DÉCLARÉE.
// Sous read_from["zeit:zf_mineurs"] ; AUS, ni champ ni pause saisie. La part LNW (lib/lnw.js) n'est pas de ce lot.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../../modules/zeitbefund/components/Zeiterfassung.jsx", import.meta.url), "utf8");

describe("ZF-m3 · le champ de la pause dans la Zeiterfassung", () => {
  it("la Zeiterfassung a un champ de saisie de la pause", () => {
    expect(src).toContain('data-anker="ze-ist-pause"');
  });
  it("… rendu SEULEMENT sous l'interrupteur (AUS : rien)", () => {
    const i = src.indexOf('data-anker="ze-ist-pause"');
    const avant = src.slice(Math.max(0, i - 400), i);
    expect(avant).toMatch(/\{zfm \? \(/);
    expect(src).toMatch(/const zfm = zfMineursAn\(\);/);
  });
  it("… et la pause saisie n'est lue que sous l'interrupteur", () => {
    expect(src).toMatch(/const pauseE = zfMineursAn\(\) \? z\.pauseEingabe : undefined;/);
    expect(src).toMatch(/onIst\(zfm \? \{ \.\.\.z, pauseEingabe: pause \} : z, von, bis\)/);
  });
});
