// 08.11.2026 · LAUF 4 · B1 — TEAM MA : AUCUNE COULEUR EN DUR. Réécrit B1-r2 (rejet C.rel-k4, M2) :
//  le module ne définit plus de jetons (le sombre est celui des jetons MA, réglé par la palette) ;
//  ① aucune couleur écrite (#…, rgb(), hsl(), white/black) dans les feuilles ni les JSX du module ;
//  ② aucune définition de propriété personnalisée de couleur (--x: …) dans la feuille du module.
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
const FARBE = /#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|(?<![\w-])(?:white|black)(?![\w-])/;
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("Team MA · aucune couleur en dur", () => {
  it("ni dans les feuilles ni dans les JSX (hors tracés SVG)", () => {
    const f = readdirSync(M).filter((x) => /\.(css|jsx)$/.test(x))
      .filter((x) => FARBE.test(ohneKommentar(lies(x)).replace(/ d=\{?"[^"]*"\}?|"(?:M|m)[\d .,\-a-zA-Z]*"/g, "")));
    expect(f).toEqual([]);
  });
  it("la feuille du module ne définit aucun jeton", () => {
    expect(ohneKommentar(lies("team-b1.css")).match(/(^|[;{\s])--(?!c\s*:)[\w-]+\s*:/g)).toBe(null);   // --c = la teinte d'un avatar (classe mx-team-c-*), pas un jeton
  });
});
