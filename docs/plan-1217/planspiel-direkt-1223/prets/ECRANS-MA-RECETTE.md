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
- **Lage du Teamleiter** avec h123 : 6 825 de haut au lieu de 1 180 (7 459 avant). « Deine Schritte nach Profil » reste absent : ordre du Chef.
- **Réglé** : `ma:platz_1223` et `ressourcen:platz_1223` sont éteintes en production depuis 09:21. Allumée, `ressourcen:platz_1223` raccourcit au téléphone Material (5 143 → 2 487), Kraftstoff (3 726 → 2 415) et Unterkunft (4 209 → 3 694) chez le Teamleiter, dans mon banc ; la cause exacte par écran n'est pas séparée.
- Stammdaten du Teamleiter : « Zu den Stundenlöhnen » n'était pas là le 22.12. non plus. « Zu den Konditionen » y était, et je ne l'ai pas revu sur la version du jour : à vérifier (ABNAHME-2).

## J1 à J8 : le cas exact (24.12., écrit à 09:30)
Joué sur cd722aa4e0a et 8e8b22d0e34, téléphone 360, monde inventé. Rejouer : `scripts/ma-recette-1223/abend/tag1.js` et `tagrun.sh` sur c4/ma-recette-1223. Trois pannes : `netz` (plus de réseau, feuilles déjà chargées), `503` (toute requête sauf la connexion rend 503), `verloren` (la base écrit, la réponse se perd).

| Nr. | Personne, gestes | Ce qu'on voit | Attendu | Chez |
|---|---|---|---|---|
| J1 | Conducteur, plus de réseau. Tank › carte « Senden » du Beleg qui manque › photo, 1 € › « Beleg senden » | « Beleg erhalten · Dein Beleg wird geprüft. Du musst nichts tun. » ; plus haut, juste : « noch nicht beim Server » | « wartet auf Netz » sur la carte, rien ne dit « erhalten » avant l'arrivée | MA-3 |
| J2 | Employé passager, plus de réseau. Plan › une Schicht à venir (15:00 bestätigt) › « Kann nicht mitfahren » › raison › « Absagen » | « Du hast abgesagt — Die Einsatzleitung organisiert neu. », et en production « ✓ Gemeldet — die Einsatzleitung organisiert neu » | dire que l'absage attend le réseau ; l'Einsatzleitung ne sait encore rien | MA-1 |
| J3 | Employé, `verloren`. Plan › Schicht d'aujourd'hui › Feierabend, puis la panne s'arrête, le téléphone n'a jamais perdu le réseau | l'heure est en base ; « Feierabend wartet auf Netz » encore là après 4 minutes | relire et enlever la ligne seul, sans attendre un retour de réseau | MA-TELEFON |
| J4a | Employé ou conducteur, `503`. Plan › Schicht passée › « Zeiten erfassen » › autre heure de fin › enregistrer | « dieses Profil darf eine abgeschlossene Schicht nicht ändern · Grund ist Pflicht … » | dire que le serveur ne répond pas, ou garder et envoyer plus tard | MA-1 |
| J4b | Employé passager, `503` ou `verloren`. Plan › une Schicht à venir (15:00 bestätigt) › « Kann nicht mitfahren » › raison › « Absagen » | « Monat 2026-12 ist geschlossen — Mitfahrt absagen nicht mehr möglich. Erst den Monatsabschluss öffnen. » | le mois est ouvert, il n'a pas pu être lu : le dire ainsi | MA-1 |
| J5 | Conducteur, `503`. LN d'une Schicht : photo › envoyer ; Tank : Beleg › envoyer | le texte brut du serveur (« Störung (Bank) »), rien n'est gardé | la pièce attend et part seule | MA-2 : LN et Krankmeldung RÉPARÉS ; Tankbeleg PAS BON, voir le troisième passage |
| J6 | A, sans réseau, envoie un Vorschuss, puis Profil › Abmelden. Le réseau revient, B se connecte | B voit « 1 wartet auf dein OK · Ohne angemeldetes Konto gespeichert · Prüfen & senden » pour une entrée du Verlauf de A ; elle reste quand A revient | B ne voit rien de A ; l'entrée part quand A revient | MA-TELEFON |
| J7 | App rouverte pendant un long `503` | « Keine Verbindung zum Server » encore là plus d'une minute après le retour | l'app s'ouvre seule (clé `start_wiederholt_1223`, pas jouée) | COORD4 |
| J8 | Plus de réseau. Conducteur : Anträge › Vorschuss, 1 €. Employé : Anträge › Urlaub, un jour | à côté de « wartet auf Netz » : « Seit heute wartet die Anfrage auf die Geschäftsführung oder die Lohnbuchhaltung. » (Vorschuss), « Von dir heute eingetragen, liegt beim Büro. » (Urlaub) | cette phrase seulement après l'arrivée ; avant : la demande est encore sur le téléphone | MA-3 |

## Troisième passage, 24.12. vers 09:50 (production c86d304fe36, h129, `ma:platz_1223` et `ressourcen:platz_1223` éteintes)
- **App du Mitarbeiter**, six personnes, huit pages et les rubriques d'Anträge, 390 : une seule liste encore raccourcie, Anträge › Leistungsnachweise (10 lignes sur 88 à 112) ; 8a9d5909807 (MA-3) la rend, il attend dans la file. Stunden, Tank, Material, Heute et Plan : tout est là.
- **Teamleiter**, 390 et 1440 : listes encore raccourcies, Material › QR-Verfolgung (Z4, dans la file) et Stammdaten au téléphone (S2, dans la file). « Alle zeigen (7) » dans Fahrgemeinschaft, « (12) » dans Koordination et « (10) » dans Datencenter sont dans des blocs que je n'ai pas vus avant.
- **Material, « An das Team des Tages »** : RIEN DE PERDU, Z4 avait raison. Mon « avant » était faux : `CLES-PROD-1222-0816` écrit « autre » pour 509 clés, le banc les éteignait. Avec la carte corrigée, le Teamleiter ne voyait pas ce champ le 22.12. non plus (clé `material_tagesnachricht_schreibrecht`).
- **« Abläufe zeigen »** était le bouton du bloc « Deine Schritte nach Profil » : il part avec lui, ordre du Chef. Rien à remettre.
- **J5**, a8a670e55b1, serveur en 503, app ouverte puis app rouverte : LN et Krankmeldung avec photo BON (gardés, partis seuls, une fois en base, aucun texte brut). **Tankbeleg PAS BON** : « Monat 2026-12 ist abgeschlossen — zuerst den Monat wieder öffnen », faux, et rien n'est gardé.
- **J9, nouveau** : Krankmeldung encore dans le téléphone (503), Heute dit « Krank gemeldet · Gesendet um 09:33. Die Einsatzleitung bestätigt noch und plant um. » Attendu : pas « Gesendet » avant l'arrivée.
- **Date**, 5661b96ba88 : « Geändert seit deiner Bestätigung » BON (27.12.2026 → 25.12.2026). Un peu plus bas, « Was sich für dich geändert hat » écrit encore « Datum 2026-12-27 → 2026-12-25 » : à reprendre.
- **48af4fdcf21** (SAP-Nr. et Share-ID) : BON au téléphone, employé, conducteur et Sakra. Feuille à 1440 pas lue.
