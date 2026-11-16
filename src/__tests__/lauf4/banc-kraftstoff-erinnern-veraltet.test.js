// ============================================================
//  LAUF 4 · banc · erinnern, second onglet (« veraltet ») — 05.11.2026,
//  revue du coordinateur, réserve (3).
//
//  La fiche promettait « stufe 3 » au second onglet, mais seulement en prose
//  (`cas.endzustand`) : le banc ne la comparait à rien, et la logique de
//  e79347f05 (règle « une fois par jour à Berlin », qui avale la seconde
//  relance réelle du 26.11) passait le banc sans rougir. La fiche nomme
//  désormais le chiffre à relire (`cas.relesen`) et le générateur le pose en
//  relecture sur l'écran du second onglet : « 2× erinnert » (stufe 3).
//  Sonde 26.11 contre la logique de e79347f05 : FAIL « aucune ligne ne porte
//  "2× erinnert" » ; avec la fiche d'avant, la même sonde passait.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { erzeugeKontrollen, FAKTEN } from "../../../scripts/v10/lauf4/kontrollen.mjs";

let G;
beforeAll(() => {
  const { tage } = erzeugeKontrollen();
  G = Object.values(tage).flat().filter((g) => g.tor === "kraftstoffRepository.erinnern");
});

describe("banc · kraftstoffRepository.erinnern · le second onglet relit son cran", () => {
  it("la fiche nomme le chiffre de l'état final", () => {
    const f = FAKTEN["kraftstoffRepository.erinnern"];
    expect(f.cas.relesen).toMatchObject({ wert: "2× erinnert", ref: { mitarbeiter: "M03" } });
    expect(f.ohne["RÜCKWEG"].essai).not.toMatch(/un jour suivant/);
  });
  it("le geste veraltet relit « 2× erinnert » sur la carte de M03, sous son propre profil", () => {
    const v = G.find((g) => /\|veraltet\|/.test(g.id));
    expect(v).toBeTruthy();
    const l = (v.lesen || []).filter((x) => x.wert === "2× erinnert");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ profil: v.akteur.profil, schirm: "fuel", ref: { mitarbeiter: "M03" } });
  });
  it("aucun autre geste de la porte ne reçoit cette relecture", () => {
    const autres = G.filter((g) => !/\|veraltet\|/.test(g.id));
    expect(autres.length).toBeGreaterThan(0);
    for (const g of autres) expect((g.lesen || []).some((x) => x.wert === "2× erinnert")).toBe(false);
  });
});
