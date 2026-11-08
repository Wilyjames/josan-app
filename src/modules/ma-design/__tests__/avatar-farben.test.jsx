// ============================================================
//  08.11.2026 · MA-DESIGN (A 10:45Z, tolérance --lila REFUSÉE) — les avatars de Heute prennent les couleurs de l'image :
//  ① Neu in Team (Dispo, fils de Schicht) et 2e avatar des Kontakte : --mx-avatar-neu = #5C6AD4 (indigo de dk-heute.png),
//     3e avatar des Kontakte : --mx-avatar-see = #3C7B9D ; heute-vor.png et dk-heute.png n'ont aucun pixel --lila ;
//  ② contraste : lettre blanche en clair ≥ 4,5:1, lettre de nuit (#0C1826) sur la teinte éclaircie en sombre ≥ 4,5:1.
//  Mutant tué : var(--lila) remis dans la carte (①) ; la teinte claire gardée en sombre (② → 3,8:1).
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MA_APP_TOKENS_CSS } from "../../../styles/ma-app-tokens.js";
import { NeuInTeamKarte } from "../MaHeute.jsx";
import { readFileSync } from "node:fs";

const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const kontrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const i = MA_APP_TOKENS_CSS.indexOf('[data-theme="dark"] .maapp{');
const wert = (teil, n) => (new RegExp(`--mx-avatar-${n}:(#[0-9A-Fa-f]{6})`).exec(teil) || [])[1];

describe("Heute · couleurs des avatars (A 10:45Z)", () => {
  it("① la carte et les Kontakte lisent --mx-avatar-*, plus --lila", () => {
    const h = renderToStaticMarkup(<NeuInTeamKarte jetzt={new Date("2026-11-09T05:40:00Z")} eintraege={[
      { id: "d", art: "dispo", wer: "Disposition", text: "x", ts: "2026-11-08T18:45:00Z" }]} />);
    expect(h).toContain("background:var(--mx-avatar-neu)");
    expect(h).not.toContain("--lila");
    const src = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(src).toContain('const AV_FARBE = [null, "var(--mx-avatar-neu)", "var(--mx-avatar-see)"');
    expect(wert(MA_APP_TOKENS_CSS.slice(0, i), "neu")).toBe("#5C6AD4");
    expect(wert(MA_APP_TOKENS_CSS.slice(0, i), "see")).toBe("#3C7B9D");
  });
  it("② contraste clair (lettre blanche) et sombre (lettre de nuit) ≥ 4,5:1", () => {
    for (const n of ["neu", "see"]) {
      expect(kontrast(wert(MA_APP_TOKENS_CSS.slice(0, i), n), "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
      expect(kontrast(wert(MA_APP_TOKENS_CSS.slice(i), n), "#0C1826")).toBeGreaterThanOrEqual(4.5);
      expect(kontrast(wert(MA_APP_TOKENS_CSS.slice(0, i), n), "#0C1826")).toBeLessThan(4.5);   // mutant : la teinte claire en sombre
    }
  });
});
