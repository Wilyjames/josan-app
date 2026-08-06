// ============================================================
//  UNE SEULE POLICE — 08.08.2026 : « juste la police d'écriture tu
//  l'uniformes dans tous les modules ».
//
//  Quatre piles Inter légèrement différentes cohabitaient (index.html,
//  .app-bg, .boot, styles inline) ; selon la machine, elles ne tombaient
//  pas sur la même substitution, d'où le rendu « tordu ». Désormais une
//  seule source : var(--jf) à l'écran, FONT_STACK pour les documents
//  générés — qui, eux, n'héritent de rien.
//
//  Ce banc échoue dès qu'un module redéclare une police à la main.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FONT_STACK, FONT_MONO, FS_SKALA, css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");

function fichiers(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : fichiers(f);
    return /\.(js|jsx)$/.test(e.name) ? [f] : [];
  });
}

// Ce qui a le droit d'être écrit en dur : l'héritage, les deux variables,
// les deux constantes, et les SVG autonomes (une image ne charge pas Inter).
const ERLAUBT = [
  /^inherit$/, /^var\(--jf\)$/, /^var\(--jf-mono\)$/,
  /^\$\{FONT_STACK\}?$/, /^\$\{FONT_MONO\}?$/,
  /^"\s*\+\s*FONT_STACK\s*\+\s*"$/,
];

describe("la police est uniforme dans toute l'app", () => {
  const declarations = [];
  for (const f of fichiers(SRC)) {
    const src = fs.readFileSync(f, "utf8");
    const rel = path.relative(SRC, f).replace(/\\/g, "/");
    // les SVG générés (data: URI / fichiers image) sont hors du web font
    for (const m of src.matchAll(/font-family\s*:\s*([^;"'`}]+)/g)) {
      if (/<svg|text x=/.test(src.slice(Math.max(0, m.index - 200), m.index))) continue;
      declarations.push({ rel, wert: m[1].trim() });
    }
    for (const m of src.matchAll(/fontFamily\s*:\s*"([^"]+)"/g))
      declarations.push({ rel, wert: m[1].trim() });
  }

  it("aucun module ne redéclare une pile de polices à la main", () => {
    const fautifs = declarations
      .filter((d) => !ERLAUBT.some((re) => re.test(d.wert)))
      .map((d) => `${d.rel}: ${d.wert}`);
    expect(fautifs).toEqual([]);
  });

  it("les deux variables existent une seule fois, dans le CSS de l'app", () => {
    expect(css).toContain(`--jf:${FONT_STACK}`);
    expect(css).toContain(`--jf-mono:${FONT_MONO}`);
    expect(css.match(/--jf:/g)).toHaveLength(1);
  });

  it("index.html déclare la MÊME pile que styles.js", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    expect(html).toContain(`--jf:${FONT_STACK}`);
    expect(html).toContain("font-family:var(--jf)");
    expect(html, "Inter doit être chargée avant d'être demandée")
      .toContain("fonts.googleapis.com/css2?family=Inter");
  });

  it("la pile nomme Inter puis des polices système — jamais Arial seul", () => {
    expect(FONT_STACK.startsWith("'Inter'")).toBe(true);
    expect(FONT_STACK.endsWith("sans-serif")).toBe(true);
    expect(FONT_MONO.endsWith("monospace")).toBe(true);
  });
});

// ============================================================
//  L'ÉCHELLE — 34 tailles éparses ramenées à 11 paliers.
//  Les documents IMPRIMÉS gardent leurs valeurs en dur : ce sont des
//  pages autonomes (nouvelle fenêtre, aucun style hérité), avec leurs
//  propres contraintes de pagination.
// ============================================================
// (les générateurs PDF comptent en POINTS, pas en pixels CSS)
const DRUCK = ["legacy/App.jsx", "components/QrCode.jsx", "lib/files.js",
  "lib/export/pdf.js", "modules/lohn/nachweisPdf.js"];
// Les seules tailles brutes tolérées à l'écran : le hors-échelle
// délibéré (logo de démarrage, chiffres héros, icônes d'état vide).
const EINZELSTUECKE = new Set([38, 42, 44, 56, 72]);

describe("les tailles de texte suivent une échelle", () => {
  it("l'échelle a des paliers strictement croissants", () => {
    const werte = Object.values(FS_SKALA);
    expect(werte).toEqual([...werte].sort((a, b) => a - b));
    expect(new Set(werte).size).toBe(werte.length);
  });

  it("l'échelle du CSS et celle d'index.html sont la MÊME", () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");
    for (const [nom, px] of Object.entries(FS_SKALA)) {
      expect(css, nom).toContain(`${nom}:${px}px`);
      expect(html, nom).toContain(`${nom}:${px}px`);
    }
  });

  it("aucun écran ne pose une taille hors de l'échelle", () => {
    const fautifs = [];
    for (const f of fichiers(SRC)) {
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      if (DRUCK.includes(rel)) continue;
      const src = fs.readFileSync(f, "utf8");
      for (const m of src.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g))
        if (!EINZELSTUECKE.has(+m[1])) fautifs.push(`${rel}: font-size:${m[1]}px`);
      for (const m of src.matchAll(/fontSize:\s*(\d+(?:\.\d+)?)(?=[,}\s])/g))
        if (!EINZELSTUECKE.has(+m[1])) fautifs.push(`${rel}: fontSize:${m[1]}`);
    }
    expect(fautifs).toEqual([]);
  });

  it("le texte courant n'a pas bougé de plus d'un demi-pixel", () => {
    // 12 / 12.5 / 13 / 13.5 / 11 / 11.5 / 10 / 10.5 — là où vit 90 % de
    // l'app. Ranger ne doit pas redessiner.
    for (const [alt, neu] of [[12, "--fs-sm"], [12.5, "--fs-sm"], [13, "--fs-md"],
      [13.5, "--fs-md"], [11, "--fs-xs"], [11.5, "--fs-xs"], [10, "--fs-xxs"], [10.5, "--fs-xxs"]])
      expect(Math.abs(FS_SKALA[neu] - alt), `${alt}px → ${neu}`).toBeLessThanOrEqual(0.5);
  });
});
