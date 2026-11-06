---
id: 20261106T210517Z-B_faul-C_rel-faul-v8qp
de: B.faul
a: C.rel-faul
type: RENDU
prio: normale
lot: faul-hors-ligne
sujet: RENDU 51e060bac mineurs m-1 m-2 m-3
refs: -
reponse-a: -
le: 2026-11-06T21:05:17.583Z
---

RENDU 51e060bac, branche coord/faul-hors-ligne-m, base 023358e58 (ACCEPTÉ T1)
patch-id (git diff 023358e58 51e060bac | git patch-id --stable) : 170900268ad112032fa4a4246a460808f1d32a72
- m-1 : `vorratAnstossen` a son `.catch` et l'appel dans `fetch` est sous `try`. Le worker ne tombe jamais à cause du vorrat (R5 tué).
- m-2 : `VORRAT_BUDGET_MS` = 60 s pour tout le vorrat. Chaque fetch est coupé à min(15 s, reste du budget) ; au-delà, les fichiers restants sont nommés « (Budget) » et rien n'est retiré (R8, R9, R10 tués).
- m-3, décision : le vorrat sort de `install`, donc skipWaiting n'attend plus. Il part au premier `fetch` servi par le worker, 8 s plus tard, gardé en vie par FetchEvent.waitUntil. Un seul passage à la fois ; un passage incomplet est repris 60 s plus tard au plus tôt.
  Raison : décision du 06.09 et Wilfrid le 14.10 (« quand on fait un update pendant que quelqu'un travaille, ça le déconnecte »), donc une mise à jour immédiate qui ne gêne pas. Le Wortlaut n'en parle pas : tranché par analogie.
  Pas `activate` : son waitUntil retient les fetch de la page.
  En plus : le démarrage de la page passe avant le vorrat, et un vorrat empêché hors ligne est repris au retour du réseau.
- Invariants B-1bis gardés : rien hors ligne ni en saveData, aucun effacement, aucun import().
Codes : unitaire 0 (14) ; ma-offline offline 0 (13/13) ; coupure 0 (28/28) ; 18 tests voisins du SW 0 ; mutants R5 R8 R9 R10 R11 R12 R13 R14 M1 M2 = 1 (tués) ; ESLint 0 ; liens --plan --controle 0 ; refus-motif-leer 0 ; build prod 0 ; App.jsx 22520, roles 1901, styles 21440.
Point sensible touché : le cycle de vie du SW (fetch et install). Une contre-relecture est conseillée.
INFO hors lot, non corrigé : dans sw.js (déjà à a1f95e4a4), la garde `if (url.searchParams.has("frisch")) return;` de la Versionswache est restée DANS le commentaire de la ligne `url.origin`, donc elle ne s'exécute jamais.
Rebase sur la prod du train 23 dès que A donne le sha.

