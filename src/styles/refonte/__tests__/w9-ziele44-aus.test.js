// ============================================================
//  13.11.2026 · M3 (css-finir, W9 pour le 37) — LA CAUSE DU ROUGE ziele-44-browser, GARDÉE SANS NAVIGATEUR.
//  Rouge du 36 (M2.preuves-36, bissection 2d8a6af1cd vert → f9de32a9a8 rouge, déterministe 3/3) :
//    « AUS · dispo · lage · 820 px : la cible reste sous 44 px » → expected 0 to be greater than 0.
//  Cause lue : les cures tactiles de ① (telefonZiel.js : TABLET_GESTE_CSS, et tabletZiel sur les feuilles refonte)
//  donnent min-height:var(--tap) à TOUT bouton de .main sous (pointer:coarse). Le lien « Tagesplan öffnen » de la Lage
//  (button.sx-link, start.heute.plan, 32 px) passait donc à 44 px SANS l'interrupteur smart.ziele_44 — dont la feuille
//  (src/modules/smart/zieleStil.js) possède ces cibles et promet « AUS = les écrans sont ceux d'aujourd'hui ».
//  Ce banc : (1) la liste des cibles possédées par l'interrupteur est celle de SMART_ZIELE_CSS ; (2) aucune cure
//  tactile générique de ① ne les atteint ; (3) tabletZiel ne repose aucune règle dont le sujet est l'une d'elles ;
//  (4) sous AUS, la Lage garde ses 32 px ; (5) ① reste entier pour tous les autres gestes.
// ============================================================
import { describe, it, expect } from "vitest";
import { TABLET_GESTE_CSS, TABLET_COQUE_CSS, tabletZiel } from "../telefonZiel.js";
import { REFONTE_CSS } from "../index.js";
import { REFONTE_ASSISTENZ_CSS } from "../assistenz.js";
import { SMART_ZIELE_CSS } from "../../../modules/smart/zieleStil.js";

// Les cibles que possède smart.ziele_44 (zieleStil.js) : sujet de chaque règle de sa feuille.
const EIGEN = [".sx.start-seite .sx-link", ".ja-reiter>button", ".ja.ja-gross .ja-chip", ".ja.ja-gross .ja-btn", ".ja.ja-gross .jar-btn"];
const SUJETS = [/\.sx-link$/, /\.ja-reiter>button$/, /\.ja-chip$/, /\.ja-btn$/, /\.jar-btn$/];

/** Les sélecteurs de premier niveau d'une règle (les virgules d'un :is()/:where()/:not() ne séparent pas). */
const oben = (sel) => { const o = []; let t = 0, s = 0; for (let i = 0; i < sel.length; i++) { const c = sel[i]; if (c === "(" || c === "[") t++; else if (c === ")" || c === "]") t--; else if (c === "," && !t) { o.push(sel.slice(s, i).trim()); s = i + 1; } } o.push(sel.slice(s).trim()); return o; };
/** Les règles (sélecteur, déclarations) d'un bloc @media (pointer:coarse){…}. */
const regeln = (css) => { const i = css.indexOf("{"); const innen = css.slice(i + 1, css.lastIndexOf("}")); const out = []; let k = 0; while (k < innen.length) { const a = innen.indexOf("{", k); if (a < 0) break; const e = innen.indexOf("}", a); out.push([innen.slice(k, a).trim(), innen.slice(a + 1, e)]); k = e + 1; } return out; };

describe("W9/① · les cibles de smart.ziele_44 restent à l'interrupteur (cause du rouge ziele-44-browser)", () => {
  it("(1) les 5 cibles sont bien celles de la feuille de l'interrupteur", () => {
    const smart = SMART_ZIELE_CSS.replace(/\s+/g, " ");
    expect(smart).toContain(".sx.start-seite .sx-link");
    expect(smart).toContain(".ja-reiter>button");
    expect(smart).toContain(".ja.ja-gross :is(.ja-chip,.ja-btn,.jar-btn)");
  });

  it("(2) la cure tactile générique de .main exclut chacune des 5 cibles ; celle de la coque reste bornée à .side, où elles ne sont pas", () => {
    expect(regeln(TABLET_COQUE_CSS).every(([sel]) => oben(sel).every((t) => t.startsWith(".shell:not(#tel-tablet) .side ")))).toBe(true);
    for (const [nom, css] of [["TABLET_GESTE_CSS", TABLET_GESTE_CSS]]) {
      expect(REFONTE_CSS, `${nom} posé dans la refonte`).toContain(css);
      for (const [sel] of regeln(css)) for (const teil of oben(sel)) {
        // un sélecteur générique de bouton (:is(…button…)) doit porter l'exclusion de chaque cible possédée
        if (!/:is\([^)]*\bbutton\b/.test(teil)) continue;
        const fehlt = EIGEN.filter((e) => !teil.includes(`:not(:where(`) || !teil.slice(teil.indexOf(":not(:where(")).includes(e));
        expect([nom, teil.slice(0, 60), fehlt]).toEqual([nom, teil.slice(0, 60), []]);
      }
    }
  });

  it("(3) tabletZiel ne repose aucune règle dont le sujet est une cible de l'interrupteur", () => {
    const bloc = tabletZiel(REFONTE_ASSISTENZ_CSS);
    const treffer = bloc ? regeln(bloc).flatMap(([sel]) => oben(sel)).filter((t) => SUJETS.some((re) => re.test(t))) : [];
    expect(treffer).toEqual([]);
    const tout = regeln(tabletZiel(REFONTE_CSS) || "@media x{}").flatMap(([sel]) => oben(sel)).filter((t) => SUJETS.some((re) => re.test(t)));
    expect(tout).toEqual([]);
  });

  it("(4) sous AUS, la Lage garde aujourd'hui ses 32 px (règle de la peau intacte)", () => {
    expect(REFONTE_ASSISTENZ_CSS).toMatch(/\.sx-link\{min-height:32px/);
  });

  it("(5) ① reste entier : les cures tactiles valent toujours pour les autres gestes", () => {
    expect(TABLET_GESTE_CSS).toMatch(/^@media \(pointer:coarse\)\{\.shell:not\(#tel-tablet\) \.main :is\(a\[class\*=btn\],button,/);
    expect(TABLET_GESTE_CSS).toContain("{min-height:var(--tap);min-width:var(--tap)}}");
    expect(TABLET_COQUE_CSS).toContain("{min-height:var(--tap);min-width:var(--tap)}}");
    expect(tabletZiel(REFONTE_CSS).length, "la cure par règle reste posée").toBeGreaterThan(100);
  });
});
