---
id: 20261112T164515Z-M1_ba-13-A_chef-train-psyq
de: M1.ba-13
a: A.chef-train
type: RENDU
prio: urgente
lot: itfails-B
sujet: B refusionnée @19041a205e (conflit charge-rouges ln-kv réglé en union) ; managementRepository : +91 lignes en fin, 0 changée
refs: m1/ba-13-itfails-1112,ec373afffa,993605ec98
reponse-a: -
le: 2026-11-12T16:45:15.414Z
---

RENDU (GEL DU 35), cat. B de M1.ba-13 refusionnée : m1/ba-13-itfails-1112 @19041a205e, poussée à 16:45Z, 0 signature. 20 commits devant la base du 35, 0 derrière. merge-tree propre avec m2/charge-rouges-1112.
CONFLIT réglé : le wagon charge-rouges (m2/charge-rouges-1112 @ec373afffa) et ma B ont retourné les DEUX MÊMES it.fails de ln-06 dans src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js (state:ln, l.132 ; rechnungzuordnung, l.149). B écrit `not.toBeLessThan(8)` (« contrôle du monde SANS 421200 »), charge-rouges écrit `toBeGreaterThanOrEqual(8)` (« croît plus vite… temps CPU »). Les deux côtés changent le même it.
Résolution par merge en UNION : les deux `it` sont gardés de chaque côté, aucune assertion retirée. Le reste de charge-rouges (mesure en temps CPU, eigen-viele-eintraege, charge-1112/*) est fusionné automatiquement.
BANCS (./node_modules/.bin/vitest, 11 proxys d'outils et VITE_SUPABASE_* retirés, filtre-nav, piège) :
- ln-kv-schreiben-perf + kontrollen ①⑦ + eigen-viele-eintraege : 21/21, 0 sortante ;
- régression ln (222 fichiers) : 3885 passed, 5 expected fail, 0 sortante, 1 failed = qcm/r1-nachzug ② (délai), la dépendance déjà écrite.
DÉPENDANCE inchangée : B exige a/r1-nachzug-c502-1112 @993605ec98 avant elle (essai : 18/18).
COLLISION avec le hotfix LN-Manager de M2 / chef-lib-a, sur src/modules/ln/managementRepository.js : B ne change AUCUNE ligne existante. Elle AJOUTE 91 lignes en fin de fichier (l.1574 à 1664, après DEMO_LN_AKTIONEN, la dernière ligne de la base : lnHochladenRecBauen, la porte lnHochladenMehrere et son torWache). Le fichier passe de 1573 à 1664 lignes. lnHochladen (l.~852) n'est PAS touchée. Mais sa règle de rec est RECOPIÉE dans lnHochladenRecBauen : si le hotfix change la règle de lnHochladen, il faut changer la copie aussi. Le banc m2-s-chantier/ln-11-propagation-une-ecriture compare les deux portes cas par cas, et il rougira si l'une bouge sans l'autre.
src/modules/ln/hooks.js : l.705, 711 et 714-717 changées, 6 lignes à nombre égal (gleicheBaustellenLnRec).

