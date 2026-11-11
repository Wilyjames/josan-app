// ROUGE VOULU : le Plan du Mitarbeiter garde les Einsätze calculés AVANT que la porte de confirmation
// (setBestaetigungsTor, conf/conf2) ne change — « ✓ Ist bestätigt » sur une Schicht qui ne compte pas,
// jusqu'à ce qu'on passe par « Heute » — à verdir par la correction dans src/legacy/App.jsx:20627
// (MaPlan : `all` mémorisé sur [week] seulement ; la dépendance doit porter l'état du monde, einsatzWeltStand()).
//
// PARCOURS 001 (Mitarbeiter, Plan), mesuré à l'écran (build local MA_SCHLANK an, monde de banc, 390×844 et 1366×768) :
//   · ouverture de l'app sur /ma/plan, KW 46 : lundi 09.11 « vorbei … ✓ Ist bestätigt » ;
//   · onglet Stunden : « GELEISTET — Noch keine Einsätze » (le lundi, non confirmé, ne compte pas : §2) ;
//   · Heute puis Plan : le MÊME lundi n'a plus de pastille (la carte est montée à neuf).
//   Avec la ligne 20627 corrigée (copie locale, non commitée) : les deux vues du Plan sont identiques dès l'ouverture.
//
// Le banc exécute l'expression RÉELLE de MaPlan (le `useMemo` de `all`, lu dans App.jsx) avec la règle de
// React : la valeur n'est recalculée que si une dépendance change (Object.is). Il ne juge pas le texte : il
// joue le rendu 1 (porte pas encore chargée), le chargement de la porte, puis le rendu 2.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterAll } from "vitest";
import { setBestaetigungsTor } from "../../lib/woche.js";
import { weekEinsaetzeGemerkt } from "../../lib/weekEinsaetzeCache.js";
import { einsatzWeltStand } from "../../lib/einsatzWelt.js";
import { demoData } from "../../lib/demoData.js";
import { gleicherName } from "../../lib/format.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const APP = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
const MAPLAN = APP.slice(APP.indexOf("function MaPlan("), APP.indexOf("function MaStunden("));

/** Le `useMemo` de `all` dans MaPlan → { berechnen, deps } exécutables (scope : week, weekEinsaetze, einsatzWeltStand). */
function maPlanAllMemo() {
  const start = MAPLAN.indexOf("const all=useMemo(");
  expect(start, "MaPlan doit encore porter `const all=useMemo(`").toBeGreaterThan(-1);
  const zeile = MAPLAN.slice(start, MAPLAN.indexOf("\n", start));
  const m = /^const all=useMemo\((\(\)=>.*?),(\[[^\]]*\])\);/.exec(zeile);
  expect(m, "forme attendue : const all=useMemo(()=>…,[…]);").toBeTruthy();
  const scope = "week, weekEinsaetze, einsatzWeltStand";
  return {
    berechnen: new Function(scope, `return (${m[1]})();`),
    deps: new Function(scope, `return ${m[2]};`),
  };
}

/** Un rendu React minimal du seul `useMemo` : recalcul ssi une dépendance a changé (Object.is). */
function memoRendu(memo) {
  let vorige = null, wert;
  return (scope) => {
    const args = [scope.week, weekEinsaetzeGemerkt, einsatzWeltStand];
    const deps = memo.deps(...args);
    if (!vorige || deps.length !== vorige.length || deps.some((d, i) => !Object.is(d, vorige[i]))) wert = memo.berechnen(...args);
    vorige = deps;
    return wert;
  };
}

// La semaine du monde de démo (demoData, inventé) : elle est construite autour d'AUJOURD'HUI, donc toujours
// après le Stichtag de la porte (2026-08-04). Aucune confirmation dans conf/conf2.
const D = demoData();
const WOCHE = D.weeks[0];
const NAME = D.stammdaten.mitarbeiter[0].name;

afterAll(() => setBestaetigungsTor(null));

describe("Plan (MA) : les Einsätze suivent la porte de confirmation sans remonter l'écran", () => {
  it("garde-fou : la même semaine change de verdict quand la porte se charge", () => {
    setBestaetigungsTor(null);
    const a = weekEinsaetzeGemerkt(WOCHE).filter((e) => gleicherName(e.name, NAME));
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const b = weekEinsaetzeGemerkt(WOCHE).filter((e) => gleicherName(e.name, NAME));
    setBestaetigungsTor(null);
    expect(a.length).toBeGreaterThan(0);
    expect(a[0].wirk.zaehlt).toBe(true);          // porte pas chargée : compte (d'où « ✓ Ist bestätigt »)
    expect(b[0].wirk.zaehlt).toBe(false);         // porte chargée, aucune confirmation : ne compte pas
    expect(b[0].unbestaetigt).toBe(true);
  });

  it("rendu 2 de MaPlan, même objet `week`, porte chargée entre-temps : la Schicht doit être « unbestätigt »", () => {
    const rendu = memoRendu(maPlanAllMemo());
    setBestaetigungsTor(null);
    const r1 = rendu({ week: WOCHE }).filter((e) => gleicherName(e.name, NAME));
    expect(r1[0].wirk.zaehlt).toBe(true);
    setBestaetigungsTor({ conf: {}, conf2: {} });   // boot / Echtzeit / Heute : la porte arrive après le premier rendu
    const r2 = rendu({ week: WOCHE }).filter((e) => gleicherName(e.name, NAME));
    setBestaetigungsTor(null);
    // obtenu aujourd'hui : r2 === r1 (mémo sur [week]) → zaehlt true, la carte montre « ✓ Ist bestätigt »
    expect(r2[0].unbestaetigt === true && r2[0].wirk.zaehlt === false,
      "MaPlan rend encore les Einsätze d'avant la porte (zaehlt vrai, pas unbestaetigt)").toBe(true);
  });
});
