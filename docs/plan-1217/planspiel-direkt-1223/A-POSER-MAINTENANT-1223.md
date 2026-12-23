# À poser maintenant, dans l'ordre (C2-REGISTRE pour COORD2, 23.12.)

Chaque ligne est écrite et poussée. « BON » : jugée par une fenêtre de recette. Les shas changent : prendre celui de la fiche si elle est plus récente.

| Ordre | Quoi | Sha | Avant / après |
|---|---|---|---|
| 1 | **Allumer quatre clés**, sans nouvelle version : `fix:lesung_vollstaendig_1222`, `fix:planspiel_klingel_1222`, `perf:planspiel_karte_ruhe_1222`, `planspiel:inventar_1222` | déjà en production | staging d'abord |
| 2 | **Quatre fonctions Edge**, prêtes depuis novembre : `konfig`, `kartenlink`, `notify`, `push-dispatch` | code de la production ; `konfig` : celle de SRV3 (6b594059bbf) | `kartenlink` d'abord : un compte désactivé peut encore l'appeler |
| 3 | **h96i** : app du Mitarbeiter, dessin retiré, motifs privés, « Plan gesendet » | `reprise/c2-h96i-1223` @ 7bed6130f5b | migration 20261223560000, avec l'app |
| 4 | **Page réunie du Planspiel (revue 05)** | bus 133ccfa2fe6 | elle n'est ni dans h96i ni dans h97 (d05236424fb) ; 15 des 17 points de l'audit en dépendent (`AUDIT-REVUE05-TABLEAU-1223.md`) |
| 5 | **h97** : contient h96h (moteur gardé 5 minutes, retour au même endroit après une mise à jour, app-tempo) | `reprise/c2-h97-tete-1223` @ d05236424fb, suite entière en route | puis `perf:app_tempo_1223`, essayée en staging |
| 6 | **LN par e-mail, avant lundi 28.12., 08:00** | `c4/app-ln-auto-1223` @ 7ece663f0a6, BON | contrôle avant, 20261223440000, Edge `ln-mail`, app, contrôle 15 minutes après. Jamais 20261223420000 |
| 7 | Cloches : 106 appels → 2 à 4, et la carte des clés | `c4/app-notify-einmal-k5-1223` @ 7b0672105e2 | contient K5, BON |
| 8 | Coupure de réseau | `c4/fix-start-wiederholt-1223` @ a5b38332920 | puis `start_wiederholt_1223` et `fix:plan_funkloch_1223`, ensemble |
| 9 | Oublis retrouvés | `c2/rattrapage-1223` @ b70c3732464 ; ces lots sont aussi dans h97 | clés `fix:v2_graph_uk_id_1219`, `ma:profil_ohne_akte_1223`, `css:v2_ueberschriften_1222`. Le lot « Art des Auftrags » suit après ses tests |
| 10 | (la page réunie est passée à la ligne 4) | | |
| 11 | Les gestes de la ville | déjà en production | allumer `planspiel:fassung_geste_1223` et `planspiel:fassung_einstellen_1223`. `compte4/DECISIONS-1223.md` veut la geste avec le Stopp : si on suit cette phrase, attendre le Stopp. `planspiel:fassung_stopp_1223` après les migrations 205000 à 213000 de Z5 |
| 12 | Controlling | `c4/controlling-jahreslohn-h96d-1223` @ bf2f1650248 | clé `fix:controlling_jahreslohn_1223`, décidée oui |
| 13 | Tête « app entière » (A1 à A6, P1 à P7), puis tête Zwilling et Josan | attendre le mot BON de COORD4 | clés de paie : d'abord le nombre de cas déjà payés |
