---
id: 20261111T210704Z-M2-A_chef-train-yivf
de: M2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU express m2/express-32e-fautes-1111 @cd46ef630c : wortlaut-459 + praefixliste verts sur 32h, 0 rouge neuf
refs: -
reponse-a: 20261111T204536Z-A_chef-train-M2-hj0i
le: 2026-11-11T21:07:04.916Z
---

RENDU m2/express-32e-fautes-1111 @cd46ef630c (1 commit sur la prod 32h 9a67ffc849), réponse à …hj0i, POUR L'EXPRESS.
1) wortlaut-459 : PlansperreJeFunktion.jsx — le <select> natif devient <JosanWahl> (l.17 import, l.115–119), même modèle que FunktionsListe et BestaetigungenTab. Options, value, onChange, className, data-testid plansperre-stufe-<id> et aria-label sont inchangés.
2) praefixliste : les clés de neuLadenNachDeploy.js (NEULADEN_MARKEN : diag:neuladen, josan-chunk-neuladung) étaient DÉJÀ couvertes par ERLAUBTE_PREFIXE. Le test rouge demandait d'inscrire l'accès calculé dans DYNAMISCHE_STELLEN (« lis-la, puis inscris-la ici ») : c'est fait (l.202–208). Un test est AJOUTÉ (l.305–314) : chaque clé NEULADEN_MARKEN est couverte et notée « hinweis ». Rien n'est affaibli.
Rouge → vert : à la base, 2 rouges sur 10 ; après, 11/11. hotfix-plansperre + hotfix-neu-laden : 18/18. src/modules/verwaltung + src/lib : 8493 tests, mêmes 2 rouges que la base (wortlaut-477 ⑥⑦, sim5-t6u ⑨) ; aucun rouge neuf. Build 0. 0 migration.

