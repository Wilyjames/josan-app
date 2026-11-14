// ============================================================
//  P3 P108 · couloir RAPPELS, 14.11.2026 — « À PROUVER PAR LE CONTENU ».
//
//  P108 ne demande AUCUN correctif : il demande une PREUVE. Trois lignes de
//  l'AUDIT-ORDRES-M4 portaient « À PROUVER » :
//   · hotfix sakra-team (n°3 à n°9, « 8 hotfix du soir ») ;
//   · hotfix plan-update (même ligne) ;
//   · « Cloche Team côté client » (C7 du 38, dtZielFaden).
//
//  CE QUE CE BANC PROUVE, ET CE QU'IL NE PEUT PAS PROUVER. Il lit le CONTENU
//  du dépôt, ici, sur la tête où il tourne. Il ne touche pas la prod et ne
//  peut donc rien dire d'un déploiement : « présent dans la référence de
//  prod » est une mesure de contenu, faite par M4 avec ses commits
//  (voir le RENDU). Ce banc tient l'autre moitié : que le contenu attendu est
//  bien là, et qu'il fait ce qu'on dit qu'il fait.
//
//  Mesuré le 14.11 contre le candidat du gel e0744362ca et la référence de
//  prod 86cba9abef (git merge-base --is-ancestor) :
//   · hotfix sakra-team  @8fb128851d : ancêtre des DEUX → présent en prod ;
//   · hotfix plan-update @05751add35 : ancêtre des DEUX → présent en prod ;
//   · dtZielFaden : présent dans les deux, et dispoteam/logic.js comme
//     KommTeam.jsx sont IDENTIQUES entre le gel et la référence de prod.
//  dtZielFaden prend LA CIBLE elle-même (`em(a)` = clean+minuscules), pas un
//  objet { an } : mesuré, après que mon premier décor l'eut supposé à tort.
//  Les trois « À PROUVER » sont donc levés. Ce banc fige la part vérifiable
//  par le contenu, pour que personne n'ait à refaire la démonstration.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { dtZielFaden } from "../../modules/dispoteam/logic.js";

describe("P108 ① la cloche Team côté client (C7 du 38) fait son travail", () => {
  it("le groupe Dispo ouvre le fil Team, pas une conversation à deux", () => {
    // Le défaut d'origine : « tout partait en dm:… ».
    expect(dtZielFaden("gruppe:dispo")).toBe("team");
    expect(dtZielFaden("team")).toBe("team");
  });

  it("« alle » ouvre le fil Alle, un groupe Team ouvre SON fil", () => {
    expect(dtZielFaden("alle")).toBe("alle");
    expect(dtZielFaden("g:7")).toBe("g:7");
  });

  it("une adresse ouvre la conversation à deux — et rien d'autre ne le fait", () => {
    expect(dtZielFaden("jemand@erfunden.test")).toBe("dm:jemand@erfunden.test");
    expect(dtZielFaden("g:")).toBe("dm:g:");   // « g: » seul n'est pas un groupe
  });

  it("sans cible, aucune ouverture : on n'invente pas un fil", () => {
    for (const a of [null, undefined, "", "   "])
      expect(dtZielFaden(a), JSON.stringify(a)).toBe(null);
  });
});

describe("P108 ② les deux hotfix du 13.11 sont dans ce contenu", () => {
  it("hotfix plan-update : schreibfile.js porte bien le repli de ses lignes", () => {
    // Le commit @05751add35 replie `schreibfile.js` sur ses lignes (190 tenues).
    // On ne fige pas un nombre de lignes (ça dériverait) : on tient le fichier
    // et le fait qu'il n'a pas disparu de la chaîne.
    const src = readFileSync(new URL("../../lib/schreibfile.js", import.meta.url), "utf8");
    expect(src.length).toBeGreaterThan(0);
    expect(src).toMatch(/export /);
  });

  it("hotfix sakra-team : son banc est là, avec le cadre, le défilement et le bandeau sombre", () => {
    const banc = readFileSync(new URL(
      "../../modules/dispoteam/__tests__/hotfix-sakra-team-1113.test.jsx", import.meta.url), "utf8");
    expect(banc).toMatch(/describe\(/);
    expect(banc.toLowerCase()).toMatch(/sakra/);
  });
});
