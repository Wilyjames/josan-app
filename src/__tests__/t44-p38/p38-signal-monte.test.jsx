// ============================================================
//  T44 · P3 P38, second geste (verdict M6 20261116T152447Z-M6-M3_ma-b-muhv).
//
//  Le premier geste avait livré `PlanNichtGesendetHinweis` juste — et monté
//  NULLE PART. Un signal qu'aucun écran ne porte ne prévient personne.
//  M6 a tranché : il se monte EN HAUT DU WOCHENPLAN, derrière la MÊME clé
//  `plan:nicht_gesendet_hinweis`.
//
//  CE BANC PROUVE LES DEUX MOITIÉS :
//   ① AUS — la clé éteinte, rien n'est monté : l'expression du montage ne
//     produit aucun élément, et le composant lui-même ne rend rien.
//     L'écran est celui d'aujourd'hui, octet pour octet.
//   ② AN — la clé allumée, le signal est là, avec son compte et son ancre.
//  Et le MONTAGE lui-même : App.jsx porte le signal comme premier enfant du
//  Wochenplan (`<div className="dispo-plan" data-anker="plan">`), derrière la
//  garde, avec les mêmes sources que la ligne du bas (même `data`, même
//  `week`, même `waState`, même `drole`) — les deux ne peuvent pas se
//  contredire.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PlanNichtGesendetHinweis } from "../../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx";
import { nichtGesendetHinweisAn, nichtGesendetSetzen } from "../../modules/einsatzsteuerung/nichtGesendetSchalter.js";

const APP = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");

const data = { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Beispiel" }] }, weeks: [] };
const week = {
  tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z",
  blocks: [{ addr: "", titles: Array(7).fill("Nordstrecke"), days: [{ uhrzeit: "07:00-15:00" }],
    pers: [{ perDay: [{ gemeldet: "Max Beispiel", maId: "m1", funktion: "SAKRA" }] }] }],
};
const props = { data, week, waState: {}, drole: "einsatzleiter" };

//  La ligne de montage, telle qu'elle vit dans App.jsx. Le banc la lit au lieu
//  de la décrire : si quelqu'un la déplace ou lui retire sa garde, il rougit.
// RECALAGE MOTIVE (ordre d'ASM 18:06Z) : le signal vient APRES le bandeau des
// lectures tombees. Le banc u-app3-e « PlanEdit montre le bandeau » exige que ce
// bandeau reste COLLE a l'ouverture du div, et une lecture tombee se dit avant
// tout le reste. L'ancre n'est pas affaiblie, elle est RENFORCEE : elle epingle
// desormais l'ORDRE des deux (div, puis bandeau, puis le signal garde), la ou
// elle n'epinglait que le montage.
const MONTAGE = /return\(<div className="dispo-plan" data-anker="plan">\{planLeseFehler\.length>0&&<div [^]*?<\/div>\}(?:\{\/\*[^]*?\*\/\})?\{nichtGesendetHinweisAn\(\)&&<PlanNichtGesendetHinweis ([^/]*)\/>\}/;

describe("T44 · P38 · le signal du haut est MONTÉ, et seulement sous sa clé", () => {
  afterEach(() => nichtGesendetSetzen(null));

  it("(1) App.jsx monte le signal en premier enfant du Wochenplan, derrière la clé", () => {
    const m = APP.match(MONTAGE);
    expect(m, "le montage derrière nichtGesendetHinweisAn() est absent du Wochenplan").not.toBe(null);
    //  Mêmes sources que la ligne du bas : sinon le compte du haut et celui du
    //  bas peuvent dire deux nombres.
    for (const prop of ["data={data}", "week={week}", "waState={waState}", "drole={drole}"]) {
      expect(m[1]).toContain(prop);
    }
    expect(m[1]).toContain("ausser:planAusser");
  });

  it("(2) le signal et sa garde sont importés dans App.jsx", () => {
    expect(APP).toContain("import PlanSendenZeile, { PlanNichtGesendetHinweis } from \"../modules/einsatzsteuerung/components/PlanSendenKnopf.jsx\";");
    expect(APP).toContain("import { nichtGesendetHinweisAn } from \"../modules/einsatzsteuerung/nichtGesendetSchalter.js\";");
  });

  it("(3) AUS : la garde est fermée, rien n'est monté et le signal ne rend rien", () => {
    nichtGesendetSetzen(false);
    expect(nichtGesendetHinweisAn()).toBe(false);
    //  L'expression du montage, à l'identique de App.jsx.
    const monte = nichtGesendetHinweisAn() && h(PlanNichtGesendetHinweis, props);
    expect(monte).toBe(false);
    expect(renderToStaticMarkup(h(PlanNichtGesendetHinweis, props))).toBe("");
  });

  it("(4) AN : le signal est monté, dit son compte et porte son ancre", () => {
    nichtGesendetSetzen(true);
    const monte = nichtGesendetHinweisAn() && h(PlanNichtGesendetHinweis, props);
    expect(monte).not.toBe(false);
    const html = renderToStaticMarkup(monte);
    expect(html).toContain('data-anker="plan.nicht-gesendet"');
    expect(html).toContain("Plan noch nicht gesendet");
    expect(html).toMatch(/\(1\)/);
  });

  it("(5) AUS par défaut : sans clé posée, la garde est fermée", () => {
    nichtGesendetSetzen(null);
    expect(nichtGesendetHinweisAn()).toBe(false);
  });
});
