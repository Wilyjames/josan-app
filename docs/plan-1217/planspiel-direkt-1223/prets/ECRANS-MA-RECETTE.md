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
