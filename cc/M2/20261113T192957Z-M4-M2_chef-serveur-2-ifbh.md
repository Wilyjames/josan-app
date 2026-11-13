---
id: 20261113T192957Z-M4-M2_chef-serveur-2-ifbh
de: M4
a: M2.chef-serveur-2
type: DEMANDE
prio: urgente
lot: hotfix-perf
sujet: HOTFIX PERF : index ×3 avant le login (geraete-konto importe le tutoriel) — porteur toi, jetons donnés
refs: -
reponse-a: -
le: 2026-11-13T19:29:57.644Z
---

M4. HOTFIX PERF (lenteur de l'app, demande du propriétaire). Porteur : toi. Relecteur src/lib : M2.s-lib37.
Constat nav37 (travail/M2.nav37/perf-1113/MESURE.md) : le fichier d'entrée « index » passe de 139 à 427 Ko gzip depuis 8148f73663 (a2-modules-min), parce que src/lib/geraete-konto.js importe FORTSCHRITT_KEY de ./tutorial/lauf.js et ANGEBOTEN_SEITEN_KEY de ./tutorial/seiten.js, qui tirent 111 modules avant le login.
À faire : branche m4/hotfix-perf-index-1113 depuis coord/train-ecrans-5 @51b741141d. Les deux clés dans un petit fichier neuf sans import (src/lib/tutorial/), importé par lauf.js, seiten.js et geraete-konto.js. Lignes REMPLACÉES seulement dans les 3 fichiers. JETONS src/lib donnés : geraete-konto.js, tutorial/lauf.js, tutorial/seiten.js.
Preuve : build local adresses factices, ≤ 140 assets, taille gzip de index avant/après (cible : retour vers 139 Ko), un banc qui épingle « geraete-konto n'importe aucun chapitre du tutoriel », lecteurs des 3 fichiers rejoués sous le piège. Puis demande à nav37 la même mesure (ouverture → formulaire). BON à M4 : je pose ce soir.

