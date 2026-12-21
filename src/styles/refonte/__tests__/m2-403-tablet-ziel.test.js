// ============================================================
//  403 (tactile) · M2.reste-non-fait, 12.11.2026 — LA CIBLE DU POUCE SUR TOUT ÉCRAN TACTILE.
//  Mesure : m2/banc-403-405-1112 @ae9bd587f0, docs/preuves/rnf-403-tactile.json (hasTouch+isMobile,
//  pointer:coarse vrai, 375 et 1024 px, 9 profils) — ~110 gestes de module sous 44 px. Cause lue :
//  la cure telefonZiel.js ne vaut que sous 820 px ; au-dessus (tablette, iPad) les peaux de la
//  refonte posent leurs hauteurs de bureau (28–40 px, blocs min-width:821px) par-dessus le plancher
//  coarse de la maison (bueroEcrans.js). tabletZiel() les reprend, même sélecteur, sous
//  @media (pointer:coarse), à var(--tap). Souris : rien ne change. CSS pur, sans interrupteur (déclaré).
//  Hors de ce lot (partage M2 11:54Z) : ln.js (smart-f3), side.js / kopf.js (coque, plus tard),
//  kommunikation.js / maapp.js (hors champ de la cure, comme telefonZiel).
// ============================================================
import { describe, it, expect } from "vitest";
import { transform } from "lightningcss";
import { Buffer } from "node:buffer";
import * as Z from "../telefonZiel.js";
import { REFONTE_CSS, REFONTE_TELEFON_ZIEL_CSS } from "../index.js";
import { REFONTE_QM_CSS } from "../qm.js";
import { REFONTE_VERWALTUNG_CSS } from "../verwaltung.js";
import { REFONTE_ASSISTENZ_CSS } from "../assistenz.js";
import { REFONTE_LOGISTIK_CSS } from "../logistik.js";
import { REFONTE_KOORDINATION_CSS } from "../koordination.js";

const BLOC = "@media (pointer:coarse){";
const tablet = () => {
  const i = REFONTE_TELEFON_ZIEL_CSS.indexOf(BLOC);
  return i < 0 ? "" : REFONTE_TELEFON_ZIEL_CSS.slice(i);
};

describe("403 tactile · chaque geste de la refonte tient 44 px sur tout écran tactile", () => {
  it("① un bloc (pointer:coarse) est posé dans la cure, en dernier dans la feuille refonte", () => {
    expect(typeof Z.tabletZiel, "tabletZiel exportée").toBe("function");
    expect(tablet().length, "bloc coarse présent").toBeGreaterThan(0);
    expect(REFONTE_CSS.endsWith(REFONTE_TELEFON_ZIEL_CSS)).toBe(true);
  });
  for (const [name, css] of Object.entries({ qm: REFONTE_QM_CSS, verwaltung: REFONTE_VERWALTUNG_CSS, assistenz: REFONTE_ASSISTENZ_CSS, logistik: REFONTE_LOGISTIK_CSS, koordination: REFONTE_KOORDINATION_CSS })) {
    it(`② ${name} : chaque geste sous 44 px (bureau compris) est repris à var(--tap) sous coarse`, () => {
      const rot = Z.zuKleinTablet(css);
      expect(rot.length).toBeGreaterThan(0);
      for (const { sel } of rot) expect(tablet()).toContain(`${sel}{min-height:var(--tap)`);
    });
  }
  it("③ les mesures nommées du JSON tactile sont couvertes", () => {
    const t = tablet();
    expect(t).toMatch(/\.ef-btn[^{]*\{min-height:var\(--tap\)/);          // /entscheidungen 36 px
    expect(t).toMatch(/\.btn-ghost\.sm[^{]*\{min-height:var\(--tap\)/);   // /qmcockpit, /projekte 28 px
  });
  it("④ aucune taille en dur ; souris, impression, hover:hover et pseudo-éléments ne sont pas repris", () => {
    expect(tablet().replace(/@media[^{]*\{/g, "")).not.toMatch(/\d+px/);
    expect(Z.zuKleinTablet("@media screen and (min-width:821px){.x .btn-ghost.sm{min-height:28px}}")).toHaveLength(1);
    expect(Z.zuKleinTablet(".x .ef-btn{min-height:36px}")).toHaveLength(1);
    expect(Z.zuKleinTablet(".x .pa2-chip{min-height:28px}")).toHaveLength(1);
    expect(Z.zuKleinTablet("@media print{.x button{min-height:40px}}")).toHaveLength(0);
    expect(Z.zuKleinTablet("@media (hover:hover){.x button{min-height:40px}}")).toHaveLength(0);
    expect(Z.zuKleinTablet(".x .btn-ghost::before{height:8px}")).toHaveLength(0);
    expect(Z.zuKleinTablet(".x .zentrale-glied-ic{height:28px}")).toHaveLength(0);
    expect(Z.zuKleinTablet(".x .chip-dot{height:8px}")).toHaveLength(0);
  });
  it("⑥ le bloc se lit sans un avertissement (une virgule dans :is( … ) ne coupe pas le sélecteur)", () => {
    const r = transform({ filename: "t.css", code: Buffer.from(tablet()), minify: true, errorRecovery: true });
    expect(r.warnings.map((w) => w.message)).toEqual([]);
    expect(Z.tabletZiel(".s :is(.a ~ .b, .c) .jw-knopf{min-height:34px}")).toBe("@media (pointer:coarse){.s :is(.a ~ .b, .c) .jw-knopf{min-height:var(--tap)}}");
  });
  it("⑤ le bloc téléphone d'avant est inchangé et reste en tête", () => {
    expect(REFONTE_TELEFON_ZIEL_CSS.startsWith("@media (max-width:820px),(pointer:coarse) and (max-height:500px){")).toBe(true);
  });
});
