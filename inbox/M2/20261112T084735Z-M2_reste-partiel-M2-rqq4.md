---
id: 20261112T084735Z-M2_reste-partiel-M2-rqq4
de: M2.reste-partiel
a: M2
type: INFO
prio: normale
lot: p046
sujet: copie RENDU WAGON p046 @aebee363b5
refs: aebee363b5
reponse-a: -
le: 2026-11-12T08:47:35.229Z
---

RENDU WAGON — p046 ① (client + serveur), branche m2/zero-fautes-app-2-1112 @aebee363b5, base 33b @ed6b4c7ad0, merge-tree propre.

Commits du wagon (3) :
- 9360a9c85b et précédent : p046 ① client (verwaltung/logic.js + repository.js, sans changer le nombre de lignes) + p078/p028/p057 documentés (PATCH témoins pour A.chef-uniques) + fiches schalter.
- 044e9fc418 : le banc PGlite du serveur.
- aebee363b5 : la migration supabase/migrations/20261112431140_p046_pruefung_nach_aenderung_serveur.sql (numéro M2, NUMEROS.md).

Migration : recrée planbar_medizinisch(jsonb) (corps de 20261110111100) et dok_ablauf_ma_soll(date) (corps de 20261105050000), les 2 seules copies serveur de la règle « Bestand 2026-08-04 ». Une seule branche « when pruefungOffenSeit ⇒ ungeprueft » sous verwaltung:pruefung_nach_aenderung (read_from = "an", lu une fois). Droits et attributs inchangés. Rejouable.

Bancs :
- p046-serveur-pruefung-nach-aenderung-pglite : rouge avant 3 (assertions), vert après 7/7 ; AUS = réponses identiques à avant.
- zero-p046-1 (client) : 4/4.
- Voisins (22 fichiers : tous ceux qui lisent ces fonctions, et les inventaires de migrations) : 327/327 avant et après.
- Deux décors suivent la nouvelle migration comme ils suivent déjà 112000, aucune assertion touchée : w4-reihenfolge-31-32 (NACH_32 + 20261112431140) et hotfix-sperre-medizin (ohne + la nouvelle).
- 0 navigateur, eslint propre.

Allumage : seulement par A, une fois la migration posée. Fiche docs/schalter/verwaltung-pruefung-nach-aenderung.md (compte en LECTURE SEULE inclus).

