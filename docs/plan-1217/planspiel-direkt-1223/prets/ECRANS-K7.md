# Écrans qu'une clé fait disparaître (K7, 24.12., commencé à 07:25)

Version en production e693a0bb127, app montée, données inventées. Clés d'aujourd'hui, contre les mêmes sans les 452 clés datées du 20 au 24.12. « Clé seule » = j'ai cherché par moitiés, puis éteint cette clé seule : l'élément revient.

Limites : le nom de la clé donne sa date, pas l'heure où COORD2 l'a allumée. Une clé du 18 ou du 19 allumée après le 20 n'est pas encore regardée.

## À remettre : parti de la vue ou derrière un clic
| Écran | Avant | Aujourd'hui | Clé seule | Module |
|---|---|---|---|---|
| Entscheidungen, 1440, Geschäftsführung | champ « Fakt, Baustelle, Name oder Abteilung suchen » ; filtres Alle, Kritisch, Meine, Qualität, nicht gemessen ; sur chaque carte Öffnen, Übernehmen, Delegieren, Schließen, Dossier öffnen | une autre liste ; l'ancienne est derrière « Bisherige Ansicht », un clic de plus | `zwilling:nach_planspiel_1223` | Lage, cockpits (S5) |
| Lage, 1440, Geschäftsführung | Festgestellt / Prognose, Umfang, Offene Schichten, Überfällige, Stornos, Ursache prüfen, Optionen vergleichen, les Einsätze en liste et en carte | plus visibles ; à leur place la chaîne des heures et quatre cases. Deux lignes fermées : « Bei dir », « Mehr zur Lage » | `josan:zwilling_eins_1223` | Lage (S5) |
| Wochenplan, 1440 | dans l'assistant de planification : « In einem Satz planen » et ses boutons, ouverts | fermés, un clic de plus | `css:info_unten_1223` (pour le champ) | Wochenplan (A1) |
| Postfach, 1440 | titre « … erwartete LN sind überfällig, jetzt nachfassen » et sa liste | plus sur la page | `ln:postfach_je_baustelle_1223` | Leistungsnachweise (LOTS-RESTES) |

## Descendu : toujours là, plus bas
| Écran | Élément | Hauteur avant → aujourd'hui | Clé seule | Module |
|---|---|---|---|---|
| Lohn-Monat, 1440 | « Aggregat ablegen » et Tag, Woche, Monat, Quartal, Jahr | 295 → 1993 | `css:info_unten_1223` | Lohn (A5) |
| Fuhrpark, 1440 | « Vorschlag übernehmen » et le titre des Fahrer à décider | 463 → 1589 | en recherche | Fuhrpark (Z3) |
| Durchführung, 1440 | « … übereinstimmende gesammelt feststellen » | 1525 → 2842 | en recherche | Durchführung (A6) |
| Rentabilität, 1440 | « Wirtschafts-Alarme » et leur liste | 953 → 2099 | en recherche | Rentabilität (Z2) |
| Unterkunft, Fahrgemeinschaft, Material, Dokumente, Defizit, Statistik, Quartal, Monat, Kosten, Finanzen, Bestätigungen | la carte du Zwilling, avec ses boutons | du haut vers le bas de la page | en recherche | leurs modules |

Le Chef a demandé les informations en bas. À décider par COORD4 : les cartes d'information restent en bas ; les boutons de travail remontent-ils ?

## Vérifié : rien n'est perdu
- Lohn, « Mitarbeiter suchen » : toujours là, seule l'étiquette a changé (`ui:tastatur_1223`).
- « Führerschein-Datenbank » et « App-Cache leeren » : seuls les mots ont changé (`fix:klartext_1223`).
- Le bloc « Steuerung » (Aufgaben, Ziele, Berichte, Entscheidungen) : il se dessine quand on arrive en bas de la page (`perf:nav_sofort_1223`). Je le regarde encore sur Todos et Fuhrpark.

## Pas encore regardé
Le téléphone (en cours), les autres profils que la Geschäftsführung, la ville.
