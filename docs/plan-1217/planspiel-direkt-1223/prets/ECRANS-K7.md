# Écrans qu'une clé fait disparaître (K7, 24.12., mis à jour à 08:20)

Version en production e693a0bb127, app montée, données inventées. Clés d'aujourd'hui, contre les mêmes sans les 452 clés datées du 20 au 24.12. « Clé seule » = cette clé éteinte seule, l'élément revient à sa place.

Regardé : Geschäftsführung sur 63 pages à 1440 et 59 pages à 390 ; 13 autres profils sur 33 pages à 1440 (onglets compris) et à 390 ; quatre comptes Mitarbeiter sur 8 pages à 390. Les clés du 18 et du 19 (289) aussi, sur 63 pages à 1440. Limite : le nom de la clé donne sa date, pas l'heure où COORD2 l'a allumée.

Règle de COORD4 (07:42) : chaque bouton de travail revient à sa place d'avant ; seules les informations ajoutées restent en bas. Aucune clé n'est éteinte en bloc : la fenêtre du module remet l'élément.

## 1. Parti de la vue, ou derrière un clic
| Écran | Avant | Aujourd'hui | Clé seule | Fenêtre |
|---|---|---|---|---|
| Entscheidungen, 1440 et 390 | champ « Fakt, Baustelle, Name oder Abteilung suchen » ; Alle, Kritisch, Meine, Qualität, nicht gemessen ; sur chaque carte Öffnen, Übernehmen, Delegieren, Schließen, Dossier öffnen | derrière « Bisherige Ansicht » : un clic de plus, tout y est | `zwilling:nach_planspiel_1223` | S5 |
| Lage, 1440 et 390 | Festgestellt, Prognose, Umfang, Offene Schichten, Überfällige, Stornos, Ursache prüfen, Optionen vergleichen, les Einsätze en liste et en carte ; à 390 aussi « Heute auf den Baustellen » | la plupart (125 éléments) derrière la ligne « Was die Arbeit blockiert ». Pas retrouvés après trois clics : « Ersatz einplanen », « zu bestätigen » par Einsatz, Überfällige, Vertretung, « Deine Schritte nach Profil » | `josan:zwilling_eins_1223` | S5 |
| Wochenplan, 1440 | dans l'assistant : « In einem Satz planen », Vorschlag, Vergleich, Einstellungen, Alle, Konflikte, Offene Posten, ouverts | derrière « Öffnen » | `css:info_unten_1223` | A1 ; réparé en e23292700f3, à vérifier en ligne |
| Wochenplan, 1440 et 390, aussi Einsatzleitung et Teamleitung | « Heute auf den Baustellen », la table Schicht, Posten, Verdikt, Nächste 24 Std., Rückblick 7 Tage, « Hinweise und Nach Tag aufteilen » (55 éléments) | tout en bas, derrière « Analyse der Woche öffnen » puis une ligne par bloc : deux clics. Rien n'est supprimé | `fix:wochenplan_v2_unten_1220`, qui vient d'un ordre du Chef du 20.12. (le Wochenplan s'ouvre sur le planning) : ne pas l'éteindre | A1, à trancher par COORD4 |

## 2. Un geste de travail est descendu
| Écran | Élément | Hauteur avant → aujourd'hui | Clé seule | Fenêtre |
|---|---|---|---|---|
| Stammdaten, 1440, aussi Einsatzleitung et Verwaltung | « Arbeitszeitregelung » avec an / aus | 878 → 16307 | `css:info_unten_1223` | à donner |
| Stammdaten, 1440, aussi Einsatzleitung et Verwaltung | « Planung nach Vertrag », ses choix et son « Speichern » | 343 → 15756 | `css:neu_unten_1221` | à donner |
| Lohn-Monat | « Aggregat ablegen » et Tag, Woche, Monat, Quartal, Jahr | 295 → 1993 | `css:info_unten_1223` | A5 |
| Fuhrpark (Liste, Zuordnung, Wartung) | « Vorschlag übernehmen » et les Fahrer à décider | 463 → 1589 ; 471 → 3941 ; 471 → 1505 | `css:neu_unten_1221` | A4 |
| Durchführung, aussi Einsatzleitung | « … übereinstimmende gesammelt feststellen » | 1525 → 2842 | `css:neu_unten_1221` | S1 |
| Rentabilität, aussi Statistik | « Wirtschafts-Alarme » : chaque ligne s'ouvre d'un clic | 953 → 2099 | `css:info_unten_1223` | ABNAHME-2 |
| Bestätigungen | « … Schichten halten voraussichtlich nicht » | 1369 → 2954 | `css:neu_unten_1221` | A1 |
| Anträge, aussi Einsatzleitung et Verwaltung | « … Tauschantrag wartet auf die Entscheidung » | 563 → 4287 | `css:neu_unten_1221` | à donner |

## 3. Des cartes du Zwilling, descendues avec leur bouton
Toutes par `css:neu_unten_1221`. Ce sont des informations avec un bouton qui ouvre la bonne page. Le Chef a demandé les informations en bas : je ne propose pas de les remonter, sauf ordre.

| Écran | Bouton | Hauteur avant → aujourd'hui |
|---|---|---|
| Unterkunft | Haus … öffnen | 386 → 2101 |
| Fahrgemeinschaft | Zu den Vorschlägen | 386 → 1386 |
| Material | Zu Bestand & Radar | 434 → 2995 |
| Dokumente | … öffnen | 427 → 4515 |
| Cockpit | Zu den Entscheidungen | 351 → 2606 |
| Überwachung | Abweichungen öffnen | 351 → 2442 |
| Projekte | Projekt … öffnen | 359 → 934 |
| Datencenter | neue Dokumente, Alle zeigen | 369 → 1498 |
| Koordination | Abweichungen ohne Aufgabe, Alle zeigen | 369 → 1796 |
| Kosten, Finanzen, Defizit, Statistik (les trois derniers par `css:info_unten_1223`) | titre seul | 437 → 1220 ; 369 → 1261 ; 437 → 4331 |

## 4. Vérifié : rien n'est perdu
- Postfach : ma première ligne était fausse. « 8 erwartete LN sind überfällig » est devenu « 8 Leistungsnachweise von 2 Baustellen fehlen » : même nombre, regroupé par Baustelle, même place. Les cinq onglets sont là (Leistungsnachweise et Geschäftsführung).
- Material : « Absperrbake fehlt … » est même remonté ; « Nachbestellen » s'appelle « Zuerst: Bestand niedrig, nachbestellen ».
- Lohn, « Mitarbeiter suchen » : seule l'étiquette a changé (`ui:tastatur_1223`).
- « Führerschein-Datenbank » et « App-Cache leeren » : seuls les mots ont changé (`fix:klartext_1223`).
- Kraftstoff : les trois onglets sont là, sans leur petite image.
- Le bloc « Steuerung » se dessine quand on arrive en bas de la page (`perf:nav_sofort_1223`).
- Mitarbeiter, 390, 8 pages, quatre comptes : aucune perte. « Im Team melden » est remplacé, au même endroit, par « Öffnen » quand un autre point passe devant.
- « Pflicht nicht gedeckt vor dem Einsatz » et « Neue Abweichung bewerten » : mêmes lignes, mots plus simples (« Am dringendsten: Ein Nachweis ist abgelaufen … », « Eine Abweichung ist noch nicht bewertet »).
- Les clés du 18 et du 19 n'enlèvent rien ; dans la Lage, « Einsätze dieser Woche » est rangé ailleurs dans la même page.
- Au téléphone, les autres profils ont les mêmes lignes descendues qu'à 1440, rien de plus.

## 5. Pas encore regardé
La ville du Planspiel ; Safari et un vrai téléphone.
