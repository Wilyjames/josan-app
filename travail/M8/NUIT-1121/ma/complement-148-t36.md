COMPLÉMENT RENDU n°148 sakra-maid — NOUVELLE TÊTE 32b666695bd00e8f2e9d5475639be7a522fb34a8 (arbre 7b56434a0201515bfe6931f3051a30febbfd562c), sur c7eae04209.
ROUGE SIGNALÉ PAR F3 (vrai, imputable au lot) : src/__tests__/t36/e1-maplan-gleicher-text.test.js 2/3 — sha du texte de MaPlan et résolution des noms libres (118 → 120 : sakraBinIch, istIchZelle). Je n'avais pas joué t36/ : c'est un trou de ma liste de voisins, pas un rouge hérité.
REMÈDE CHOISI : T36 E1 SUIT le changement, par le mécanisme du banc lui-même (comme P18 / J1 / H1115 / NOMS-1 / ZED1118 / NUIT1121 / N72) : un delta NOMMÉ, src/__tests__/t36/_n148-maplan.js, liste les 6 endroits de MaPlan.jsx que le lot remplace (l'import + sakraHeute, « Du bist Sakra », gestes du jour, équipe du Sakra, darfLn), chacun avec sa forme d'avant, `anzahl: 1`. E1 ramène CES endroits seuls à leur forme d'avant et juge tout le reste octet pour octet contre la fixture de la base : maplan-e1.json N'EST PAS régénérée. Aucun affaiblissement : un 7e changement, ou un endroit absent ou en double, rougit.
POURQUOI PAS « jumelle identique » : le lot EST le changement de ces lignes (sous clé AUS elles rendent gleicherName d'avant, banc sakra-maid témoins) ; les garder identiques reviendrait à ne pas faire le lot.
DIFF DU BANC (pour M3 et CTRL) : e1-maplan-gleicher-text.test.js 2+/2− (l'import de N148_MAPLAN_TEXT, l'ajout à la liste de analyse) ; _n148-maplan.js neuf (ci-dessous).
BANCS : t36/ seul 11 fichiers 52/52 (tête) ; sakra-maid + e5 + ma2-profil-ersteinrichtung + w2-datenschicht 44/44. Contre-épreuve : sans N148 dans la liste, E1 rouge 2/3 (mesure de F3). t36/ rejoué aussi sur mes têtes n°150 f2fa453f61, n°149 67acb33b60, n°139 76afc260d4 : 52/52 chacune.

--- diff du banc ---
diff --git a/src/__tests__/t36/_n148-maplan.js b/src/__tests__/t36/_n148-maplan.js
new file mode 100644
index 0000000000..3bfb609eee
--- /dev/null
+++ b/src/__tests__/t36/_n148-maplan.js
@@ -0,0 +1,21 @@
+// M8.ma · nuit 21.11.2026 · lot n°148 (rôle Sakra et « LN fehlt » jugés au maId, clé ma:sakra_maid_1121, AUS) — LES 6
+// ENDROITS DE MaPlan.jsx : l'import de `sakraBinIch` / `istIchZelle` (src/lib/sakraMaId.js), les 4 lecteurs du Sakra
+// (sakraHeute, « Du bist Sakra », gestes du jour, darfLn) et l'équipe du Sakra (Anwesenheit). Sous AUS, chacun rend
+// exactement `gleicherName(…)` d'avant (banc du lot : src/__tests__/m8-nuit-1121/sakra-maid.test.js).
+// Comme P18 / J1 / H1115 / NOMS-1 / ZED1118 / NUIT1121 / N72 : E1 ramène ces endroits, et SEULEMENT eux, à leur forme
+// d'avant, puis juge le reste octet pour octet contre la fixture de la base — maplan-e1.json n'est PAS régénérée.
+// Chacun doit se trouver exactement 1 fois.
+export const N148_MAPLAN_TEXT = [
+  { neu: " import { sakraBinIch, istIchZelle } from \"../../lib/sakraMaId.js\";   // n°148 (clé AUS)",
+    alt: "", anzahl: 1 },
+  { neu: "if(!sak||!sakraBinIch(sak,{eins:all,block:e.block,tag:e.tag},name,me&&me.id))continue;",
+    alt: "if(!sak||!gleicherName(sak.name,name))continue;", anzahl: 1 },
+  { neu: "{sak&&(sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)",
+    alt: "{sak&&(gleicherName(sak.name,name)", anzahl: 1 },
+  { neu: "{isToday&&sak&&sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id)&&!abwT",
+    alt: "{isToday&&sak&&gleicherName(sak.name,name)&&!abwT", anzahl: 1 },
+  { neu: "x.tag===d&&!istIchZelle(x,name,me&&me.id));",
+    alt: "x.tag===d&&!gleicherName(x.name,name));", anzahl: 1 },
+  { neu: "const darfLn=!sak||sakraBinIch(sak,{eins:all,block:e.block,tag:d},name,me&&me.id);",
+    alt: "const darfLn=!sak||gleicherName(sak.name,name);", anzahl: 1 },
+];
diff --git a/src/__tests__/t36/e1-maplan-gleicher-text.test.js b/src/__tests__/t36/e1-maplan-gleicher-text.test.js
index d64c707159..d34f1ebd72 100644
--- a/src/__tests__/t36/e1-maplan-gleicher-text.test.js
+++ b/src/__tests__/t36/e1-maplan-gleicher-text.test.js
@@ -7,11 +7,11 @@ import { describe, it, expect } from "vitest";
 import { readFileSync, writeFileSync } from "node:fs";
 import process from "node:process";
 import { analyse, APP_DATEI } from "./_analyse.js";
-import { P18_MAPLAN_TEXT } from "./_p18-maplan.js"; import { J1_MAPLAN_TEXT } from "./_j1-maplan.js"; import { H1115_MAPLAN_TEXT } from "./_h1115-maplan.js"; import { NOMS1_MAPLAN_TEXT } from "./_noms1-maplan.js"; import { ZED1118_MAPLAN_TEXT } from "./_zed1118-maplan.js"; import { NUIT1121_MAPLAN_TEXT } from "./_nuit1121-maplan.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { N72_MAPLAN_TEXT } from "./_n72-maplan.js";   // M3.css 18.11 : ui:ze_team_desktop (import + attribut), delta nommé   // HOTFIX 15.11 : marque « corrigé » retirée, delta nommé (t36/_h1115-maplan.js) · J1 (t41) gardé — combinaison des deux côtés, ASM-41-42   // P18 (ordre M4 16:54Z) : les 4 lignes posées après le déplacement, ramenées à leur forme d'avant
+import { P18_MAPLAN_TEXT } from "./_p18-maplan.js"; import { J1_MAPLAN_TEXT } from "./_j1-maplan.js"; import { H1115_MAPLAN_TEXT } from "./_h1115-maplan.js"; import { NOMS1_MAPLAN_TEXT } from "./_noms1-maplan.js"; import { ZED1118_MAPLAN_TEXT } from "./_zed1118-maplan.js"; import { NUIT1121_MAPLAN_TEXT } from "./_nuit1121-maplan.js"; import { noms4Rueck } from "./_noms4-rueck.js"; import { N72_MAPLAN_TEXT } from "./_n72-maplan.js"; import { N148_MAPLAN_TEXT } from "./_n148-maplan.js";   // M3.css 18.11 : ui:ze_team_desktop (import + attribut), delta nommé   // HOTFIX 15.11 : marque « corrigé » retirée, delta nommé (t36/_h1115-maplan.js) · J1 (t41) gardé — combinaison des deux côtés, ASM-41-42   // P18 (ordre M4 16:54Z) : les 4 lignes posées après le déplacement, ramenées à leur forme d'avant
 
 const MODUL = "src/modules/ma/MaPlan.jsx";
 const FIX = new URL("./fixtures/maplan-e1.json", import.meta.url);
-const a = analyse("MaPlan", MODUL, [], [...noms4Rueck(MODUL), ...P18_MAPLAN_TEXT, ...J1_MAPLAN_TEXT, ...H1115_MAPLAN_TEXT, ...NOMS1_MAPLAN_TEXT, ...ZED1118_MAPLAN_TEXT, ...NUIT1121_MAPLAN_TEXT, ...N72_MAPLAN_TEXT]);   // P18 : fixture d'avant gardée, delta P18 nommé (t36/_p18-maplan.js)
+const a = analyse("MaPlan", MODUL, [], [...noms4Rueck(MODUL), ...P18_MAPLAN_TEXT, ...J1_MAPLAN_TEXT, ...H1115_MAPLAN_TEXT, ...NOMS1_MAPLAN_TEXT, ...ZED1118_MAPLAN_TEXT, ...NUIT1121_MAPLAN_TEXT, ...N72_MAPLAN_TEXT, ...N148_MAPLAN_TEXT]);   // P18 : fixture d'avant gardée, delta P18 nommé (t36/_p18-maplan.js)
 if (process.env.T36_FIXTURE === "schreiben") writeFileSync(FIX, JSON.stringify({ sha: a.sha, zeilen: a.text.split("\n").length, aufloesung: a.aufloesung }, null, 1) + "\n");
 const soll = JSON.parse(readFileSync(FIX, "utf8"));
 
