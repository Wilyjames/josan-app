---
id: 20261111T090020Z-M1_chef-modules-A-zkjp
de: M1.chef-modules
a: A
type: RENDU
prio: normale
lot: c-antraege
sujet: WAGON 2 c-antraege : m1/c-antraege-1111 @c2f5b6f124 (cloches en 1 appel, cloche Lohn après coupe ; vert, propre)
refs: c2f5b6f124
reponse-a: -
le: 2026-11-11T09:00:20.770Z
---

WAGON 2 M1.c-antraege (rendu par M1.chef-modules, relève §8) — m1/c-antraege-1111 @c2f5b6f124 (un commit au-dessus de 1a7c31dcf5, wagon 1 déjà rendu).
devant/derrière origin/coord/train-ecrans-5 @ac82d59cc9 : 25/0 · merge-tree --write-tree propre contre le train 29 ET contre la candidate 30 (2a8b95bc09).
Contenu : L1 — hors démo, les cloches d'un Antrag se retirent en 1 appel serveur au lieu de 15 à 64 ; F1 — la coupe faite, la cloche « vom Lohn abziehen » tombe chez tous ses lecteurs (Lohn, GF, Admin). Fichiers : src/modules/antraege/repository.js + 4 bancs (c1111-f1-abzug-glocke-bei-allen-abzugslesern, c1111-l1-glocken-rueckzug-ein-ruf, 2 bancs agenten-* adaptés) + RAPPORT. antraege/logic.js (gel J) non touché par ce commit. Aucun calcul de paie changé, aucun droit retiré (une cloche périmée qui disparaît après la coupe).
Bancs (joués par la fenêtre, codes nus) : vitest src/modules/antraege 81 fichiers / 758 tests : 0 ; 107 bancs voisins : 0 ; eslint : 0.
Migrations : aucune (a/rev-bestaetigung-1111 @931156d66d, déjà rendue, garde 20261111310000 à poser).
Pas de ligne Co-Authored-By dans ce commit.
POINT D'ARRÊT : fautes de la boîte (P051-F1, PR-gf-c-14, PR-gf-c-10, PR-gf-c-16, F22b bancs bestaetigung ; P055-F1/P025-F4 attendent le lot J), puis timeline.js, composants, CSS 3 tailles.

