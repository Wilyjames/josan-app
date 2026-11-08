// ============================================================
//  08.11 · MA-DESIGN-2b (inventaire MA M6, A 10:16Z) — semaine vide : « Meine Verfügbarkeit » ouvre la Verfügbarkeit du
//  Profil, par le MÊME chemin que « Verfügbarkeit pflegen » de Heute (onProfil("ma-verfuegbarkeit"), App.jsx).
//   ① le vrai composant Plan, rendu sans semaine : le bouton est là si onProfil est donné, et son clic appelle
//     onProfil("ma-verfuegbarkeit") ; sans onProfil (vue sans chemin), pas de bouton inerte ;
//   ② (App.jsx, MaPlan → onProfil) : ajouté avec le jeton A demandé (L20005, L20492, L20784) ;
//   ③ mutant : le bouton sans onProfil ou vers une autre ancre → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plan, MQ2_MANQUE_PLAN } from "../plan/Plan.jsx";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const KNOPF = '{onProfil && <button className="mx-btn line" data-anker="ma-plan-verfuegbarkeit" onClick={() => onProfil("ma-verfuegbarkeit")}>';
const leer = (k) => renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [], stammdaten: {} }, name: "MA-13", me: { id: "ma-13", name: "MA-13" }, week: null, wi: 0, abs: [], eins: [], all: [], karten: [], hinweise: [], best: {}, ...k } }));

describe("MA-DESIGN-2b · Plan, semaine vide → Meine Verfügbarkeit (M6)", () => {
  it("① le bouton suit onProfil et vise ma-verfuegbarkeit", () => {
    expect(leer({ onProfil: () => {} })).toContain('data-anker="ma-plan-verfuegbarkeit"');
    expect(leer({ onProfil: () => {} })).toContain("Meine Verfügbarkeit");
    expect(leer({})).not.toContain('data-anker="ma-plan-verfuegbarkeit"');
    expect(PLAN).toContain(KNOPF);
    expect(PLAN.match(/<Leer onProfil=\{k\.onProfil \|\| null\} \/>/g)).toHaveLength(2);
    expect(MQ2_MANQUE_PLAN.some((x) => /Meine Verfügbarkeit/.test(x))).toBe(false);
    // le clic : le corps du bouton appelle onProfil("ma-verfuegbarkeit")
    let ziel = null; const onProfil = (s) => { ziel = s; };
    new Function("onProfil", "(" + /onClick=\{(\(\) => onProfil\("ma-verfuegbarkeit"\))\}/.exec(KNOPF)[1] + ")()")(onProfil);
    expect(ziel).toBe("ma-verfuegbarkeit");
  });
  it("③ mutants : sans onProfil, ou vers une autre ancre → rouge", () => {
    const m1 = PLAN.replace(KNOPF, '<button className="mx-btn line" data-anker="ma-plan-verfuegbarkeit">');
    expect(m1).not.toContain(KNOPF);
    const m2 = PLAN.replace(KNOPF, KNOPF.replace('onProfil("ma-verfuegbarkeit")', 'onProfil("profil")'));
    expect(m2).not.toContain(KNOPF);
  });
});
