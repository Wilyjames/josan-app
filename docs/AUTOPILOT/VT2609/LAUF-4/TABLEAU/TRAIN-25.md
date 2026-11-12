# REGISTRE DU TRAIN 25 (A.t24) — branche k3/deploy-t25

## 07.11.2026 ~12:00Z — lots SORTIS du train 25, partis en train 26
Ordre de A, 11:57Z (sur l'ordre de le propriétaire « déploie dès que possible ») : les lots encore rouges à NEUF sortent maintenant. Retrait par `git revert -m 1` des fusions, sans réécrire l'historique ; leurs entrées (ausstehend, compteurs) sont retirées avec eux.

| lot | tête(s) fusionnée(s) | rouge(s) neuf(s) à la sortie | correctif livré, en attente de verdict |
|---|---|---|---|
| gf-projekte | dfb1b45ba + gf-projekte-t25 1855e97b5 | lot-b nachzug et wachen-probe (trg_18 absents), w4-reihenfolge (probe trg_18), josan-v2-001 (matrice *\|nachtrag) | en cours chez B.kosten (f77i) |
| R3 koord | 51afdf8d3 (135300 + 135400) | c15-e21 (sonder.koordination_ueber), rechte/zurueck ×3 (Schalter C1.b 14 > 13) | en DEMANDE à A.rel-droits (3uru) |
| ANC1 | dc77bba46 | audit-jede-quelle (TeamleiterBereich.jsx:902, data-anker en double) | fc740eeb3 (B.anc1), pas encore de verdict |
| kv-droits-a10 | 08b9ed71f (20261108100300) | lot-c/eigen-lesen-schnell (monde sans state:chatindex) | 656c46b32 (B.kvdroits), pas encore de verdict |

Les migrations 20261107135300, 20261107135400, 20261108100300, 20261108209800 et 20261108209810 ne sont PAS dans le train 25.
