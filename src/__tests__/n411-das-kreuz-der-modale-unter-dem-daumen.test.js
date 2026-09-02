// ------------------------------------------------------------
//  DÉFAUT n°411 (K-0200, 28.08) — LA CROIX DE FERMETURE DES MODALES FAISAIT
//  27x26 PX, SOUS LE SEUIL DE 44 PX, PARTOUT DANS L'APP.
//
//  MESURÉ EN PRODUCTION à 375 px (r11-a9-scan-daumen-kamera-probe.mjs) sur la
//  modale de scan : .m-x = 27x26. Le Wortlaut dit que la loi du pouce (WCAG
//  2.5.5) « s'applique PLEINEMENT … croix de fermeture … partout, à toutes les
//  largeurs ». La classe ferme 20 modales dans 15 fichiers ; les correctifs
//  n382/n385/n386 ne l'avaient jamais reprise, et la sonde chrome-handy-daumen
//  ne la comptait pas parmi ses familles corrigées — une croix qui disparaît
//  sort du balayage exactement comme une croix qui grandit.
//
//  Ce banc lit la SOURCE : une règle CSS et une liste de familles. La mesure
//  en pixels, elle, appartient à la sonde en production.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const STYLES = readFileSync(new URL("../styles.js", import.meta.url), "utf8");
const PROBE = readFileSync(new URL("../../scripts/v10/schirm/proben/chrome-handy-daumen.schirm.mjs", import.meta.url), "utf8");

describe("n°411 — la croix des modales tient sous le pouce", () => {
  it("① .m-x impose 44x44 au minimum et centre son glyphe", () => {
    const regle = STYLES.split("\n").find((l) => l.startsWith(".m-x{"));
    expect(regle, "la règle existe").toBeTruthy();
    expect(regle).toContain("min-width:44px");
    expect(regle).toContain("min-height:44px");
    expect(regle, "le glyphe reste centré quand la boîte grandit").toContain("display:inline-flex");
    expect(regle).toContain("align-items:center");
    expect(regle).toContain("justify-content:center");
  });

  it("② la variante d'en-tête (.modal-h .m-x) ne réduit pas la boîte", () => {
    const variante = STYLES.split("\n").find((l) => l.startsWith(".modal-h .m-x{"));
    expect(variante).toBeTruthy();
    expect(variante).not.toMatch(/min-(width|height)\s*:\s*(\d|[0-3]\d)px/);
  });

  it("③ KETTE — la sonde chrome-handy-daumen compte .m-x parmi les familles corrigées", () => {
    const i = PROBE.indexOf("const FAMILLES_CORRIGEES = [");
    expect(i).toBeGreaterThan(0);
    const bloc = PROBE.slice(i, PROBE.indexOf("];", i));
    expect(bloc, "une famille corrigée qui n'est pas gardée n'est gardée par rien").toContain('".m-x"');
  });
});
