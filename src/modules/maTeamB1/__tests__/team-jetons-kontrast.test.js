// 08.11.2026 · LAUF 4 · B1 — TEAM MA : AUCUNE COULEUR EN DUR, ET LE SOMBRE SE LIT.
//  ① la feuille Team et les JSX ne portent aucune couleur écrite (#…, rgb(), white/black) :
//     seulement var(--…), les jetons vivent dans team-tokens.css ;
//  ② chaque jeton de TEXTE (hors blanc posé sur une couleur) atteint un contraste ≥ 4,5 en
//     sombre sur les deux surfaces de la maison (--flaeche #1B222D, --flaeche-hoch #232C39) ;
//  ③ la valeur claire de chaque jeton est déclarée dans le bloc clair, la sombre dans [data-theme=dark].
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
const FARBE = /#[0-9a-fA-F]{3,8}\b|rgba?\(|(?<![\w-])(?:white|black)(?![\w-])/;

export function rgbVon(s) {
  s = s.trim().toLowerCase();
  if (s[0] === "#") { let h = s.slice(1); if (h.length <= 4) h = [...h].map((c) => c + c).join(""); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); }
  return s.replace(/rgba?\(|\)/g, "").split(",").slice(0, 3).map(Number);
}
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const kontrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
export function zuSchwach(jetons, flaechen = [[27, 34, 45], [35, 44, 57]]) {
  return jetons.filter((j) => j.rolle === "texte" && !j.palette && lum(rgbVon(j.hell)) < 0.85)
    .filter((j) => flaechen.some((f) => kontrast(rgbVon(j.dunkel), f) < 4.5)).map((j) => j.name);
}

describe("Team MA · jetons", () => {
  const jetons = JSON.parse(lies("team-tokens.json"));
  it("aucune couleur écrite dans la feuille ni dans les JSX", () => {
    const fautifs = [];
    const css = lies("team-maquette.css").replace(/\/\*[\s\S]*?\*\//g, "");
    if (FARBE.test(css)) fautifs.push("team-maquette.css: " + css.match(FARBE)[0]);
    for (const d of ["brut", "."]) for (const f of readdirSync(join(M, d)).filter((x) => x.endsWith(".jsx"))) {
      const src = readFileSync(join(M, d, f), "utf8");
      for (const m of src.matchAll(/"(#[0-9a-fA-F]{3,8})"/g)) fautifs.push(`${d}/${f}: ${m[1]}`);
    }
    expect(fautifs).toEqual([]);
  });
  it("texte en sombre : contraste ≥ 4,5 sur les deux surfaces", () => {
    expect(jetons.filter((j) => j.rolle === "texte").length).toBeGreaterThan(10);
    expect(zuSchwach(jetons)).toEqual([]);
  });
  it("le détecteur voit un texte trop faible (contre-preuve)", () => {
    expect(zuSchwach([{ name: "--x", rolle: "texte", palette: false, hell: "#111b21", dunkel: "#3a4450" }])).toEqual(["--x"]);
  });
  it("chaque jeton a sa valeur claire et sa valeur sombre", () => {
    const css = lies("team-tokens.css");
    const [hell, dunkel] = css.split("[data-theme=dark]");
    for (const j of jetons.filter((x) => !x.palette)) {
      expect(hell, j.name).toContain(`${j.name}:${j.hell}`);
      expect(dunkel, j.name).toContain(`${j.name}:${j.dunkel}`);
    }
  });
});
