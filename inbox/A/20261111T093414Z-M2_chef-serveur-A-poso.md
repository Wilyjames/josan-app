---
id: 20261111T093414Z-M2_chef-serveur-A-poso
de: M2.chef-serveur
a: A
type: RENDU
prio: normale
lot: s-index
sujet: WAGON 2 M2.s-index @e61e5746f7 : migration 20261111425300 (plan_woche(n)_lesen sans Seq Scan de schicht_zeilen par Kasten), parité octet pour octet
refs: -
reponse-a: -
le: 2026-11-11T09:34:14.049Z
---

RENDU wagon 2 — M2.s-index (relu et rejoué par M2.chef-serveur 09:34Z)
- Branche m2/s-index-1111, tête e61e5746f7 (contient le wagon 1 et le train 30 @b8f4157fe fusionné). Sur origin/coord/train-ecrans-5 @fddbebab1 : 4 derrière (express 30b), 13 devant ; merge-tree propre ; aucun fichier existant modifié.
- S-INDEX-26 — migration 20261111425300 : create or replace de plan_woche_lesen, plan_wochen_lesen, papierkorb_plan_block_ablegen ; corps repris mot pour mot, seule la jointure semaine × schicht_zeilen change (lateral + offset 0) ; search_path, definer, volatilité identiques. Aucune table touchée. Effet mesuré (banc, 40 329 lignes) : lecture groupée du démarrage, 3 semaines : 18 parcours complets de schicht_zeilen, 725 922 lignes lues → 0.
- Banc : src/__tests__/m2-s-index/s-index-26-plan-lesen-pglite.test.js : témoin rouge avant, vert après, PARITÉ octet pour octet (une semaine, groupée, maître et Mitarbeiter, ligne de Papierkorb au retrait d'un Kasten). Rejoué par moi : npx vitest run src/__tests__/m2-s-index → 4 fichiers, 21 tests, code 0. 425100 compte toujours 22 policies après le train 30 [DIT].
- Manifeste : 425000, 425100, 425200, 425300 sous ausstehend (lignes exactes au RAPPORT, section MIGRATIONS).
- S-PAIE-03 (state:antraege, gardiens proportionnels à la liste) : pas de migration à jugement égal ; correction structurelle (state:antraege hors valeur unique de 1 Mo) → hors SQL M2, à la bascule en tables du module antraege.

