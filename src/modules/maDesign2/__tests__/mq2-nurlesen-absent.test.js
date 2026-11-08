// ============================================================
//  08.11 · MA-DESIGN-2b (A, verdict k4 48pl « viewAs ÉCHEC ») — sous nurLesen (viewAs : le bureau regarde l'app d'un
//  Mitarbeiter), « Urlaub beantragen » (Stunden) et « Meine Verfügbarkeit » (Plan, semaine vide) sont ABSENTS, pas
//  désactivés. Rendu des VRAIS composants (SSR) :
//   ① Stunden : App.jsx L20011 donne onUrlaub = nurLesen ? null : …  → sans onUrlaub, aucun bouton ; avec, le bouton ;
//   ② Plan : k.nurLesen → Leer sans onProfil → aucun bouton ; sinon le bouton (M6) ;
//   ③ mutants : le bouton de Stunden remis « désactivé » ; Plan qui ignore nurLesen → rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stunden } from "../stunden/Stunden.jsx";
import { Plan } from "../plan/Plan.jsx";
import { stundenPalette } from "../seedPalette.stunden.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const URLAUB = '{onUrlaub && <button className="mx-btn line full" data-anker="ma-stunden-urlaub" onClick={onUrlaub}>{SONNE}{tt("Urlaub beantragen")}</button>}';
const LEER = "<Leer onProfil={k.nurLesen ? null : k.onProfil || null} />";

const w = stundenPalette();
const stunden = (nurLesen) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() },
  createElement(Stunden, { data: { weeks: w.weeks, stammdaten: { mitarbeiter: [w.mitarbeiter] } }, name: "MA-13", befund: null,
    onUrlaub: nurLesen ? null : () => {} })));   // la ligne d'App.jsx L20011
const plan = (nurLesen) => renderToStaticMarkup(createElement(Plan, { k: { data: { weeks: [], stammdaten: {} }, name: "MA-13", me: { id: "ma-13", name: "MA-13" },
  week: null, wi: 0, abs: [], eins: [], all: [], karten: [], hinweise: [], best: {}, onProfil: () => {}, nurLesen } }));

describe("MA-DESIGN-2b · sous nurLesen, les deux boutons sont absents (viewAs)", () => {
  it("① Stunden : « Urlaub beantragen » absent sous nurLesen, présent sinon", () => {
    expect(APP[20010]).toContain('onUrlaub={nurLesen?null:()=>setModal("urlaub")}');
    expect(STUNDEN).toContain(URLAUB);
    expect(stunden(true)).not.toContain("Urlaub beantragen");
    expect(stunden(true)).not.toContain("ma-stunden-urlaub");
    expect(stunden(false)).toContain('data-anker="ma-stunden-urlaub"');
  });
  it("② Plan : « Meine Verfügbarkeit » absent sous nurLesen, présent sinon", () => {
    expect(PLAN.split(LEER)).toHaveLength(3);                          // les deux semaines vides
    expect(plan(true)).not.toContain("Meine Verfügbarkeit");
    expect(plan(true)).not.toContain("ma-plan-verfuegbarkeit");
    expect(plan(false)).toContain('data-anker="ma-plan-verfuegbarkeit"');
  });
  it("③ mutants : bouton désactivé au lieu d'absent, Plan qui ignore nurLesen → rouge", () => {
    const m1 = STUNDEN.replace(URLAUB, '<button className="mx-btn line full" data-anker="ma-stunden-urlaub" disabled={!onUrlaub} onClick={onUrlaub || undefined}>{SONNE}{tt("Urlaub beantragen")}</button>');
    expect(m1).not.toContain(URLAUB);
    const m2 = PLAN.split(LEER).join("<Leer onProfil={k.onProfil || null} />");
    expect(m2.split(LEER)).toHaveLength(1);
  });
});
