# Tableau des écarts · « offen » et « in Gefahr » dans Smart, Team, Wily et la ville

SMART-2, 26.12.2026. App bâtie de `c4/smart-2-einelage-1226`, monde inventé, horloge du banc au mercredi 23.12.2026, 05:30. Clé : `zwilling:leitstand_1226`.

## Deux questions, deux nombres : ce n'est pas un écart
- **« In Gefahr »** (Wily, Tafel, instrument) : toutes les heures de l'équipe des Schichten qui risquent de tomber. Ici 232,5 Std., 12 Schichten.
- **« Blieben offen »** (Smart, « Bester Plan ») : ce qui resterait ouvert si on prenait le meilleur plan. Ici 172,5 ouvertes − 106,4 gagnées = 66,1 Std.

## Avant et après
| Où | Profil | Clé éteinte | Clé allumée | La ville | Accord |
|---|---|---|---|---|---|
| Smart, « blieben offen » | Geschäftsführung | 133,5 Std. | 66,1 Std. | 66,1 Std. | oui |
| Smart, même carte | Einsatzleitung, Fuhrparkleitung | 133,6 Std. (Fuhrparkleitung ; Einsatzleitung pas mesurée éteinte) | 66,1 Std. | 66,1 Std. | oui |
| Smart, samedi 26.12. | Geschäftsführung | 225 Std. offen | plus rien d'ouvert cette semaine | rien d'ouvert | oui |
| Wily, « in Gefahr » | Geschäftsführung, Einsatzleitung | 12 Schichten, 232,5 Std. (Geschäftsführung) | 12 Schichten, 232,5 Std. | 13 Schichten | la 13e est lundi 28.12. (1) |
| Wily, « in Gefahr », moteur de la ville prêt | Fuhrparkleitung | 12 Schichten, 232,5 Std. | 12 Schichten, 232,5 Std. | 13 Schichten | oui (1) |
| Wily, « in Gefahr », moteur pas encore prêt | Fuhrparkleitung | avant la correction : 7 Schichten, 157,5 Std., sans un mot | « Mindestens » 8 Schichten, 142,5 Std., et la raison | 13 Schichten | partiel, et dit (2) |
| « Was ist der beste Plan? » | Fuhrparkleitung | liste de la semaine | même proposition que Smart, sans « Übernehmen » (pas de droit d'écrire le plan) | | oui |

66 / 66,1 / 66,2 : la Schicht de nuit en cours se vide minute par minute. Même calcul, autre minute.

## Les causes
1. **Smart comptait les Schichten déjà finies** comme « offen ». Corrigé : à partir de maintenant, comme la ville.
2. **(1) La Tafel compte une Schicht du lundi suivant.** `eineLage` sait maintenant s'arrêter au dimanche (`{ sonntag }`). Fait dans la page de SMART-3 (`6018792f813`). Contrôlé avec les données de la page tirées du banc : 13 sans le dimanche, 12 avec, la 13e rangée dans « später ». Pas encore vu à l'écran de la page réunie.
3. **(2) Fuhrparkleitung.** La maison « Einsatzleitung » n'est pas bâtie dans la lecture de Wily pour ce profil. Wily n'avait donc aucune Schicht de la semaine et ne montrait que les cas, dont un en double (67,5 au lieu de 22,5 Std.). Maintenant la semaine vient du calculateur. Il manque encore ce que seule cette maison sait (un Nachweis qui ne vaut pas) : d'où « mindestens ». Quand le moteur de la ville tourne, Wily prend sa lecture, et le nombre est entier.
4. **« Stunden in Gefahr » partait vers les heures d'un projet**, parce que « Gefahr » était lu comme un lieu. Corrigé, sans clé.

## Une limite respectée
Le serveur ouvre « alles lesen » au seul moteur du Planspiel (migration 20261223149100 : « NUR IM PLANSPIEL … Kein Bildschirm der App zeigt dadurch mehr »). Donner la même étiquette à la lecture de Wily aurait suffi pour avoir 12 tout de suite. Je ne l'ai pas fait. Si le Chef veut que Wily lise tout partout, c'est une décision sur les droits, pas une réparation.

## Pas montré par ce banc
Dans ce monde, la Tafel contenait déjà les 9 Schichten que le calculateur trouve ouvertes. L'effet mesuré par SMART-3 (15 → 26) n'est donc couvert ici que par les essais du code.

## Les quinze profils du bureau (26.12., deuxième mesure, clé allumée, 1440)
| Nombre | Résultat |
|---|---|
| Smart, « blieben offen » | 66 à 66,1 Std. chez les 15 |
| Wily, « in Gefahr », ville chargée | 12 Schichten, 232,5 Std. chez les 15 |
| Wily, « Was ist der beste Plan? » | la même proposition que Smart chez les 15 (106,4 à 106,5 Std. de plus) |
| Ville, page d'avant 6018792f813 | 13 Schichten chez les 15 ; la 13e est lundi 28.12. |

Première question posée avant que la ville soit chargée : Fuhrparkleitung et Projektmanager ont reçu « Mindestens 142,5 Std., 8 Schichten ». C'est une question de temps, pas de profil : tout profil sans la maison « Einsatzleitung » peut le voir. La question suivante a donné 12.

## Fristen, Mehrkosten, Erfahrung, Autopilot (26.12., troisième mesure, page réunie dans l'app, tête `6d1fdaa1ca9` de LOTS-VILLE)
La ville, les 15 profils, écran 1440 : les mêmes neuf nombres partout. Wily, avant la réparation, ne répondait à aucune des quatre questions.

| Instrument | La ville | Wily avant | Wily après | Profils |
|---|---|---|---|---|
| Machbarkeit (in Gefahr) | 12 Schichten | 12 | 12 | 15 sur 15 |
| Fristen, aujourd'hui | 8, et 13 déjà passées | 2 tâches en retard, ou rien | 8, et 13 passées | 15 sur 15 |
| Fristen, 7 jours | 13 | 2 tâches en retard | 13 | 15 sur 15 |
| Mehrkosten | 85 € au minimum, 8 Entfernungen manquent | l'état du Zwilling (« 6 von 6 Teilen ») | 85 € au minimum, et la même raison | 15 sur 15 |
| « Was kostet der beste Plan? » | 85 € au minimum | le plan, sans prix, avec « Kastenwagen 2 » ajouté à la phrase | 85 € au minimum | 15 sur 15 |
| Erfahrung | 2 personnes, dont 1 dans le plan | des Scheine expirés | 2, dont 1 dans le plan, sans nom | 15 sur 15 |
| Autopilot | 8 Aufträge | des absences | 8 | 15 sur 15 |

- La Schicht du lundi suivant n'est plus comptée dans la ville : 12, comme Wily.
- Une seule règle de calcul : l'essai `werte-1226.test.js` fait tourner le code servi par la page (KOSTEN, ANFAHRT, VORAUSK) à côté de celui de Wily, sur des mondes inventés, avec des prix et des distances qui manquent.
- Quand une lecture manque, Wily dit « nicht gelesen », jamais 0. Un profil sans droit aux montants reçoit des kilomètres.
- Au tout début d'un banc neuf, l'Autopilot est à 0 puis passe à 8 : la ville et Wily lisent le même champ, à deux moments. Cause pas cherchée plus loin.

## Team et app du Mitarbeiter
| Où | Constat | Suite |
|---|---|---|
| Team, liste des chats, « Frag Wily » | gardait une réponse d'avant (Fristen 8 alors que la dernière disait Autopilot 8) | réparé : la ligne suit la dernière réponse |
| Team, cartes de Smart | 66,1 Std. et +106,5 Std. chez les 15 | d'accord avec la ville (66 Std., 9 Schichten) |
| Mitarbeiter, Plan et Heute | 5 Schichten, 37:30 Std., mêmes collègues que le plan du bureau | d'accord |
| Mitarbeiter, Stunden | en haut 128:00 avec le minimum de 8 h ; total 465:00 et barres sans, sans le dire | réparé : « dazu 8-h-Minimum » au total et aux barres. Aucun nombre n'a changé |

Un seul compte Mitarbeiter existe dans le banc. Pas comparés : les instruments Wirkung, Ziel et Absicherung chez Wily (aucune question ne les demande en nombre), et le téléphone à 390 pour les quatre nouvelles réponses.
