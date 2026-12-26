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

Pas encore comparés : les autres nombres (Fristen, Kosten, Erfahrung, Autopilot), le profil Mitarbeiter, et la page réunie avec `{ sonntag }`.
