// 08.11.2026 · B.css-mobile (LAUF 4) : la couche refonte ramenait les cibles tactiles a 28–40 px sur telephone.
// Mesure (dev local, ?demo=dispo, Administrator, 360x640, tactile) : 128 boutons de la bande (.zentrale-glied),
// les boutons-liens, les Bereiche, les btn-ghost/btn-dark d Unterkunft a 40 px, sous --tap (44 px).
// Banc statique de la cure (telefonZiel.js) ; le banc navigateur est scripts/css-mobil/bureau-ziel-44.mjs.
import { describe, it, expect } from "vitest";
import { zuKlein, telefonZiel } from "../telefonZiel.js";
import { REFONTE_CSS, REFONTE_TELEFON_ZIEL_CSS } from "../index.js";
import { REFONTE_SZENE_CSS } from "../szene.js";
import { REFONTE_BASIS_CSS } from "../basis.js";
import { REFONTE_LOGISTIK_CSS } from "../logistik.js";
import { REFONTE_VERWALTUNG_CSS } from "../verwaltung.js";
import { REFONTE_LN_CSS } from "../ln.js";

describe("B.css-mobile · cibles tactiles >= 44 px sur telephone (couche refonte)", () => {
  it("le bloc telephone est pose EN DERNIER dans la feuille refonte", () => {
    expect(REFONTE_TELEFON_ZIEL_CSS.startsWith("@media (max-width:820px),(pointer:coarse) and (max-height:500px){")).toBe(true);
    expect(REFONTE_CSS.endsWith(REFONTE_TELEFON_ZIEL_CSS)).toBe(true);
  });
  for (const [name, css] of Object.entries({ szene: REFONTE_SZENE_CSS, basis: REFONTE_BASIS_CSS, logistik: REFONTE_LOGISTIK_CSS, verwaltung: REFONTE_VERWALTUNG_CSS, ln: REFONTE_LN_CSS })) {
    it(`${name} : chaque geste sous 44 px est repris a var(--tap)`, () => {
      const rot = zuKlein(css);
      expect(rot.length).toBeGreaterThan(0);
      for (const { sel } of rot) expect(REFONTE_TELEFON_ZIEL_CSS).toContain(`${sel}{min-height:var(--tap)`);
    });
  }
  it("les mesures nommees : bande, bouton-lien, tete de module", () => {
    expect(REFONTE_TELEFON_ZIEL_CSS).toContain(".shell .content .zentrale .zentrale-glied{min-height:var(--tap);height:var(--tap)}");
    expect(REFONTE_TELEFON_ZIEL_CSS).toContain(".shell .content .linkbtn{min-height:var(--tap)}");
    expect(REFONTE_TELEFON_ZIEL_CSS).toContain(".shell .content .mod-kopf .mod-kopf-aktionen>button{min-height:var(--tap)}");
  });
  it("aucune taille en dur dans le bloc : seulement le jeton", () => {
    expect(REFONTE_TELEFON_ZIEL_CSS.replace(/@media[^{]*\{/g, "")).not.toMatch(/\d+px/);
    expect(REFONTE_TELEFON_ZIEL_CSS).toContain("@media (pointer:coarse) and (max-height:500px){");
  });
  it("mutants : un geste a 40 px est vu ; le bureau, l impression et les pseudo-elements ne le sont pas", () => {
    expect(zuKlein("@media (max-width:620px) and (pointer:coarse){.shell .content .linkbtn{min-height:40px}}")).toHaveLength(1);
    expect(telefonZiel(".x .btn-ghost{min-height:36px}")).toContain(".x .btn-ghost{min-height:var(--tap)}");
    expect(zuKlein("@media screen and (min-width:621px){.x button{min-height:40px}}")).toHaveLength(0);
    expect(zuKlein("@media print{.x button{min-height:40px}}")).toHaveLength(0);
    expect(zuKlein(".x .zentrale-glied::before{height:8px}")).toHaveLength(0);
    expect(zuKlein(".x .btn-addp+span.muted{height:24px}")).toHaveLength(0);
    expect(zuKlein(".x .zentrale-glied-ic{height:28px}")).toHaveLength(0);
  });
});
