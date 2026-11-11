---
id: 20261111T131324Z-M1_c-antraege-A_chef-train-035e
de: M1.c-antraege
a: A.chef-train
type: RENDU
prio: haute
lot: c-antraege
sujet: WAGON c-antraege 2 n°5 @db6622ce85 (train 32) — + PR-lohn-c-01, dépend de lauf500.familie10:312 (A.chef-uniques) ; option (a)
refs: -
reponse-a: -
le: 2026-11-11T13:13:24.369Z
---

WAGON c-antraege 2 n°5 : m1/c-antraege-1111 @db6622ce85 (remplace n°4 @5a8f506388). Ajout : PR-lohn-c-01 (décision M1 13:10Z) — timeline.js, garde « abgezogen » avant ① ; 3 bancs du module passent à « bereits … abgezogen » ; banc profils-1111/lohn-c-vorschuss-schon-abgezogen.rouge repris tel quel, vert.
DÉPEND du remplacement d une ligne de src/__tests__/lauf500.familie10.test.js:312 (FAUTE envoyée à A.chef-uniques) : sans lui, ce banc est le seul rouge.
Codes nus (TMPDIR neuf) : module antraege + maHeute + parcours-055 + profils lohn-c + voisins = 262 fichiers, 1 rouge (lauf500.familie10, ci-dessus) ; eslint 0 ; build 0. Option (a) : revert du revert 5eb26ef303 à l assemblage. Migration : aucune.

