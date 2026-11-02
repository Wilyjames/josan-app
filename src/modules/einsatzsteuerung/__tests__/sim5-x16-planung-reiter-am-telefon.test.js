// ============================================================
//  SIM5 · ABW-X16-LANG-16/17 — « quatre onglets du planning ne sont plus
//  VISIBLES à 375 px ». Routé d'O6 vers O3 : le planning est à moi.
//
//  LE SOLL, AU MOT (ist/formes-X16.json) : « à 375 px, toute action offerte
//  à 1440 px sur le MÊME écran et dans la MÊME langue reste ATTEIGNABLE ».
//  La mesure, elle, dit « ne sont plus VISIBLES ». Les deux mots ne sont pas
//  le même, et toute cette question tient dans leur écart : une action
//  derrière un dépliant n'est pas visible, et reste atteignable.
//
//  CE BANC MESURE LE CHEMIN, IL NE LE SUPPOSE PAS. Il rend le composant et
//  résout la cascade de `src/styles.js` hors ligne (`_kaskade.js`, le même
//  résolveur que les bancs de design), à 1440 puis à 375 px. S'il montre
//  que la poignée est elle aussi cachée à 375 px, alors l'action est
//  réellement perdue et c'est un défaut ; s'il montre qu'elle est visible,
//  l'écart est un constat d'absence pris sans ouvrir le dépliant.
//
//  CE QU'IL GARDE DÉSORMAIS. La chaîne complète, pour qu'un futur lot ne
//  puisse pas rendre les onglets inatteignables en silence : les onglets
//  vivent dans le corps, le corps se cache au téléphone, le corps ouvert se
//  montre, et la POIGNÉE qui l'ouvre reste visible. Si l'une des quatre
//  cède, ce banc rougit — c'est une garde ajoutée, aucune n'est affaiblie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { resolveur } from "../../../__tests__/_kaskade.js";
import { css } from "../../../styles.js";
import PlanungsPanel from "../components/PlanungsPanel.jsx";

const R = resolveur(css);
const BUREAU = { breite: 1440, media: "screen", thema: "hell" };
const TELEFON = { breite: 375, media: "screen", thema: "hell" };

/** Un élément pour le résolveur : balise, classes, attributs. */
const el = (tag, classes = [], attrs = {}) => ({ tag, classes, attrs });
const HTML = el("html", [], {});

/** Les quatre onglets que la mesure nomme, dans l'ordre de l'écran. */
const REITER = ["planung.reiter-zutun", "planung.reiter-vorschlag",
  "planung.reiter-vergleich", "planung.reiter-einstellungen"];

/** Le fragment de markup qui suit l'ouverture du corps du panneau. */
const corpsVon = (html) => {
  const i = html.indexOf('data-anker="planung.tiroir"');
  return i < 0 ? "" : html.slice(i);
};

describe("ABW-X16-LANG-16/17 ① où vivent les quatre onglets", () => {
  for (const telefon of [false, true]) {
    it(`les quatre onglets sont DANS le corps du panneau (telefon=${telefon})`, () => {
      const html = renderToStaticMarkup(h(PlanungsPanel, { telefon, week: null }));
      const corps = corpsVon(html);
      expect(corps).not.toBe("");
      for (const anker of REITER) {
        expect(html).toContain(`data-anker="${anker}"`);
        // Dans le corps, donc après son ouverture : c'est le corps qui décide
        // de leur sort, pas une règle propre aux onglets.
        expect(corps).toContain(`data-anker="${anker}"`);
      }
    });

    it(`une poignée « ouvrir » est rendue dans les DEUX branches (telefon=${telefon})`, () => {
      // Elle compte double : la mesure redimensionne sans recharger, donc le
      // composant peut très bien être resté dans sa branche de bureau quand
      // la fenêtre fait déjà 375 px (matchMedia ne suit pas un
      // redimensionnement déjà fait). Les deux branches doivent donc porter
      // la poignée, et les deux la portent.
      const html = renderToStaticMarkup(h(PlanungsPanel, { telefon, week: null }));
      expect(html).toContain('data-anker="planung.tiroir-oeffnen"');
      expect(html).toMatch(/class="pa2-btn pa2-griff[^"]*" data-anker="planung\.tiroir-oeffnen"/);
      // Et elle est AVANT le corps : au téléphone elle est ce qu'on voit.
      expect(html.indexOf('data-anker="planung.tiroir-oeffnen"'))
        .toBeLessThan(html.indexOf('data-anker="planung.tiroir"'));
    });
  }
});

