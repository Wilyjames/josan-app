// ============================================================
//  r363.6 · K1-BAU-3636-B (31.10.2026) — LA TABLE DES ANCRES LIT CHAQUE
//  IMPORT D'UNE LIGNE.
//
//  Constat (Koordinator #43 6546322549, Nr. 10 `lauf4/ecran-verbot`) : le
//  train r363.6 a régénéré ANCRES-PAR-VUE-LAUF-4.json (`liens.mjs --ancres`,
//  b8d8d3f9a) et 59 ancres que le code porte ont disparu, dont toute la vue
//  `unbest` (`bestaetigung.rueck-verwerfen`, UnbestaetigtBoard.jsx:834).
//  Cause : la carte des écrans lit les instructions de premier niveau PAR
//  LIGNE ; App.jsx:225 et :409 portent plusieurs `import` sur une ligne
//  (zeilenneutral), et seul le premier était lié. LageSchirm, JosanKnopf,
//  SchichtBestaetigung, UnbestaetigtBoard… n'avaient plus de vue.
//
//  Ce banc garde la correction (option `importsJeZeile`, que `--ancres`
//  allume) et le fait que sans l'option rien ne change pour les autres
//  relevés.
// ============================================================
import { describe, it, expect } from "vitest";
import { ancresBerechnen, ANCRES_OPTS } from "../../../scripts/v10/lauf4/liens.mjs";
import { ankrenImCode } from "../../../scripts/v10/lauf4/ecran/ankren-im-code.mjs";

const BEISPIELE = [
  ["unbest", "bestaetigung.rueck-verwerfen"],
  ["unbest", "bestaetigung.rueck-validieren"],
  ["lage", "lage.schirm"],
  ["ma:plan", "bestaetigung.zeile"],
];

describe("r363.6 · la table des ancres lit chaque import d'une ligne", () => {
  it("① avec l'option de --ancres, les écrans importés en 2e position sur une ligne ont leur vue", async () => {
    expect(ANCRES_OPTS.importsJeZeile).toBe(true);
    const { parVue } = await ancresBerechnen();
    for (const [vue, anker] of BEISPIELE)
      expect(parVue.get(vue)?.has(anker), `${vue} porte ${anker}`).toBe(true);
  }, 240000);

  it("② sans l'option, la carte d'avant est inchangée (les autres relevés ne bougent pas)", async () => {
    const { parVue } = await ancresBerechnen(undefined, {});
    expect(parVue.has("unbest"), "l'ancien relevé ne voyait pas la vue unbest").toBe(false);
  }, 240000);

  it("③ la table posée porte ces ancres (elle a été régénérée avec l'option)", () => {
    const t = ankrenImCode();
    expect(t.da).toBe(true);
    for (const [, anker] of BEISPIELE) expect(t.ancres.has(anker), anker).toBe(true);
  });
});
