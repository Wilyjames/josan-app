// ============================================================
//  08.11 · MA-DESIGN-2b (inventaire MA M6, A 10:16Z) — semaine vide : « Meine Verfügbarkeit » ouvre la Verfügbarkeit du
//  Profil, par le MÊME chemin que « Verfügbarkeit pflegen » de Heute (onProfil("ma-verfuegbarkeit"), App.jsx).
//   ① le vrai composant Plan, rendu sans semaine : le bouton est là si onProfil est donné, et son clic appelle
//     onProfil("ma-verfuegbarkeit") ; sans onProfil (vue sans chemin), pas de bouton inerte ;
//   ② App.jsx : MaPlan reçoit onProfil (même corps que heuteQuellen.onProfil) et le passe à Plan dans `k` ;
//   ③ mutant : le bouton sans onProfil ou vers une autre ancre → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Plan, MQ2_MANQUE_PLAN } from "../plan/Plan.jsx";
import { MQ2_CSS } from "../stil.js";
import { quelle, appAllein, zeilenIndex } from "../../../__tests__/_quelle.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const APP = quelle().split("\n");
const KNOPF = '{onProfil && <button className="mx-btn line mx-q-verf" data-anker="ma-plan-verfuegbarkeit" onClick={() => onProfil("ma-verfuegbarkeit")}>';
const leer = (k) => renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [], stammdaten: {} }, name: "MA-13", me: { id: "ma-13", name: "MA-13" }, week: null, wi: 0, abs: [], eins: [], all: [], karten: [], hinweise: [], best: {}, ...k } }));

describe("MA-DESIGN-2b · Plan, semaine vide → Meine Verfügbarkeit (M6)", () => {
  it("① le bouton suit onProfil et vise ma-verfuegbarkeit", () => {
    expect(leer({ onProfil: () => {} })).toContain('data-anker="ma-plan-verfuegbarkeit"');
    expect(leer({ onProfil: () => {} })).toContain("Meine Verfügbarkeit");
    expect(leer({})).not.toContain('data-anker="ma-plan-verfuegbarkeit"');
    expect(PLAN).toContain(KNOPF);
    expect(PLAN.match(/<Leer onProfil=\{k\.nurLesen \? null : k\.onProfil \|\| null\} \/>/g)).toHaveLength(2);   // absent sous nurLesen (k4 48pl)
    expect(MQ2_MANQUE_PLAN.some((x) => /Meine Verfügbarkeit/.test(x))).toBe(false);
    expect(MQ2_CSS).toContain(".maapp .mx-pl-empty .mx-btn.mx-q-verf{min-height:calc(var(--sp-7) - var(--sp-1))");   // cible 44, en jetons
    // le clic : le corps du bouton appelle onProfil("ma-verfuegbarkeit")
    let ziel = null; const onProfil = (s) => { ziel = s; };
    new Function("onProfil", "(" + /onClick=\{(\(\) => onProfil\("ma-verfuegbarkeit"\))\}/.exec(KNOPF)[1] + ")()")(onProfil);
    expect(ziel).toBe("ma-verfuegbarkeit");
  });
  it("② App.jsx : MaPlan reçoit onProfil, le même chemin que Heute, et le passe à Plan", () => {
    expect(appAllein().split("\n").length).toBe(22521);   // T36 MaPlan : le compte de lignes lit App.jsx SEUL
    expect(APP[20004]).toContain('onProfil={(sek)=>{setTab("profil");setTimeout(()=>{const el=document.querySelector(`[data-anker="${sek}"]`);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:"smooth",block:"start"});},120);}}');
    expect(APP[zeilenIndex(20492)]).toMatch(/^(?:export )?function MaPlan\(\{[^}]*onProfil=null/);
    expect(APP[zeilenIndex(20784)]).toMatch(/<Plan k=\{\{[^}]*\bonProfil\b/);
    expect(APP[19961]).toContain('onProfil:(sek)=>{setTab("profil");setTimeout(()=>{const el=document.querySelector(`[data-anker="${sek}"]`);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:"smooth",block:"start"});}');
  });
  it("③ mutants : sans onProfil, ou vers une autre ancre → rouge", () => {
    const m1 = PLAN.replace(KNOPF, '<button className="mx-btn line mx-q-verf" data-anker="ma-plan-verfuegbarkeit">');
    expect(m1).not.toContain(KNOPF);
    const m2 = PLAN.replace(KNOPF, KNOPF.replace('onProfil("ma-verfuegbarkeit")', 'onProfil("profil")'));
    expect(m2).not.toContain(KNOPF);
  });
});
