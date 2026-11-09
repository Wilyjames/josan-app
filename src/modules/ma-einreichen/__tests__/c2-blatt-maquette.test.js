// 09.11.2026 · FIX-TEAM (Wilfrid, prod 390 : en-tête coupé en haut ; « c'est ça ma maquette ? ») — feuille « Anträge & Belege ».
//  ① l'en-tête (.mx-sh-h) reste collé en haut de la feuille qui défile (sticky, fond hérité de la feuille) ;
//  ② les tuiles « Häufig » sont les cartes teintées de team.html#ma (dégradé de --c, coin --sp-4 + --sp-1, hauteur ≥ 118) ;
//  ③ l'icône de tuile est pleine (--c) et fait 44 (--sp-7 − --sp-1). Sonde : en-tête à 93 px avant ET après un défilement de 300 px (390×664).
//  MUTANT : retirer position:sticky → ① ROUGE ; tuile sans dégradé → ② ROUGE.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const CSS = fs.readFileSync(path.resolve(__dirname, "../ma-c2-host.css"), "utf8");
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
});
