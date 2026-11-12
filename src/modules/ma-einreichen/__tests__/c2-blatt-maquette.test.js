// 09.11.2026 · FIX-TEAM (le propriétaire, prod 390 : en-tête coupé en haut ; « c'est ça ma maquette ? ») — feuille « Anträge & Belege ».
//  ① l'en-tête (.mx-sh-h) reste collé en haut de la feuille qui défile (sticky, fond hérité de la feuille) ;
//  ② les tuiles « Häufig » sont les cartes teintées de team.html#ma (dégradé de --c, coin --sp-4 + --sp-1, hauteur ≥ 118) ;
//  ③ l'icône de tuile est pleine (--c) et fait 44 (--sp-7 − --sp-1). Sonde : en-tête à 93 px avant ET après un défilement de 300 px (390×664).
//  MUTANT : retirer position:sticky → ① ROUGE ; tuile sans dégradé → ② ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path"; import { fileURLToPath } from "node:url";

const CSS = fs.readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../ma-c2-host.css"), "utf8");
const regel = (css, sel) => { const i = css.lastIndexOf(sel + "{"); return i < 0 ? "" : css.slice(i, css.indexOf("}", i) + 1); };
const kopf = (css) => /position:sticky/.test(regel(css, ".maapp .ma-c2-hote .mx-sh-b>.mx-sh-h")) && /background:inherit/.test(regel(css, ".maapp .ma-c2-hote .mx-sh-b>.mx-sh-h"));
const kachel = (css) => /background:linear-gradient\(155deg,color-mix\(in srgb,var\(--c\) 15%,var\(--flaeche\)\)/.test(regel(css, ".maapp .ma-c2-hote .mx-qt button"))
  && /min-height:calc\(var\(--sp-7\)\*2 \+ var\(--sp-4\) \+ var\(--sp-1\)\*1\.5\)/.test(regel(css, ".maapp .ma-c2-hote .mx-qt button"));
const ikone = (css) => /width:calc\(var\(--sp-7\) - var\(--sp-1\)\).*background:var\(--c\)/.test(regel(css, ".maapp .ma-c2-hote .mx-qt .mx-tic"));

describe("Anträge & Belege · comme la maquette", () => {
  it("① en-tête collé", () => { expect(kopf(CSS)).toBe(true); });
  it("① mutant : sans sticky → ROUGE", () => { const r = regel(CSS, ".maapp .ma-c2-hote .mx-sh-b>.mx-sh-h"); expect(kopf(CSS.replace(r, r.replace("position:sticky;", "")))).toBe(false); });
  it("② tuiles teintées", () => { expect(kachel(CSS)).toBe(true); });
  it("② mutant : sans dégradé → ROUGE", () => { const r = regel(CSS, ".maapp .ma-c2-hote .mx-qt button"); expect(kachel(CSS.replace(r, r.replace(/;background:linear-gradient[^}]*/, "")))).toBe(false); });
  it("③ icône pleine 44", () => { expect(ikone(CSS)).toBe(true); });
  // 09.11 (A, team-app.html#ma à 412) : chaque ligne a SA couleur ; titre 20 encre ; tuiles titre 16 encre
  const zeile = (css) => /color:var\(--c\);background:linear-gradient\(155deg,color-mix\(in srgb,var\(--c\) 18%/.test(regel(css, ".maapp .ma-c2-hote .mx-rows .mx-row .mx-ri"));
  it("④ la boîte d'icône de ligne prend la couleur de son type", () => { expect(zeile(CSS)).toBe(true); });
  it("④ mutant : l'or uniforme (sans --c) → ROUGE", () => { const r = regel(CSS, ".maapp .ma-c2-hote .mx-rows .mx-row .mx-ri"); expect(zeile(CSS.replace(r, r.replace("color:var(--c);", "")))).toBe(false); });
  it("⑤ titre de la feuille 20 encre, tuiles 16 encre", () => {
    expect(regel(CSS, ".maapp .ma-c2-hote .mx-sh-h b")).toMatch(/font-size:calc\(var\(--sp-4\) \+ var\(--sp-1\)\);font-weight:700;color:var\(--tinte\)/);
    expect(regel(CSS, ".maapp .ma-c2-hote .mx-qt button b")).toMatch(/font-size:var\(--sp-4\);font-weight:600;color:var\(--tinte\)/);
  });
});
