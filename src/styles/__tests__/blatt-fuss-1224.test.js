// 24.12.2026 — le bouton final d'une feuille reste visible. Mesuré dans Chromium à 390, 360 et 1440, clavier ouvert compris.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BLATT_FUSS_1224_CSS as CSS } from "../blattFuss1224.js";
import { LISTEN_BOX_1224_CSS } from "../listenBox1224.js";
const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("le geste final d'une feuille", () => {
  it("la règle entre dans la feuille commune, une fois, et seulement à l'écran", () => {
    expect(LISTEN_BOX_1224_CSS.split(CSS)).toHaveLength(2);
    for (const z of CSS.match(/@media[^{]+/g)) expect(z).toContain("screen");
    expect(CSS).not.toMatch(/!important|\.side|\.mobbar|\.tabbar/);
  });
  it("signature du véhicule : la rangée est la dernière du corps, donc elle colle", () => {
    expect(CSS).toContain(".kf-lt-akt):last-child:has(>.btn-prim)");
    for (const f of ["modules/fuhrpark/josanSheet.jsx", "modules/datencenter/components/DokumentPruefDialog.jsx"]) expect(lies(f)).toMatch(/className="(kf-lt-akt|m-actions)">/);
    expect(lies("modules/fuhrpark/josanSheet.jsx")).toMatch(/verbindlich unterschreiben"\)\}<\/button>\s*<button[^\n]+\s*<\/div>\s*<\/div>\s*<\/div>/);
  });
  it("Kontrollbogen : elle ne colle que si rien ne la suit", () => { expect(CSS).toContain('.kvb-akt[data-anker="kontrolle.aktionen"]:last-child{'); });
});
