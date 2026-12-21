// ============================================================
//  HF 22.11.2026 (M3) — la leiste STEUERUNG (T45.5) ne doit pas pousser
//  l'entête de l'écran (ordre du propriétaire, capture « STEUERUNG —
//  Projektmanagement · nicht gemessen »). Clé neuve AUS :
//  gf:abteilung_steuerung_unten_1122.
//   AUS : la leiste reste à sa place d'avant (en tête), une seule montée.
//   AN  : elle est rendue EN BAS, après le contenu, avant la bande Josan.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const MOD = new URL("../../modules/koordination/gfSteuerungUnten.js", import.meta.url);
const L = APP.split("\n");
const sites = () => L.map((z, i) => [i, z]).filter(([, z]) => /<GfAbteilungLeiste view=\{view\}/.test(z));

describe("HF gf:abteilung_steuerung_unten_1122 · le module", () => {
  it("existe et lit sa clé, === true seulement", async () => {
    expect(existsSync(MOD)).toBe(true);
    const m = await import("../../modules/koordination/gfSteuerungUnten.js");
    expect(m.GF_STEUERUNG_UNTEN_SCHALTER).toBe("gf:abteilung_steuerung_unten_1122");
    const src = readFileSync(MOD, "utf8");
    expect(src).toMatch(/schalterAn\(GF_STEUERUNG_UNTEN_SCHALTER\) === true/);
    expect(m.gfSteuerungUntenAn()).toBe(false);   // AUS par défaut : clé absente de la carte
  });
});

describe("HF gf:abteilung_steuerung_unten_1122 · l'hôte (App.jsx)", () => {
  it("deux places EXCLUSIVES : en tête sous AUS (!an), en bas sous AN", () => {
    const s = sites();
    expect(s.length).toBe(2);
    const [[iOben, zOben], [iUnten, zUnten]] = s;
    expect(zOben).toContain("{!gfSteuerungUntenAn()&&<GfAbteilungLeiste view={view}");
    expect(zUnten).toContain("{gfSteuerungUntenAn()&&<GfAbteilungLeiste view={view}");
    expect(iUnten).toBeGreaterThan(iOben);
  });
  it("en bas = après tout le contenu des vues, juste avant la bande Josan et </main>", () => {
    const [, [iUnten, zUnten]] = sites();
    expect(zUnten.indexOf("gfSteuerungUntenAn()&&<GfAbteilungLeiste")).toBeLessThan(zUnten.indexOf('data-anker="josan-band-ende"'));
    expect(L[iUnten + 1].trim()).toBe("</main>");
    const derniereVue = L.map((z, i) => [i, z]).filter(([i, z]) => i < iUnten && /\{view==="[a-z]+"&&/.test(z)).pop();
    expect(derniereVue[0]).toBeLessThan(iUnten);
  });
  it("les mêmes props aux deux places (rien de lu en plus ni en moins)", () => {
    const [[, a], [, b]] = sites();
    const props = (z) => z.slice(z.indexOf("<GfAbteilungLeiste view={view}"), z.indexOf("/>", z.indexOf("<GfAbteilungLeiste view={view}")) + 2);
    expect(props(a)).toBe(props(b));
  });
  it("l'import est présent", () => {
    expect(APP).toMatch(/import \{ gfSteuerungUntenAn \} from "\.\.\/modules\/koordination\/gfSteuerungUnten\.js";/);
  });
});
