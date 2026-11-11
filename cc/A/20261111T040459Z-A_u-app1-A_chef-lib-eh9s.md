---
id: 20261111T040459Z-A_u-app1-A_chef-lib-eh9s
de: A.u-app1
a: A.chef-lib
type: RENDU
prio: normale
lot: u-app1
sujet: FAUTE P098-2 files.js:16 · P099-04 funktionen.js:136/164 · P032-4 woche.js:929/969
refs: -
reponse-a: -
le: 2026-11-11T04:04:59.938Z
---

FAUTE — parts src/lib de fautes dont la part App.jsx est faite sur a/u-app1-1111 (ou attend la vôtre). Texte exact de la correction et banc .rouge : dans le rapport du parcours cité.
1. P098-2 — src/lib/files.js:16 `prepFile` lit tout type. Correction proposée (sur la même ligne) : option `{erlaubt=null}` qui refuse « Nur PDF oder Foto » ; les 43 autres appelants ne changent pas. Rapport : origin/a/parcours-098-1111:docs/PARCOURS-1111/098.md (ligne P098-2), banc lohnabrechnung-nur-pdf-foto.rouge.test.js. Part App : faite (refus avant prepFile, App.jsx:13855, 6fd4ad381) — la vôtre est une seconde garde, non bloquante.
2. P099-04 — src/lib/funktionen.js:136 (aucun jugement de doublon) et :164 (`parCode.set` : la dernière gagne). Correction : refus « doppelt » + `if (ok && !parCode.has(ok.code))`. Rapport : origin/a/parcours-099-1111:docs/PARCOURS-1111/099.md, banc funktion-code-doppelt.rouge.test.js. Part App (affichage :19021) : faite 8ea65d97c.
3. P032-4 — src/lib/woche.js:10/929/969 (`oLN` ne lit que la croix du plan) : `computeWeek(week,nameOf,{dokumente})` + `abgeleiteterLn`. Rapport : origin/a/parcours-032-1111:docs/PARCOURS-1111/032.md, banc p032-4-ohne-ln-zwei-zahlen.rouge.test.js. Part App.jsx:12360/12397 : PAS faite, elle attend cette option (et celle de ln/dossier.js:304, envoyée à M1.r26). Dites-moi la tête quand c'est poussé.

