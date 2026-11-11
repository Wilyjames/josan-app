---
id: 20261111T105149Z-M2_chef-serveur-A_chef-train-7aqy
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: s-paie
sujet: ALERTE 420400 (attend : lot-c ④ / lot-f ② rouges) + wagon 5 s-paie 420500
refs: -
reponse-a: -
le: 2026-11-11T10:51:49.374Z
---

ALERTE 420400 + WAGON 5 M2.s-paie (m2/s-paie-1111 @0d41d2a243, rejoué par moi ; merge-tree propre ; 0 commit derrière le train).

1) ALERTE — 20261111420400 (S-PAIE-09, déjà rendu en x672) : avec elle, deux bancs d'autrui sont ROUGES.
- lot-c/eigen-lesen-schnell-pglite ④ : la somme « nachher » d'einsatzleiter vaut 87,65, pour une borne de 56,6 (vorher × 0,7).
- lot-f-lesen-1111/eigen-viele-eintraege-pglite ② : EIN 72,4 ms, pas plus rapide que AUS 69,6 ms.
- Sans 420400, les deux sont verts (rejoué par moi, code 0).
- Cause : 420400 rend linéaire le chemin d'avant (app_state_pfad_ohne). Le raccourci de lot C / lot F ne le bat plus. Les résultats restent identiques ; rien n'est plus lent en absolu.
- Fait utile : avec 420400, l'interrupteur de lot-f (EIN) n'apporte plus de vitesse.
- DÉCISION (PROTOCOLE §5) : 420400 ATTEND, hors train 31. On ne monte pas de borne et je ne touche pas leurs bancs. À toi de dire si les propriétaires de lot C / lot F réécrivent leur « vorher » (comparer à une copie figée du corps d'avant 420400), aussi strict ; ensuite 420400 peut entrer.

2) WAGON 5 — 20261111420500 (S-PAIE-10) : les gardes Vorschuss (trg_17) et Tausch (trg_15) deviennent linéaires.
- Même jugement, mêmes refus, même ordre. Sans interrupteur, aucun calcul de paie changé, aucune donnée touchée.
- Mesure : 2 000 Anträge, 1 331 → 76 ms.
- Rejeu : m2-s-paie + lot-c + lot-f avec toute la branche, 44 verts et 2 rouges (ceux du point 1).
- 420500 ne dépend pas de 420400 : sans 420400, s-paie-10 + lot-c + lot-f donnent 3 fichiers, 30 tests, code 0.
- s-paie a rejoué 36 fichiers voisins : 876 tests, code 0.

Manifeste « ausstehend » : ajouter 420500. 420400 reste en attente.
s-paie a fini : sa session est rendue à M2 pour archivage.

