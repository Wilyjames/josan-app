# Audit du Chef « Revue 05 » : point, état, preuve

Tenu par C2-REGISTRE. État du 23.12.2026, 13:40. Production = h96g @ 309f79cdf0e, page `direkt-dc3a1785.js`.
« Page réunie » = les sources `seite/` du bus (133ccfa2fe6).

**En bref** : 17 points. **1 est en production, 15 sont prêts dans la page réunie, 1 est à faire.**
**La page réunie n'est ni dans h96i (7bed6130f5b), ni dans h97 (d05236424fb)** : les deux portent encore `direkt-dc3a1785.js`. Tant qu'elle n'est pas posée, le Chef voit les anciens défauts.

Comment j'ai vérifié : j'ai cherché dans les deux pages les phrases exactes que chaque correction affiche, et j'ai lu les épreuves (`seite/abnahme/`). **Je n'ai trouvé sur le bus aucun résultat écrit de ces épreuves, et je ne les ai pas jouées.** C2-PLAN-ABNAHME les joue à l'écran : « prêt » veut dire « écrit », pas « vu ».

| N° | Page | Ce que le Chef demande | État | Preuve | Reste |
|---|---|---|---|---|---|
| 1 | 1, 2, 11 | « Budget respecté » seulement quand tous les prix sont connus ; sinon « à confirmer » ou « dépassé » | PRÊT, pas posé | « Die Grenze hält » : encore en production, disparu de la page réunie. Règle unique dans `kosten.js`. Épreuve test-20, K1 à K14 (0, 19, 20, 21 €) | poser |
| 2 | 2 | Classer à part les solutions au prix incomplet | PRÊT, pas posé | « Noch nicht vollständig berechnet » : absent en production, présent dans la page réunie. test-20, K8 et K9 | poser |
| 3 | 3 | Temps disponible, heure d'arrivée et temps réalisable côte à côte ; trajet inconnu = réalisable en attente | PRÊT, pas posé | « Zeit bis Schichtende », « wartet auf die Fahrzeit » : seulement dans la page réunie. test-20, Z1 à Z12 (30 et 90 minutes) | poser |
| 4 | 4 | Expliquer les 2,8 h qui manquent, Schicht par Schicht | PRÊT, pas posé | test-20, W2 à W5 : ouvert = possible + reste, à la minute, avec la raison | poser |
| 5 | 4 | Ne pas présenter la recette comme une marge ou une facture | PRÊT, pas posé | « weder Gewinn noch » : seulement dans la page réunie. test-20, W8 | poser |
| 6 | 4 | Nouvelles données pendant un essai : montrer ce qui change avant de remplacer | PRÊT, pas posé | « Was ist neu seit », « nicht mehr frei » : seulement dans la page réunie. test-22b, N1 à N14 | poser |
| 7 | 5 | « Lecture partielle » au même niveau que « Direkt », avec le détail par source | PRÊT, pas posé | « teilweise gelesen » : seulement dans la page réunie. test-23, B1 à B6 | poser |
| 8 | 5 | « Träger ohne Recht » ouvre exactement les cas annoncés, puis « Voir tout » | PRÊT, pas posé | « Alle zeigen » : seulement dans la page réunie. test-23, A1 à A8 | poser |
| 9 | 5 | Trajet bien visible, étape actuelle distincte de la suite, aussi en pause | PRÊT, pas posé | test-23, C1 à C4 (contraste au moins 7 pour 1) | poser ; à regarder à l'écran |
| 10 | 5 | Une mise à jour automatique ne doit plus renvoyer au tableau de bord | PRÊT, pas posé | App : `c2/nach-update-planspiel-1223` @ 13227919b58, dans h97, pas dans h96i. Page : test-23, E1 à E3 | poser les deux ensemble |
| 11 | 6 | Un seul tableau : conflit de départ, nouvelle répartition, gain confirmé | PRÊT, pas posé | « Im Konflikt », « Neu verteilt » : seulement dans la page réunie. test-20, G1 à G3 | poser |
| 12 | 7 | En crise, montrer d'abord les heures exposées sans intervention | PRÊT, pas posé | « Ohne Eingreifen offen » : seulement dans la page réunie. test-19, parties C et E | poser |
| 13 | 8, 11 | Rouge si une condition est impossible, jaune si à confirmer, vert si tout est rempli ; première cause et qui la lève | PRÊT, pas posé | « Zuerst zu klären » : seulement dans la page réunie. test-19, partie A | poser |
| 14 | 8 | « Aucune solution en trois essais » au lieu d'« impossible » | PRÊT, pas posé | « In drei Versuchen keine Lösung gefunden » : seulement dans la page réunie. test-19, partie B | poser |
| 15 | 9, 11 | Prévisions en semaines entières avec leurs dates ; « précision non mesurée » tant qu'il n'y a pas de comparaison | EN PROD | « 1, 4 und 13 », « Es zählt nur, was die App vorher », « nicht gemessen », « fällig am » : dans la page en production. test-21, A1 à A9 | vérifier à l'écran qu'aucun « 30 Tage » ne reste dans ce tableau |
| 16 | 10, 11 | L'autopilote garde son motif d'arrêt tant que la source n'est pas prouvée revenue ; journal avec motif et preuve | PRÊT, pas posé | « Warum er stand », « Zählt erst, wenn die App » : seulement dans la page réunie. test-22, W0 à W20 (réponse vide, partielle, complète) | poser |
| 17 | 11 | Rejouer coupure, réponses incomplètes et reprise avec le vrai serveur de test | À FAIRE | COORD2 écrit que A5-AUTO a fini l'autopilote et a vu la ville disparaître plus de 100 s après une coupure en staging. Aucun compte rendu de l'essai complet sur le bus | C2-PLAN-ABNAHME ; le défaut des 100 s : K7 ou K11 |

Les trois autres contrôles de la page 11 sont dans les points 1, 4 et 13. La crise complète (absence, panne, lit, premier remplaçant retiré, retour aux mêmes totaux) est écrite dans test-19, partie D.
