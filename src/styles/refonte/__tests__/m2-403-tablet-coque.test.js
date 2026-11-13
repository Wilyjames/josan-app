// ============================================================
//  403 tactile · la COQUE — M2.reste-non-fait, 12.11.2026 (après le RENDU W9 de smart-f3, partage M2 12:58Z).
//  Mesure : rnf-403-tactile.json @ae9bd587f0 (pointer:coarse, 375/1024) — sur les 65 pages : menue-suche,
//  menue-tutorial, 20 menue-eintrag-* (40 px), menue-ordnung-schalter (36), la pile des profils (40), Hell/Dunkel et
//  Passwort (ui-ic 32×32), A−/A+ (fs-btn 32×32), « Standard ▾ » (jw-knopf 34), « Abmelden » (side-out 34).
//  ① les peaux de la coque (side.js, kopf.js) et ln.js (rendu par smart-f3) entrent dans tabletZiel ;
//  ② TABLET_COQUE_CSS : la cure générique sur les gestes de .side (menu latéral et son pied), poids d'identifiant,
//     hauteur ET largeur à var(--tap), sous (pointer:coarse). Souris : rien. CSS pur, sans interrupteur (déclaré).
// ============================================================
import { describe, it, expect } from "vitest";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";
import * as Z from "../telefonZiel.js";
import { REFONTE_CSS, REFONTE_TELEFON_ZIEL_CSS } from "../index.js";
import { REFONTE_SIDE_CSS } from "../side.js";
import { REFONTE_KOPF_CSS } from "../kopf.js";

const K = () => Z.TABLET_COQUE_CSS || "";
const coarse = () => { const i = REFONTE_TELEFON_ZIEL_CSS.indexOf("@media (pointer:coarse){"); return i < 0 ? "" : REFONTE_TELEFON_ZIEL_CSS.slice(i); };

describe("403 tactile · la coque tient 44 × 44 sur écran tactile", () => {
  for (const [name, css] of Object.entries({ side: REFONTE_SIDE_CSS, kopf: REFONTE_KOPF_CSS })) {
    it(`① ${name} : chaque geste sous 44 px est repris sous coarse`, () => {
      const rot = Z.zuKleinTablet(css);
      expect(rot.length).toBeGreaterThan(0);
      for (const { sel } of rot) expect(coarse()).toContain(`${sel}{min-height:var(--tap)`);
    });
  }
  it("② TABLET_COQUE_CSS vise les gestes de .side, poids d'identifiant, 44 × 44, et il est dans la feuille refonte", () => {
    expect(K().startsWith("@media (pointer:coarse){")).toBe(true);
    expect(K()).toMatch(/\.shell:not\(#tel-tablet\) \.side :is\(a\[class\*=btn\],button,\[role=button\]/);
    expect(K()).toContain("{min-height:var(--tap);min-width:var(--tap)}");
    expect(REFONTE_CSS).toContain(K());
  });
  it("③ sans !important, sans px, lu sans avertissement ; case/radio exclues", () => {
    expect(K()).not.toMatch(/!important/);
    expect(K().replace(/@media[^{]*\{/g, "")).not.toMatch(/\d+px/);
    expect(K()).toContain("input:not([type=checkbox],[type=radio],[type=range],[type=hidden],[type=color])");
    const r = transform({ filename: "k.css", code: Buffer.from(K() + coarse()), minify: true, errorRecovery: true });
    expect(r.warnings.map((w) => w.message)).toEqual([]);
  });
  it("④ TABLET_GESTE_CSS (famille 2) reste sur .main seul", () => {
    expect(Z.TABLET_GESTE_CSS).not.toContain(".side");
  });
});