describe("ABW-X16-LANG-16/17 ② la cascade, résolue hors ligne aux deux largeurs", () => {
  const corps = (ctx, auf = false) => R.rechnen([HTML,
    el("section", ["pa2"], { "data-anker": "planung.panel" }),
    el("div", auf ? ["pa2-koerper", "pa2-auf"] : ["pa2-koerper"],
      { "data-anker": "planung.tiroir" })], ctx);
  const griff = (ctx) => R.rechnen([HTML,
    el("section", ["pa2"], { "data-anker": "planung.panel" }),
    el("header", ["pa2-kopf"], {}),
    el("button", ["pa2-btn", "pa2-griff"], { "data-anker": "planung.tiroir-oeffnen" })], ctx);

  it("à 1440 px : le corps est montré, la poignée n'existe pas", () => {
    expect(R.wert(corps(BUREAU), "display")).toBe("flex");
    expect(R.wert(griff(BUREAU), "display")).toBe("none");
  });

  it("à 375 px : le corps est CACHÉ — c'est exactement ce que la mesure a vu", () => {
    expect(R.wert(corps(TELEFON), "display")).toBe("none");
    // Et le banc NOMME la règle qui gagne, au lieu de la deviner.
    expect(R.durch(corps(TELEFON), "display")).toBe(".pa2-koerper");
  });

  it("à 375 px : le corps OUVERT se montre — l'action revient entière", () => {
    expect(R.wert(corps(TELEFON, true), "display")).toBe("flex");
    expect(R.durch(corps(TELEFON, true), "display")).toBe(".pa2-koerper.pa2-auf");
    expect(R.wert(corps(TELEFON, true), "position")).toBe("fixed");
  });

  it("à 375 px : LA POIGNÉE EST VISIBLE — l'action reste donc atteignable", () => {
    // Le cœur de la question. Si cette ligne rougit, l'écart est réel et le
    // planning perd quatre actions au téléphone.
    expect(R.wert(griff(TELEFON), "display")).toBe("inline-flex");
  });

  it("à 375 px : rien ne cache l'en-tête qui porte la poignée", () => {
    const kopf = R.rechnen([HTML, el("section", ["pa2"], { "data-anker": "planung.panel" }),
      el("header", ["pa2-kopf"], {})], TELEFON);
    expect(R.wert(kopf, "display")).not.toBe("none");
    const panneau = R.rechnen([HTML,
      el("section", ["pa2", "pa2-zeile"], { "data-anker": "planung.panel" })], TELEFON);
    expect(R.wert(panneau, "display")).not.toBe("none");
  });

  it("la poignée garde la taille du doigt, et le corps ouvert sa sortie", () => {
    // Une poignée atteignable n'est pas qu'un `display` : elle doit se toucher,
    // et le tiroir doit se refermer. Les deux sont mesurés, pas supposés.
    expect(R.wert(griff(TELEFON), "min-height")).toBeTruthy();
    const html = renderToStaticMarkup(h(PlanungsPanel, { telefon: true, week: null }));
    expect(html).toContain('data-anker="planung.tiroir-schliessen"');
  });
});

describe("ABW-X16-LANG-16/17 ②bis le banc sait rougir — sinon il ne garde rien", () => {
  // Une garde qu'on ajoute sans la voir rougir ne garde rien, et une garde qui
  // se compare à elle-même reste verte. On rejoue donc le MÊME contrôle sur une
  // feuille où la poignée est cachée au téléphone : il doit s'allumer.
  const SANS_POIGNEE = `.pa2-griff{display:none}.pa2-koerper{display:flex}
    @media screen and (max-width:620px){.pa2-koerper{display:none}}`;
  const AVEC_POIGNEE = SANS_POIGNEE
    + `@media screen and (max-width:620px){.pa2-griff{display:inline-flex}}`;
  const poignee = (feuille) => {
    const r = resolveur(feuille);
    return r.wert(r.rechnen([HTML, el("section", ["pa2"], {}), el("header", ["pa2-kopf"], {}),
      el("button", ["pa2-btn", "pa2-griff"], {})], TELEFON), "display");
  };

  it("une poignée restée cachée à 375 px serait VUE par ce banc", () => {
    expect(poignee(SANS_POIGNEE)).toBe("none");       // le défaut, s'il existait
    expect(poignee(AVEC_POIGNEE)).toBe("inline-flex"); // la feuille réelle
  });
});

describe("ABW-X16-LANG-16/17 ③ le geste qui ouvre, lu dans la source", () => {
  const SRC = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx"), "utf8");

  it("le corps gagne « pa2-auf » quand le tiroir est ouvert, et lui seul", () => {
    // Le maillon que la cascade ne peut pas voir : quelle classe le clic pose.
    expect(SRC).toContain('"pa2-koerper" + (tiroir ? " pa2-auf" : "")');
  });

  it("chaque poignée « ouvrir » rendue ouvre bien le tiroir", () => {
    // Deux branches, deux poignées, et AUCUNE qui ne fasse rien : une poignée
    // muette rendrait l'action inatteignable sans qu'aucune règle CSS mente.
    const poignees = [...SRC.matchAll(/data-anker="planung\.tiroir-oeffnen"([\s\S]{0,160})/g)];
    expect(poignees.length).toBe(2);
    for (const [, suite] of poignees) expect(suite).toContain("setTiroir(true)");
  });

  it("et il existe une sortie : le bouton de fermeture et le voile referment", () => {
    expect(SRC).toContain('data-anker="planung.tiroir-schliessen"');
    expect(SRC).toContain('data-anker="planung.tiroir-schleier"');
    expect(SRC.match(/setTiroir\(false\)/g).length).toBeGreaterThanOrEqual(2);
  });
});
