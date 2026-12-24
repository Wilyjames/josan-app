# Écrans du Sakra et du Teamleiter : ce qui avait disparu (MA-RECETTE, 24.12.)

AVANT : a638160e5ba, clés CLES-PROD-1222-0816. AUJOURD'HUI : e693a0bb127, clés CLES-PROD-1223-H96 plus les clés allumées de COMPTE-CLES-1224. Même base inventée, celle d'aujourd'hui, pour les deux. 390 et 1440.
Pas vu : la base d'avant ; les fenêtres du bureau ouvertes à l'intérieur d'un onglet ; `a638160e5ba` lui-même n'a pas été comparé à plus ancien.

## Sakra (téléphone) : Heute, Plan, Stunden, Team, Tank, Material, Profil, Anträge et leurs feuilles
| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Schicht › « Zeiterfassung — mein Team » | trois choix : Baustelle, Person, Erfasst von | partis sous six personnes | commit 0280e936ee9 | **0031fc403b6** (c4/sakra-filter-zurueck-1224), sans clé, sans migration |
| Schicht › même tableau | trois phrases du bureau (« Der Nachweis wird im Lohn-Monat übergeben. » …) | parties | 84a467b1b72 : elles expliquent des boutons que le Sakra n'a pas | laissé ainsi |
| Schicht passée | « Kann nicht — Einsatzleitung informieren » | parti | D3 : on ne peut plus refuser une Schicht finie | laissé ainsi |
| Heute › « Alles ansehen » | onze thèmes ouverts (Schichten, Zeiten, LN …) | en bas, derrière « Alles, was über dich läuft » | nouveau « Mein digitaler Zwilling », demandé par le Chef | laissé ainsi |
| Profil | « Ersteinrichtung ansehen » | s'appelle « Diese Seite erklären » | nom changé | rien à faire |
| Stunden au téléphone | jours planifiés en haut, toutes les heures faites | « Geplant (4) » fermé, sept lignes puis « Alle zeigen (17) », explication fermée | `ma:platz_1223` | **e2c81c747d7** (c4/ma-stunden-offen-1224) : tout visible ; l'explication et le graphique restent en bas, ouverts |
| Anträge › Leistungsnachweise | 112 lignes | dix, puis « Alle zeigen » | 821cf1db41d | **8a9d5909807** (MA-3), rejoué : BON |
| Tank et Material | titre et explication visibles | titre parti, explication fermée | `ma:platz_1223` | **e01ed41bd90** (MA-3), rejoué : BON |
| Heute, « Mein digitaler Zwilling » | sous la Schicht | tout en bas, ouvert | `ma:platz_1223`, ordre du Chef du 23.12. | laissé ainsi |
| Le reste | | là, à la même place ; le Bautagebuch est en plus | | |

## Teamleiter (bureau) : tout son menu et les onglets, 1440 ; 31 écrans à 390
| Écran | Avant | Aujourd'hui | Cause | Pour |
|---|---|---|---|---|
| Lage | page entière ouverte | repliée : « Bei dir », puis « Mehr zur Lage » | `josan:zwilling_eins_1223`, ordre du Chef du 23.12., 19:40 (80909030e0e) | laissé ainsi (règle 5) |
| Lage › Regelkreis, Ziele, Hebel, Ablauf-Kontrolle, Vorausblick, Ketten | tout de suite visibles | un clic de plus dans « Mehr zur Lage » : « Alle Zahlen und Ansichten », et ce clic n'est pas dans l'ordre du Chef | LageNeu.jsx | S5 |
| Lage › « Was bei dir liegt » : Signale (11), Vertretung, « Abläufe zeigen » | visible | introuvable, même tout ouvert | à chercher | S5 |
| Lage › « Fristen, die eine Kette brauchen » : « als Kette vorbereiten » | visible | pas vu, même « Alle Zahlen und Ansichten » ouvert | à chercher | S5 |
| Baustellen-Postfach › « Akte » › « Verbunden » | ouvert | derrière un bouton | `josan:zwilling_eins_1223` (134517c654f) | **bd005399450** : ouvert d'emblée, avec le nouveau contenu, dont chaque ligne s'ouvre |
| Mein digitaler Zwilling | page longue | nouvelle page | demandé par le Chef | Z0 |
| Disposition | liste des Konflikte et Offene Posten par jour | partie | à chercher | A1 |
| Planung, Material | envoi « An das Team des Tages » | **là** (Z4, 24.12.) : même place, même taille, avant, aujourd'hui et sur b57acb64781 ; envoyé au banc à 390 et 1440, trois messages et trois cloches | au téléphone le champ dit « An das Team (3 MA) … », les noms au toucher long, comme le 22.12. | rien à faire |
| Finanzen | 11 537 de haut | 2 331 | à chercher | Z2 |
| LN-Archiv | 6 171 de haut | 1 947 | à chercher | LOTS-RESTES |
| Unterkunft, Kraftstoff, Material : onglets | avec pictogrammes | mêmes onglets, autres noms ou sans pictogramme | | rien à faire, sauf avis contraire de A4, K11, Z4 |
| Toutes les pages, en bas | « Josan denkt mit … Lage öffnen » | partie | à chercher | S1 |
| Stammdaten, Datencenter, Postfach à 390 | sections ouvertes | repliées | | déjà pris par C4 (branches zurueck-…) |

## Deuxième passage, 24.12. après 08:00
- **Correction** : mon premier passage avait 13 clés de retard, dont `ma:platz_1223`, et ne comptait pas les listes raccourcies. Les écrans principaux sont refaits sur c2a7bf47348 (h124) avec la carte H96, les clés allumées et à allumer de COMPTE-CLES-1224, sans `css:info_unten_1223`, `seite:ein_block_1224` ni `planung:kasten_fluss_1121`. Ce n'est pas une lecture de la production.
- **Fiches et fenêtres** ouvertes depuis les écrans du Sakra et du Teamleiter, 390 et 1440 (281 fenêtres avant chez le Teamleiter, 61 chez le Sakra), jouées sur b57acb64781 avec l'ancienne carte : une seule avait perdu son contenu, l'« Akte » (réparée, voir plus haut). Au plus 34 sortes de boutons par écran ; les boutons qui envoient, effacent ou enregistrent n'ont pas été touchés.
- **Lage du Teamleiter** avec h123 : 6 825 de haut au lieu de 1 180 (7 459 avant). « Deine Schritte nach Profil » et « Abläufe zeigen » n'y sont toujours pas (S5).
- **À vérifier par COORD2** : `ressourcen:platz_1223` est notée « à allumer avec la tête B » dans COORD2.md et « éteinte en production » dans ECRANS-Z3.md. Allumée, elle raccourcit au téléphone Material (5 143 → 2 487), Kraftstoff (3 726 → 2 415) et Unterkunft (4 209 → 3 694) chez le Teamleiter, dans mon banc ; la cause exacte par écran n'est pas séparée.
- Stammdaten du Teamleiter : les liens « Zu den Stundenlöhnen » et « Zu den Konditionen » ne sont plus là. Droit ou perte : pas vérifié (ABNAHME-2).
