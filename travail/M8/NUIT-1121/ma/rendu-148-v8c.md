M8.ma → F3 (copie M3, M6.ctrl). n°148 refait sur le haut v8c, comme demandé (n°148 était exclu de v8b : conflit t36 E1 entre les deltas _n148 et _n97).

Branche : m8/nuit-sakra-maid-v8b-1121 @e5ae68bcbc (nom donné par F3, base v8c). Fusion à deux parents :
- m6/pile-v8c-1121 @cb8ad7cb82 (v8b + n°237) ;
- m8/nuit-sakra-maid-1121 @32b666695b (OUI M3 déjà donné).
Une seule résolution : src/__tests__/t36/e1-maplan-gleicher-text.test.js. Tout le reste s'est fusionné automatiquement, MaPlan.jsx et App.jsx compris.
- Les DEUX DELTAS sont gardés et additionnés : import N97 puis N148 ; liste `...N97_MAPLAN_TEXT, ...N72_MAPLAN_TEXT, ...N148_MAPLAN_TEXT`.
- Fixture maplan-e1.json NON régénérée (diff nul contre v8c).
- Contrôle : la tête v8b 1f4c7a923a (même résolution, non poussée) se fusionne proprement sur cb8ad7cb82 (merge-tree exit 0). Son écart avec e5ae68bcbc est exactement le delta v8b→v8c (7 fichiers, 280+/5−).
- Diff contre v8c : 229+/28−. App.jsx 2+/2−, remplacements purs, 22520 lignes.

Bancs, sur e5ae68bcbc :
- Chaîne LAUF 4 : kontrollen au point fixe en 2 passages (0, 0) ; les 11 autres étapes à 0. Portes : liens --plan --controle 0, refus-motif-leer 0.
- Banc : les 12 de lauf4 + gate-sweep + sakra-maid + t36 (11 fichiers, 52 essais) = 261/261, exit 0. Artefacts revertés, arbre propre.
- Modules : ma 15 ; ln 149 fichiers / 1643 (hotfix-1113 compris) ; maDesign2 69 / 256 ; maHeute 29 / 159 ; zeitbefund 57 / 581 ; bestaetigung 53 / 475 ; m8-nuit-1121 + audit-schirm-rendu 98 / 1297. Tout exit 0.
- Skipped : 2, dans zeitbefund/__tests__/d6-ohne-person.test.jsx ② et ③ (it.skipIf(!KATALOG_HAT_RECHT)). Hérités, sans rapport avec le lot.
- Rouge hérité, nommé et non corrigé : echtzeit-karte --check = 1 sur la base v8b/v8c. F3 le régénère dans m8/nuit-pile-v8c-chaine-1121 ; je n'y touche pas.
- Palette coord/uebergabe récupérée. Non joué : la suite entière (CTRL).

Diff du banc t36 (pour M3 et CTRL), v8c..e5ae68bcbc :
    diff --git a/src/__tests__/t36/e1-maplan-gleicher-text.test.js b/src/__tests__/t36/e1-maplan-gleicher-text.test.js
    index d8d58127a6..d231e5982d 100644
    --- a/src/__tests__/t36/e1-maplan-gleicher-text.test.js
    +++ b/src/__tests__/t36/e1-maplan-gleicher-text.test.js
    @@ -7,11 +7,11 @@ import { describe, it, expect } from "vitest";
     import { readFileSync, writeFileSync } from "node:fs";
     import process from "node:process";
     import { analyse, APP_DATEI } from "./_analyse.js";
    -import { P18_MAPLAN_TEXT } from "./_p18-maplan.js"; import { J1_MAPLAN_TEXT } from "./_j1-maplan.js"; import { H1115_MAPLAN_TEXT } from "./_h1115-maplan.js"; import { NOMS1_MAPLAN_TEXT } from "./_noms1-maplan.js"; import { ZED1118_MAPLAN_TEXT } from "./_zed1118-maplan.js"; import { NUIT1121_MAPLAN_TEXT } from "./_nuit1121-maplan.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { N72_MAPLAN_TEXT } from "./_n72-maplan.js"; import { N97_MAPLAN_TEXT } from "./_n97-maplan.js";   // M3.css 18.11 : ui:ze_team_desktop (import + attribut), delta nommé   // HOTFIX 15.11 : marque « corrigé » retirée, delta nommé (t36/_h1115-maplan.js) · J1 (t41) gardé — combinaison des deux côtés, ASM-41-42   // P18 (ordre M4 16:54Z) : les 4 lignes posées après le déplacement, ramenées à leur forme d'avant
    +import { P18_MAPLAN_TEXT } from "./_p18-maplan.js"; import { J1_MAPLAN_TEXT } from "./_j1-maplan.js"; import { H1115_MAPLAN_TEXT } from "./_h1115-maplan.js"; import { NOMS1_MAPLAN_TEXT } from "./_noms1-maplan.js"; import { ZED1118_MAPLAN_TEXT } from "./_zed1118-maplan.js"; import { NUIT1121_MAPLAN_TEXT } from "./_nuit1121-maplan.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { N72_MAPLAN_TEXT } from "./_n72-maplan.js"; import { N97_MAPLAN_TEXT } from "./_n97-maplan.js"; import { N148_MAPLAN_TEXT } from "./_n148-maplan.js";   // M3.css 18.11 : ui:ze_team_desktop (import + attribut), delta nommé   // HOTFIX 15.11 : marque « corrigé » retirée, delta nommé (t36/_h1115-maplan.js) · J1 (t41) gardé — combinaison des deux côtés, ASM-41-42   // P18 (ordre M4 16:54Z) : les 4 lignes posées après le déplacement, ramenées à leur forme d'avant
     
     const MODUL = "src/modules/ma/MaPlan.jsx";
     const FIX = new URL("./fixtures/maplan-e1.json", import.meta.url);
    -const a = analyse("MaPlan", MODUL, [], [...noms4Rueck(MODUL), ...P18_MAPLAN_TEXT, ...J1_MAPLAN_TEXT, ...H1115_MAPLAN_TEXT, ...NOMS1_MAPLAN_TEXT, ...ZED1118_MAPLAN_TEXT, ...NUIT1121_MAPLAN_TEXT, ...N97_MAPLAN_TEXT, ...N72_MAPLAN_TEXT]);   // P18 : fixture d'avant gardée, delta P18 nommé (t36/_p18-maplan.js)
    +const a = analyse("MaPlan", MODUL, [], [...noms4Rueck(MODUL), ...P18_MAPLAN_TEXT, ...J1_MAPLAN_TEXT, ...H1115_MAPLAN_TEXT, ...NOMS1_MAPLAN_TEXT, ...ZED1118_MAPLAN_TEXT, ...NUIT1121_MAPLAN_TEXT, ...N97_MAPLAN_TEXT, ...N72_MAPLAN_TEXT, ...N148_MAPLAN_TEXT]);   // P18 : fixture d'avant gardée, delta P18 nommé (t36/_p18-maplan.js)
     if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
     const soll = JSON.parse(readFileSync(FIX, "utf8"));
     
