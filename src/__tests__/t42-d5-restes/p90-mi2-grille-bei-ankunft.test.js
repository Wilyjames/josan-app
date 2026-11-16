// ============================================================
//  LAUF 4 · P3 P90 (train 42) · mi-2 — LA GRILLE NE SE RECALCULAIT PAS QUAND
//  LA LISTE DES ORPHELINES ARRIVAIT.
//
//  LA PREUVE (audit mae tour 4, PREUVE-T10.md:27, ORDRES-LOT-18) :
//    « mi-2 : la grille PlanEdit doit se recalculer quand la liste arrive. »
//
//  LE CHEMIN. Les marques « nicht gesendet » du Wochenboard viennent de
//  `nichtGesendeteSchichten({week, waState, …})`. Cette fonction juge par
//  `sicht(waState)`, et `sicht` croise la carte des envois avec la LISTE DES
//  ORPHELINES du module (`ohneStand`, planSenden.js:618-632) — state:wa_ohne.
//  Or cette liste arrive APRÈS le premier rendu : elle se lit par requête
//  (useWaOhne), et le temps réel la relance quand elle change ailleurs.
//
//  CE QUE ÇA COÛTE. Le `useMemo` de PlanEdit ne nomme pas cette liste dans ses
//  dépendances, et PlanEdit ne s'abonne pas au hook. Tant que rien d'autre ne
//  fait re-rendre l'écran, la grille garde les marques calculées SANS la liste :
//  une cellule orpheline — personne à qui envoyer — passe pour envoyée, ou
//  l'inverse. La Dispo lit alors un Wochenboard qui ne dit pas la vérité du
//  moment, et elle ne le sait pas : rien à l'écran ne signale que la liste est
//  arrivée entre-temps.
//
//  LA FORME. `useWaOhne()` existe déjà pour ça : il rend la liste courante et
//  abonne l'écran à ses changements (useSyncExternalStore). PlanEdit l'appelle
//  et la nomme dans les dépendances — rien d'autre.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const LIGNE = () => {
  const i = APP.indexOf("const nichtGesendet=useMemo(");
  expect(i, "le memo des marques existe").toBeGreaterThan(-1);
  return APP.slice(APP.lastIndexOf("\n", i) + 1, APP.indexOf("\n", i));
};

describe("P90 · mi-2 — la grille suit la liste des orphelines", () => {
  it("① PlanEdit s'abonne à la liste", () => {
    expect(LIGNE(), "useWaOhne() est appelé là où la grille se calcule")
      .toMatch(/useWaOhne\(\)/);
  });

  it("② et la liste est nommée dans les dépendances du memo", () => {
    const l = LIGNE();
    const i = l.indexOf("const nichtGesendet=useMemo(");
    //  la liste des dépendances de CE memo : du « ,[ » qui suit son corps
    //  jusqu'au « ]) » qui le ferme (la ligne en porte plusieurs).
    const fin = l.indexOf("]);", i);
    const deps = l.slice(l.lastIndexOf(",[", fin), fin);
    expect(deps, "sans elle, React ne recalcule pas à l'arrivée").toMatch(/waOhne/);
  });

  it("③ le hook rend bien la liste courante et abonne l'écran", () => {
    const H = readFileSync(new URL("../../modules/einsatzsteuerung/useWaOhne.js", import.meta.url), "utf8");
    expect(H, "useSyncExternalStore : l'écran se re-rend quand la liste change")
      .toMatch(/useSyncExternalStore\(waOhneHoeren, waOhneStand/);
  });
});
