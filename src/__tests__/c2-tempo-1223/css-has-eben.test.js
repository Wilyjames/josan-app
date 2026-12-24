// C2-VITESSE · 23.12.2026 — les `:has()` qui faisaient recalculer toute la page : table exacte en priorité, et aucune forme neuve oubliée.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { gewicht } from "../../../scripts/lib/css-entfalten.mjs";
import { HAS_EBEN, hasEben, hasTeuer } from "../../../scripts/lib/css-has-eben.mjs";

// Seulement dans la page du Planspiel (sa feuille part avec elle) : plusieurs `.pl-seite`, pas d'écriture exacte sans toucher au DOM.
const BEKANNT = [".ps1215-tor .ps1215 .pl-in-app:has(.pl-seite:not([hidden])) .pl-zeichen",
  "@supports selector(:has(*))"];   // netzBerichtDruck.js : une question au navigateur, pas une règle ; la feuille n'existe que pendant l'impression
const dateien = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.name === "__tests__" ? [] : e.isDirectory() ? dateien(path.join(d, e.name)) : /\.(jsx?|css)$/.test(e.name) ? [path.join(d, e.name)] : []));

describe("css has eben", () => {
  it("chaque ligne : l'ancienne forme coûte, la neuve non, même priorité", () => {
    for (const r of HAS_EBEN) {
      expect(hasTeuer(r.alt), r.alt).toBe(true); expect(hasTeuer(r.neu), r.neu).toBe(false); expect(r.gilt).toBeTruthy();
      const a = gewicht(r.alt), n = gewicht(r.neu); expect(a, r.alt).not.toBeNull(); expect(n, r.neu).toEqual(a);
    }
  });
  it("les blancs et les guillemets ne comptent pas ; le reste du sélecteur reste", () => {
    expect(hasEben('.shell .sec:has([data-zeile="ist"] input:disabled):not(:has([data-zeile="ist"] input:not(:disabled))) .x')).toBe(".shell .sec:has([data-zeile=ist] input:disabled):not(:has([data-zeile=ist] input:enabled)) .x");
    expect(hasEben(".a:has(> .b) ,  .c")).toBe(".a:has(> .b) ,  .c");
  });
  it("toutes les sources : aucun `:has()` cher hors de la table", () => {
    const neu = [];
    for (const f of [...dateien("src"), "index.html"]) {
      const s = fs.readFileSync(f, "utf8"); if (!s.includes(":has(")) continue;
      for (const m of s.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}`;]*:has\([^{}`;]*)\{/g)) {
        const k = m[1].trim(); if (/^\s*\/\//.test(k.split("\n").at(-1)) || k === "@supports selector(:has(*))") continue;   // une question au navigateur, pas une règle
        if (hasTeuer(hasEben(k)) && !BEKANNT.includes(k)) neu.push(`${f} : ${k.slice(0, 200)}`);
      }
    }
    expect(neu).toEqual([]);
  });
});
