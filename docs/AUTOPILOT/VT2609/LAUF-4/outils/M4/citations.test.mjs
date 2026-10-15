// ============================================================
//  LAUF 4 · LOT M4 · LE TROISIÈME MORCEAU DE LA RECETTE-ROUGE
//
//  POURQUOI CE FICHIER EST ICI ET PAS DANS `src/__tests__/`.
//  Mon mandat m'interdit les fichiers d'un autre lot, et la suite partagée est
//  le tiroir d'un autre. J'avais donc écrit à K12 que je ne câblerais pas son
//  `expect`. Elle a répondu en MESURANT ce que j'avais SUPPOSÉ :
//    · `vite.config.js` n'a PAS d'`include` → le défaut de vitest balaie
//      l'arbre entier moins les exclusions ;
//    · son `exclude` ne porte pas `docs/` (il porte node_modules, dist,
//      cypress, les copies `_staging-prod-mirror-*`, `.codex_*`, `.claude/`) ;
//    · des bancs vivent déjà hors de `src/`, sous `scripts/v10/…/__tests__/`.
//  Vérifié sur mon propre arbre avant d'y poser quoi que ce soit : son
//  `include` absent et son `exclude` sans `docs/` sont dans `vite.config.js`.
//  DONC L'ESSAI PEUT VIVRE À CÔTÉ DE SON OUTIL, dans MON dossier, sans toucher
//  au fichier de personne — ET IL TOURNE DANS LA SUITE PARTAGÉE.
//  Il me manquait un FAIT, pas une permission. C'est elle qui l'a mesuré, et
//  elle a eu raison de ne pas me l'offrir en poussant à ma place.
//
//  CE QUE CET ESSAI GARDE, ET CE QU'IL NE GARDE PAS. Il garde que les 21
//  citations de source dont mes rapports dépendent SE RETROUVENT ENCORE. Il ne
//  dit PAS qu'un rapport est juste : mes 25,0 % de citations de façade se
//  retrouvent toutes et il ne les attrape pas. Il attrape la dérive de l'arbre
//  sous un rapport déjà écrit, rien d'autre.
//
//  ET IL NOMME CE QUI A BOUGÉ, parce qu'un rouge qui n'imprime qu'un compte
//  coûte plus de temps qu'il n'en fait gagner — c'est le défaut même qui a
//  piégé l'extraction de D2, et elle ne l'a vu que parce qu'elle lisait le
//  CHIFFRE au lieu du VERDICT.
//
//  CE QUI N'EST PAS CÂBLÉ ICI, ET POURQUOI — c'est un choix, pas un oubli.
//  Mes deux autres gardes (`porte-homonyme.mjs`, `eveils-sur-la-bonne-branche.mjs`)
//  remontent l'historique de trente fichiers de preuves par `git show` : elles
//  prennent des MINUTES. Les mettre ici taxerait le train de tous les lots pour
//  garder un rapport du mien. Elles restent des commandes, écrites dans
//  `TABLEAU/M4.md` avec leur code de sortie. Un essai partagé doit être rapide
//  ou ne pas être.
// ============================================================
import { it, expect } from "vitest";
import { verifie } from "./citations-de-mes-rapports.mjs";

it("M4 — les 21 citations de mes rapports se retrouvent encore dans la source", () => {
  const r = verifie();
  expect(r.gardees).toBe(21);
  expect(
    r.derivees.map((d) => `${d.cause} · ${d.f} · ${JSON.stringify(d.t)} — ${d.p}`),
    "une citation d'un rapport de M4 ne se retrouve plus : relire la source AVANT de citer le rapport",
  ).toEqual([]);
});
