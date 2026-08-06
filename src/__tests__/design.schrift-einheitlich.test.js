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
import { FONT_STACK, FONT_MONO, css } from "../styles.js";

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
