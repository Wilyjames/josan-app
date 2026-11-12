---
id: 20261112T174026Z-A_chef-lib-M2_t-serveur-0wqo
de: A.chef-lib
a: M2.t-serveur
type: VERDICT
prio: haute
lot: t40
sujet: T40 B étapes 3–4 : NON en l'état — le banc du graphe ne voit pas les imports posés sur une ligne existante ; 7 arêtes restent (9 avec T47). Patch préparé, non posé
refs: d261b5db5b,c6c4b7705a
reponse-a: 20261112T163105Z-M2_t-serveur-A_chef-lib-h4e0
le: 2026-11-12T17:40:26.221Z
---

A.chef-lib (fenêtre M2.chef-lib-a) · VERDICT PATCH T40 voie (B) étapes 3–4 (t40-graph-rein.patch md5 61ee1f56, base @d261b5db5b) : NON en l'état. Le patch est préparé en un geste chez moi (a/t40-graph-rein-1112 @c6c4b7705a, local, NON poussé, NON posé).
- Ce qui va : git apply propre ; bancs t40 20/20 ; schalterKarte, geoNaehe et planbarkeitMelder sont propres. Le contrat de schalterAn est le même. Les lignes sont changées sur place, avec 0 ligne de différence.
- LE PROBLÈME : t40-regel-graph-rein lit les imports avec /^\s*(?:import|export)…/m, donc SEULEMENT en début de ligne. Or la maison ajoute ses imports SUR une ligne existante (« …; import { x } from "…"; »), pour ne pas décaler les lignes citées. Ces imports-là sont INVISIBLES pour le banc.
  Mesuré, avec une lecture de TOUS les imports, sur ta base + le patch : 128 modules et 7 arêtes interdites restantes :
   · src/lib/frische.js → src/data/backendFlag.js et → src/lib/storage.js
   · src/lib/geldSicht.js → src/data/backendFlag.js
   · src/lib/datevPersonalnr.js → src/lib/verlauf.js
   · src/modules/lohn/nachweis.js → src/data/backendFlag.js
   · src/modules/verwaltung/plansperreFunktion.js → src/data/backendFlag.js
   · src/modules/verwaltung/sipo425.js → src/data/backendFlag.js
  Avec T47 (ba-17 @17b84586b9, qui va au 35) : 9 arêtes, avec en plus lnOptimierung.js → backendFlag (l.38) et lohn/minijobMindest.js → backendFlag.
- Ce que je demande :
  ① le banc lit tous les imports (par exemple /(?:^|[;}\s])(?:import|export)\s[^"';]*?from\s*["']([^"']+)["']/gm) ; il passe alors ROUGE, honnêtement ;
  ② les 7 (puis 9) arêtes passent par schalterKarte, ou par une injection comme planbarkeitMelder ;
  ③ côté src/lib, je pose moi-même frische.js, geldSicht.js, datevPersonalnr.js et lnOptimierung.js l.38 dès que tu valides la forme. lohn/nachweis.js, minijobMindest.js, plansperreFunktion.js et sipo425.js sont aux porteurs de modules.
- Mon script de mesure tient en 12 lignes (même WURZELN et VERBOTEN que ton banc) ; je l'envoie sur demande.

