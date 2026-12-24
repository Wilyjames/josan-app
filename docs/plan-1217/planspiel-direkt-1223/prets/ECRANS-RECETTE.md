# Ce qui a bougé sur chaque page : 22.12. contre aujourd'hui (RECETTE, 24.12.2026)

**Comparé** : a638160e5ba avec les clés du 22.12. (08:16Z, page d'accueil = Lage), et b57acb64781 (h108) avec les clés de production du 24.12. **sans** `planung:kasten_fluss_1121`, `seite:ein_block_1224`, `css:info_unten_1223` (éteintes ce matin). Même monde inventé, 186 vues, 16 profils, 1440 et 390. **Les lots h109 et suivants n'y sont pas** : ce qu'ils ont rendu est encore compté ici comme manquant.

| | Avec les trois clés | Sans (aujourd'hui) |
|---|---|---|
| derrière un clic | 551 | 561 |
| plus bas | 152 | 73 |
| parti ou autre mot | 107 | 105 |
| sur une autre page | 100 | 106 |
| dans un autre onglet | 9 | 9 |
| **Total** | **919** | **854** |

Le premier total envoyé (818) comparait mal la page Start (Entscheidungen contre Lage) : il ne compte plus.

**Outil** : `scripts/recette-c4-1223/inventar.mjs` (branche `c4/app-recette-1223`), puis `inventar-vergleich.py`. Il relève ce qui se voit page fermée, puis tout déplié, puis chaque onglet ouvert.

**Menu** : Geschäftsführung et Administrator n'ont plus « Digitaler Zwilling » ni « Zwilling-Steuerung » (ordre du Chef ; accessibles dans Mein digitaler Zwilling) et ont « Leitwerk » en plus. Les 13 autres profils ne perdent rien. Tous ont « App installieren » en plus.

**Page d'accueil** : les 15 profils du bureau s'ouvrent sur la Lage, par ordre du Chef. Le 22.12. au matin, 12 s'ouvraient ailleurs (`concept:v2_erstes_bild_1219`, à laisser éteinte).

## Les liens d'un écran à l'autre (h108, 1440 ; pas encore à 390)

| Quoi | Résultat | Fenêtre |
|---|---|---|
| 99 boutons comparés | 93 mènent au même écran ; le reste : le bouton ci-dessous et des « Öffnen » génériques | |
| « Tagesplan öffnen » sur la Lage, Teamleiter et Einsatzleitung | Menait au Wochenplan, mène à la Tagesübersicht (`josan:zwilling_eins_1223`, `tagTuer` dans Lage.jsx) | S5 |
| Plus sur la Lage de ces deux profils | « Jetzt öffnen », « Abläufe zeigen », « Ketten öffnen », « Alle Ziele öffnen » | S5 |
| Cloches | 65 destinations touchées dans la nouvelle version, toutes au bon écran. Pas touchées dans l'ancienne | |
| Recherche (Ctrl K) | Trouve plus qu'avant | |
| R39 : une Baustelle dans la recherche | S'ouvre sur sa semaine la plus ANCIENNE, pas l'actuelle (`baustellenIndex`, src/lib/globalSuche.js). Déjà ainsi le 22.12. Une plaque de véhicule n'est pas trouvée, comme avant | S1 |

## Kunden, WhatsApp, Verlauf (RECETTE)

- **Verlauf** : rien n'est parti. **WhatsApp** : rien, sauf « Telefon Chefin (WhatsApp-Berichte) » replié dans les Stammdaten au téléphone.
- **Kunden** : visible à 1440, replié à 390. Réparé par S2, 64b8b2af3c1, qui rouvre toutes les rubriques des Stammdaten ; pas encore revu par moi.

## Deux défauts du bloc unique (`seite:ein_block_1224`, éteinte)

- **R37** Material : « steht weiter unten », alors que c'est au-dessus.
- **R38** « Später » enlève « Dossier öffnen » et ne dit pas que c'est fait. RECETTE, lot à part.

**Comment lire**
- « derrière un clic » : visible avant, maintenant dans une ligne fermée. « plus bas » : au moins 900 px plus bas (hauteur avant → aujourd'hui).
- « parti ou autre mot » : le mot exact n'est plus dans l'app. **À relire à la main** : souvent la phrase a seulement changé.
- « sur une autre page » : le même mot existe ailleurs ; ce n'est pas la preuve que c'est la même chose.
- Les nombres sont écrits #. Les noms du monde inventé et les mots répétés partout sont enlevés. Un élément qui dépend de l'heure peut manquer sans être cassé.
- Ce que le Chef a demandé lui-même (informations en bas, Leitwerk, Mein digitaler Zwilling) est dans la liste aussi : l'outil ne sait pas le trier.

## Par où commencer : les pages les plus touchées

| Fenêtre | Page | parti ou autre mot | derrière un clic | plus bas |
|---|---|---|---|---|
| S5 | start | 19 | 184 | 0 |
| S5 | lage | 7 | 127 | 0 |
| S2, ABNAHME-2 | stamm | 1 | 117 | 0 |
| Z5 | dokumente | 13 | 21 | 0 |
| Z0 | mein_zwilling | 7 | 21 | 0 |
| Z2 | finanzen | 19 | 0 | 1 |
| S2 | unterkunft | 1 | 15 | 16 |
| S2 | postfach | 8 | 10 | 0 |
| A5 | lohnauto | 0 | 15 | 6 |
| A5 | loehne | 0 | 16 | 0 |
| Z1 | tagesberichte_team | 0 | 0 | 28 |
| Z4 | material | 1 | 9 | 1 |
| Z3 | fzzuord | 5 | 1 | 1 |
| S2 | fahrgemeinschaft | 1 | 3 | 8 |
| A1 | plan | 3 | 0 | 1 |
| S5 | entscheidungen | 0 | 5 | 0 |
| S5 | gfcockpit | 2 | 1 | 0 |
| A6 | unbest | 2 | 1 | 0 |
| MA-1, 2, 3, MA-TELEFON | ma/heute | 2 | 0 | 2 |
| Z2 | rentab | 0 | 3 | 2 |
| S2, ABNAHME-2 | speicher | 2 | 0 | 0 |
| MA-1, 2, 3, MA-TELEFON | ma/chat | 2 | 0 | 0 |
| MA-1, 2, 3, MA-TELEFON | ma/material | 2 | 0 | 0 |
| P1 | projekte | 0 | 3 | 0 |
| A4 | fuel | 0 | 0 | 5 |
| Z3 | fzliste | 0 | 2 | 0 |

## Partout à la fois (plus de 9 pages)

| Élément | Pages | Surtout |
|---|---|---|
| Erledigen | 62 | sur une autre page |
| Dossier öffnen | 26 | derrière un clic |
| Aufgaben ansehen | 16 | parti ou autre mot |
| Ziele ansehen | 16 | parti ou autre mot |
| Berichte lesen | 16 | parti ou autre mot |
| Entscheidungen | 15 | sur une autre page |
| Später | 11 | derrière un clic |
| Einklappen | 10 | derrière un clic |
| Bald fehlt etwas: Fristen laufen ab | 8 | parti ou autre mot |
| blockiert | 2 | derrière un clic |
| zu prüfen | 2 | derrière un clic |
| nicht gemessen | 2 | sur une autre page |
| Ein Prüfer würde hier etwas finden | 1 | parti ou autre mot |

## A1 · Wochenplan, Koordination

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| plan | Plane Hanau am Montag, # bis #, eine SA und zwei SI | champ | parti ou autre mot | 1440 |
| plan | Rechnung fehlt | bouton | parti ou autre mot | 1440 |
| plan | Was hier ansteht (#) | bouton | parti ou autre mot | 390 |
| plan | Schicht ohne Besetzung · # | bouton | sur une autre page (entscheidungen, lage, mein_zwilling) | 390 |
| plan | # Std. | bouton | plus bas (1083 → 5113) | 390 |

## A5 · Lohn

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| loehne | HELFER | colonne | derrière un clic | 390 |
| loehne | ARB W | colonne | derrière un clic | 390 |
| loehne | BAE | colonne | derrière un clic | 390 |
| loehne | SAS | colonne | derrière un clic | 390 |
| loehne | BÜP | colonne | derrière un clic | 390 |
| loehne | HBÜP | colonne | derrière un clic | 390 |
| loehne | HIB | colonne | derrière un clic | 390 |
| loehne | ATWS BED | colonne | derrière un clic | 390 |
| loehne | WS HFE | colonne | derrière un clic | 390 |
| loehne | Geringfügig | colonne | derrière un clic | 390 |
| loehne | Teilzeit | colonne | derrière un clic | 390 |
| loehne | Werkstudent | colonne | derrière un clic | 390 |
| loehne | Vollzeit | colonne | derrière un clic | 390 |
| loehne | # h (SAKRA) | colonne | derrière un clic | 390 |
| loehne | # h · ohne Zuschläge | colonne | derrière un clic | 390 |
| loehne | # h · mit Zuschlägen und VMA | colonne | derrière un clic | 390 |
| lohnauto | AZK-Entscheid | grand texte | derrière un clic | 390 |
| lohnauto | Soll / Ist | colonne | derrière un clic | 390 |
| lohnauto | Aufbau | colonne | derrière un clic | 390 |
| lohnauto | November # | colonne | derrière un clic | 390 |
| lohnauto | jetzt | colonne | derrière un clic | 390 |
| lohnauto | Abbau aus AZK-Konto | colonne | derrière un clic | 390 |
| lohnauto | Januar # | colonne | derrière un clic | 390 |
| lohnauto | Saldo vorher → nachher | colonne | derrière un clic | 390 |
| lohnauto | AZK-Geld | colonne | derrière un clic | 390 |
| lohnauto | Nicht ausgleichen (vortragen) · Vorschlag | bouton | derrière un clic | 390 |
| lohnauto | MONATSABSCHLUSS | grand texte | derrière un clic | 390 |
| lohnauto | offen | bouton | derrière un clic | 390 |
| lohnauto | Alle Stunden bestätigt (#) | bouton | derrière un clic | 390 |
| lohnauto | Ist-Zeiten entschieden (#) | bouton | derrière un clic | 390 |
| lohnauto | Leistungsnachweise vollständig (#) | bouton | derrière un clic | 390 |
| lohnauto | Verbunden | bouton | plus bas (1062 → 2087) | 1440 |
| lohnauto | PDF | bouton | plus bas (1119 → 2144) | 1440 |
| lohnauto | Excel | bouton | plus bas (1119 → 2144) | 1440 |
| lohnauto | CSV | bouton | plus bas (1119 → 2144) | 1440 |
| lohnauto | DATEV | bouton | plus bas (1119 → 2144) | 1440 |
| lohnauto | Gesamt | bouton | plus bas (1119 → 2144) | 1440 |

## A6 · Durchführung, Stunden, Abwesenheit, Urlaub, Anträge

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| abwesenheiten | Abwesenheit ungeklärt | bouton | derrière un clic | 390, 1440 |
| antr | Schichttausch wartet auf Entscheidung | bouton | derrière un clic | 390, 1440 |
| unbest | Als entschieden markieren | bouton | parti ou autre mot | 390, 1440 |
| unbest | # Schichten halten voraussichtlich nicht | titre | parti ou autre mot | 390, 1440 |
| unbest | Schicht nicht bestätigt | bouton | derrière un clic | 390, 1440 |

## A4 · Kraftstoff

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| fuel › ⇄ Ausgabe · Rückgabe | Woche | bouton | plus bas (1040 → 2277) | 390 |
| fuel › Σ Bericht | Woche | onglet | plus bas (1124 → 4644) | 390 |
| fuel › 📈 Verbrauch | Nächste Woche | titre | plus bas (1227 → 5661) | 390 |
| fuel › 📈 Verbrauch | Woche | colonne | plus bas (2671 → 5636) | 390 |
| fuel › Σ Bericht | Tankbeleg fehlt | bouton | plus bas (2858 → 5152) | 390 |
| kosten | Kosten je Baustelle: # € gemessen, # € vorhergesagt | titre | parti ou autre mot | 390, 1440 |

## LOTS-RESTES · Leistungsnachweise

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| ln | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| ln | Personal fällt aus | bouton | derrière un clic | 390, 1440 |

## P1 · Projekte, Projektierung

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| projekte | LV-Budget fast ausgeschöpft — Nachtrag prüfen | bouton | derrière un clic | 390, 1440 |
| projekte | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| projekte | Personal fällt aus | bouton | derrière un clic | 390, 1440 |

## S2 · Team, Baustellen-Postfach

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| postfach | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 390, 1440 |
| postfach › 🧾 Rechnung | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 1440 |
| postfach › ⛽ Tankbeleg | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 1440 |
| postfach › 📷 Foto | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 1440 |
| postfach › Nach Zeitraum | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 390, 1440 |
| postfach › Deckung | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 390, 1440 |
| postfach › Eingang | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 390, 1440 |
| postfach › Projekte 0 | # erwartete LN sind überfällig — jetzt nachfassen | titre | parti ou autre mot | 390, 1440 |
| postfach › Projekte 0 | Leistungsnachweise der Büro-Projekte | grand texte | sur une autre page (postfach) | 390 |
| postfach › Eingang | Heute | bouton | sur une autre page (antr, datencenter, dokumente) | 390 |
| postfach › Eingang | Prüfen | bouton | sur une autre page (datencenter, lage, ln) | 390 |
| postfach › Deckung | Grund | champ | sur une autre page (lohnauto, lohnmonat, postfach) | 390 |
| postfach › Deckung | Ausnahme nennen | bouton | sur une autre page (postfach) | 390 |
| postfach › Deckung | Erwartung bestätigen | bouton | sur une autre page (postfach) | 390 |
| postfach › Deckung | Woche dokumentarisch abschließen | bouton | sur une autre page (postfach) | 390 |
| postfach | Alle Vorlagen | bouton | derrière un clic | 390 |
| postfach | Digital und Papier | bouton | derrière un clic | 390 |
| postfach | Jede Prüfung | bouton | derrière un clic | 390 |
| postfach | Nur nicht zugeordnete | champ | derrière un clic | 390 |
| postfach | Zeitraum von | champ | derrière un clic | 390 |
| postfach | Zeitraum bis | champ | derrière un clic | 390 |
| postfach | Von Mitarbeitern eingegangen | champ | derrière un clic | 390 |
| postfach | Jeder Status | bouton | derrière un clic | 390 |
| postfach | Alle Mitarbeiter | bouton | derrière un clic | 390 |
| postfach | Alle Baustellen | bouton | derrière un clic | 390 |
| postfach › Nach Zeitraum | Notiz (erklärend) | champ | dans un autre onglet (Projekte 0) | 390 |
| postfach › Nach Zeitraum | z. B. Zustand bei Ankunft, Absperrung… | champ | dans un autre onglet (Projekte 0) | 390 |
| postfach › Deckung | z. B. Zustand bei Ankunft, Absperrung… | champ | dans un autre onglet (Projekte 0) | 390 |
| postfach › Nach Zeitraum | 📷 Foto hochladen | bouton | dans un autre onglet (Projekte 0) | 390 |
| postfach › Deckung | 📷 Foto hochladen | bouton | dans un autre onglet (Projekte 0) | 390 |

## S5 · Lage, cockpits

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| cockpit | # Std. fehlen in der Kette dieser Woche — Engpass: Nachgewiesen | titre | parti ou autre mot | 390, 1440 |
| entscheidungen | Fakt, Baustelle, Name oder Abteilung suchen | champ | derrière un clic | 1440 |
| entscheidungen | Entscheidungen durchsuchen | champ | derrière un clic | 390 |
| entscheidungen | Übernehmen | bouton | derrière un clic | 390, 1440 |
| entscheidungen | Delegieren | bouton | derrière un clic | 390, 1440 |
| entscheidungen | Schließen | bouton | derrière un clic | 390, 1440 |
| gfcockpit | # mit Handlungsbedarf · KW #, bis gestern | bouton | parti ou autre mot | 390, 1440 |
| gfcockpit | Person tauschen | bouton | parti ou autre mot | 390, 1440 |
| gfcockpit | Im Wochenplan einsetzen | bouton | sur une autre page (lage, start) | 1440 |
| gfcockpit | fragil | titre | derrière un clic | 390, 1440 |
| lage | Donnerstag, #. Dezember · KW # | grand texte | parti ou autre mot | 1440 |
| lage | # mit Handlungsbedarf · KW #, bis gestern | bouton | parti ou autre mot | 390, 1440 |
| lage | Planspiel · Ausnahmen | bouton | parti ou autre mot | 1440 |
| lage | Alle Aufgaben | bouton | parti ou autre mot | 390, 1440 |
| lage | Deine Schritte nach Profil | titre | parti ou autre mot | 390, 1440 |
| lage | Profile zeigen | bouton | parti ou autre mot | 390, 1440 |
| lage | Offene Aufgaben: # | bouton | parti ou autre mot | 390, 1440 |
| lage | P-Rolle-Chefin | titre | sur une autre page (gfcockpit, verlauf) | 390, 1440 |
| lage | Guten Morgen | titre | sur une autre page (gfcockpit) | 390, 1440 |
| lage | Im Wochenplan einsetzen | bouton | sur une autre page (lage, start) | 390, 1440 |
| lage | Heute nichts für dich | titre | sur une autre page (mein_zwilling) | 390, 1440 |
| lage | Signale | titre | sur une autre page (mein_zwilling) | 390, 1440 |
| lage | Heute zuerst | titre | sur une autre page (gfcockpit, mein_zwilling) | 390, 1440 |
| lage | Abwesenheit ungeklärt | bouton | sur une autre page (abwesenheiten, antr, mein_zwilling) | 390, 1440 |
| lage | Bilanz schließt den Kreis | titre | derrière un clic | 390, 1440 |
| lage | Regelkreis schließt die Lücke | titre | derrière un clic | 390, 1440 |
| lage | Hebel starten | bouton | derrière un clic | 390, 1440 |
| lage | # Fälle | grand texte | derrière un clic | 390, 1440 |
| lage | Jetzt lösen | bouton | derrière un clic | 390, 1440 |
| lage | Ersatz vorschlagen | bouton | derrière un clic | 390, 1440 |
| lage | Was Stunden kostet — und eine Handlung hat | titre | derrière un clic | 390, 1440 |
| lage | In die Aufgabenliste | bouton | derrière un clic | 390, 1440 |
| lage | Wer trägt wie viel der Lücke | titre | derrière un clic | 390, 1440 |
| lage | # offen | titre | derrière un clic | 390, 1440 |
| lage | Wo die Stunden stehen: vom Auftrag bis zum Nachweis | titre | derrière un clic | 390, 1440 |
| lage | Jeder Schritt im Vergleich zum Ziel | titre | derrière un clic | 390, 1440 |
| lage | Beauftragte Stunden je Projekt und Funktion | titre | derrière un clic | 390, 1440 |
| lage | Zu den Projekten | bouton | derrière un clic | 390, 1440 |
| lage | Leistungsnachweise: wo sie stehen | titre | derrière un clic | 390, 1440 |
| lage | Zu den Leistungsnachweisen | bouton | derrière un clic | 390, 1440 |
| lage | Noch ohne Leistungsnachweis — laut Prüfung | titre | derrière un clic | 390, 1440 |
| lage | Woher die Zahlen kommen | titre | derrière un clic | 390, 1440 |
| lage | Wie schnell es vorangeht | titre | derrière un clic | 390, 1440 |
| lage | Zur Durchführung | bouton | derrière un clic | 390, 1440 |
| lage | Geschätzter Stand, solange Zahlen fehlen | titre | derrière un clic | 390, 1440 |
| lage | · fällige Schichten seit KW # | titre | derrière un clic | 390, 1440 |
| lage | # Std. zu prüfen. | titre | derrière un clic | 390, 1440 |
| lage | Frühere Woche | bouton | derrière un clic | 390, 1440 |
| lage | Spätere Woche | bouton | derrière un clic | 390, 1440 |
| lage | Tagesplan öffnen | bouton | derrière un clic | 390, 1440 |
| lage | Heute im Einsatz | titre | derrière un clic | 390, 1440 |
| lage | unbestätigt | bouton | derrière un clic | 390, 1440 |
| lage | Kunde Zwei | bouton | derrière un clic | 390, 1440 |
| lage | Kunde Eins | bouton | derrière un clic | 390, 1440 |
| lage | Jetzt erledigen | titre | derrière un clic | 390, 1440 |
| lage | Bestätigungen nachfassen | bouton | derrière un clic | 390, 1440 |
| lage | abgelehnt | bouton | derrière un clic | 390, 1440 |
| lage | Schichten bestätigt | bouton | derrière un clic | 390, 1440 |
| lage | Leistungsnachweise einholen | bouton | derrière un clic | 390, 1440 |
| lage | Anträge entscheiden | bouton | derrière un clic | 390, 1440 |
| lage | Mitarbeiter-Nachrichten beantworten | bouton | derrière un clic | 390, 1440 |
| lage | Deine Aufgaben | titre | derrière un clic | 390, 1440 |
| lage | Heute auf den Baustellen | titre | derrière un clic | 390 |
| lage | Baustelle | titre | derrière un clic | 390, 1440 |
| lage | Vertagen | bouton | derrière un clic | 390, 1440 |
| lage | Schichten prüfen | bouton | derrière un clic | 390, 1440 |
| lage | In der Lage | bouton | derrière un clic | 390 |
| lage | Tempo des Unternehmens | titre | derrière un clic | 390, 1440 |
| lage | Das Soll geht herunter | titre | derrière un clic | 390, 1440 |
| lage | Was der Monat gelehrt hat | titre | derrière un clic | 390, 1440 |
| lage | Jetzt öffnen | bouton | derrière un clic | 390, 1440 |
| lage | Meine Ziele | titre | derrière un clic | 390, 1440 |
| lage | # Abweichungen | titre | derrière un clic | 390, 1440 |
| lage | Danach | titre | derrière un clic | 390, 1440 |
| lage | nach Dringlichkeit, dann freigegebenen Stunden | titre | derrière un clic | 390, 1440 |
| lage | Deine Hebel | titre | derrière un clic | 390, 1440 |
| lage | Urlaubsantrag genehmigen / ablehnen | bouton | derrière un clic | 390, 1440 |
| lage | Vorschuss genehmigen / ablehnen | bouton | derrière un clic | 390, 1440 |
| lage | Wochenkontingent freigeben | bouton | derrière un clic | 390, 1440 |
| lage | Planungs-Strategie wählen | bouton | derrière un clic | 390, 1440 |
| lage | Abweichende Abrechnung „Gesehen“ | bouton | derrière un clic | 390, 1440 |
| lage | nicht möglich | bouton | derrière un clic | 1440 |
| lage | Do #., #–# Uhr · Team # SAS + # SI | bouton | derrière un clic | 1440 |
| lage | zu bestätigen | bouton | derrière un clic | 1440 |
| lage | Vertretung vorschlagen | bouton | derrière un clic | 390, 1440 |
| lage | Zu den Vorschlägen | bouton | derrière un clic | 390, 1440 |
| lage | Deckung je KW | titre | derrière un clic | 390, 1440 |
| lage | Abwesenheiten je KW | titre | derrière un clic | 390, 1440 |
| lage | Nachweise, die vor einem Einsatz ablaufen | titre | derrière un clic | 390, 1440 |
| lage | LV-Budget bis Projektende | titre | derrière un clic | 390, 1440 |
| lage | Ungewöhnlich im Wochenplan | titre | derrière un clic | 390, 1440 |
| lage | Machbarkeit und Kraftstoff | titre | derrière un clic | 390, 1440 |
| lage | Machbarkeit je KW | titre | derrière un clic | 390, 1440 |
| lage | Kraftstoff-Prognose je KW | titre | derrière un clic | 390, 1440 |
| lage | Zwei Vergleichsbasen | titre | derrière un clic | 390, 1440 |
| lage | Ketten | titre | derrière un clic | 390, 1440 |
| lage | Ketten öffnen | bouton | derrière un clic | 390, 1440 |
| lage | Fristen, die eine Kette brauchen | titre | derrière un clic | 390, 1440 |
| lage | Erneuerung als Kette vorbereiten | bouton | derrière un clic | 390, 1440 |
| lage | Ersatz als Kette vorbereiten | bouton | derrière un clic | 390, 1440 |
| lage | Wartet auf dich | titre | derrière un clic | 390, 1440 |
| lage | Quellen: # gelesen | bouton | derrière un clic | 390, 1440 |
| lage | Festgestellt | bouton | derrière un clic | 390, 1440 |
| lage | Prognose | bouton | derrière un clic | 390, 1440 |
| lage | Umfang | bouton | derrière un clic | 390, 1440 |
| lage | alle Baustellen | bouton | derrière un clic | 390, 1440 |
| lage | # Std. noch zu klären | grand texte | derrière un clic | 390, 1440 |
| lage | Offene Schichten | bouton | derrière un clic | 390, 1440 |
| lage | Überfällige filtern | bouton | derrière un clic | 390, 1440 |
| lage | Stornos finden | bouton | derrière un clic | 390, 1440 |
| lage | Ursache prüfen | bouton | derrière un clic | 390, 1440 |
| lage | Optionen vergleichen | bouton | derrière un clic | 390, 1440 |
| lage | Fünf Fragen | titre | derrière un clic | 390, 1440 |
| lage | Einsätze | titre | derrière un clic | 390, 1440 |
| lage | Liste | bouton | derrière un clic | 390, 1440 |
| lage | Karte | bouton | derrière un clic | 390, 1440 |
| lage | Fr #., #–# Uhr · Team # BÜP + # SI | bouton | derrière un clic | 390, 1440 |
| lage | Fr #., #–# Uhr · Team # SA + # SI + # HELFER | bouton | derrière un clic | 390, 1440 |
| lage | Fr #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| lage | Sa #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| lage | So #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| lage | fragil | titre | derrière un clic | 390, 1440 |
| lage | bereit | titre | derrière un clic | 390, 1440 |
| lage | Kennzahlen | titre | derrière un clic | 390, 1440 |
| lage | Rückkehr und Kapazität | titre | derrière un clic | 390, 1440 |
| lage | Zeitleiste | titre | derrière un clic | 390, 1440 |
| lage | Experte | bouton | derrière un clic | 390, 1440 |
| lage | Begriffe | bouton | derrière un clic | 390, 1440 |
| lage | Alle acht Kennzahlen mit Zähler und Nenner | bouton | derrière un clic | 390, 1440 |
| lage | Alle acht Kennzahlen | titre | derrière un clic | 390, 1440 |
| lage | # Angaben vom Büro zu erfassen | grand texte | derrière un clic | 390, 1440 |
| lage | # / # zu erfassen | bouton | derrière un clic | 390, 1440 |
| lage | Führerschein-Klassen | bouton | derrière un clic | 390, 1440 |
| lage | Fahrzeug-Typen | bouton | derrière un clic | 390, 1440 |
| lage | Mindestbestand Material | bouton | derrière un clic | 390, 1440 |
| lage | Mehr | bouton | derrière un clic | 390, 1440 |
| lage | Vorschau, Dossiers, Josan | bouton | derrière un clic | 390, 1440 |
| lage | Dieser Monat | onglet | derrière un clic | 390, 1440 |
| lage | Ohne Datum | onglet | derrière un clic | 390, 1440 |
| lage | Zur Fiche | bouton | derrière un clic | 390, 1440 |
| lage | Prozentwerte zusammen | titre | derrière un clic | 390, 1440 |
| lage | Deine Dossiers | titre | derrière un clic | 390, 1440 |
| lage | Aufgeschoben | bouton | derrière un clic | 390, 1440 |
| lage | Erledigt | bouton | derrière un clic | 390, 1440 |
| lage | Die sieben Dimensionen | titre | derrière un clic | 390, 1440 |
| lage | Bedrohte Stunden, jede nur einmal | titre | derrière un clic | 390, 1440 |
| lage | Reserve, Änderungslast, Anschaffung | titre | derrière un clic | 390, 1440 |
| lage | Gewinn je Maßnahme, neu gerechnet | titre | derrière un clic | 390, 1440 |
| lage | Art jedes Werts | titre | derrière un clic | 390, 1440 |
| lage | Deine Aufträge an Josan | titre | derrière un clic | 390, 1440 |
| lage | Wie belastbar ist jeder Wert? | titre | derrière un clic | 390, 1440 |
| start | P-Rolle-Fahrgemeinschaft | titre | parti ou autre mot | 390, 1440 |
| start | P-Rolle-Statistiker | titre | parti ou autre mot | 390, 1440 |
| start | Donnerstag, #. Dezember · KW # | grand texte | parti ou autre mot | 1440 |
| start | # offen · ohne Stundenangabe · ab heute (#.) bis #. | bouton | parti ou autre mot | 390, 1440 |
| start | # mit Handlungsbedarf · ohne Stundenangabe · KW #, bis gestern | bouton | parti ou autre mot | 390, 1440 |
| start | Frist morgen: Rechnung fehlt | bouton | parti ou autre mot | 390, 1440 |
| start | Parameter bearbeiten | bouton | parti ou autre mot | 390, 1440 |
| start | # Schritt bleibt bei dir | titre | parti ou autre mot | 390, 1440 |
| start | Erledigt melden und an Rechnung und Unterkunft weitergeben | bouton | parti ou autre mot | 390, 1440 |
| start | Erledigt melden und an Tank und LN weitergeben | bouton | parti ou autre mot | 390, 1440 |
| start | Abwesenheiten, die ungeklärt sind | bouton | parti ou autre mot | 390, 1440 |
| start | Offene Kraftstoff-Anfragen | bouton | parti ou autre mot | 390, 1440 |
| start | Fehlende Leistungsnachweise | bouton | parti ou autre mot | 390, 1440 |
| start | Alle Aufgaben | bouton | parti ou autre mot | 390, 1440 |
| start | Deine Schritte nach Profil | titre | parti ou autre mot | 390, 1440 |
| start | Profile zeigen | bouton | parti ou autre mot | 390, 1440 |
| start | Abläufe zeigen | bouton | parti ou autre mot | 390, 1440 |
| start | Was im ganzen Haus offen ist | bouton | parti ou autre mot | 390, 1440 |
| start | Offene Aufgaben: # | bouton | parti ou autre mot | 390, 1440 |
| start | P-Rolle-Chefin | titre | sur une autre page (gfcockpit, verlauf) | 390, 1440 |
| start | P-Rolle-Master | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Unterkunft | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Projektmanager | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Lohn | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Kraftstoff | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Fuhrpark | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Verwaltung | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | P-Rolle-Material | titre | sur une autre page (koord, lage, qmcockpit) | 390, 1440 |
| start | P-Rolle-Lnb | titre | sur une autre page (koord, lage, qmcockpit) | 390, 1440 |
| start | P-Rolle-Qm | titre | sur une autre page (tagesberichte_team) | 390, 1440 |
| start | Guten Morgen | titre | sur une autre page (gfcockpit) | 390, 1440 |
| start | nach Dringlichkeit, dann freigegebenen Stunden | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Tankbeleg fehlt | bouton | sur une autre page (fuel, notation, qmcockpit) | 390, 1440 |
| start | Kraftstoff-Anfrage offen | bouton | sur une autre page (fuel, qmcockpit) | 390, 1440 |
| start | Jetzt öffnen | bouton | sur une autre page (lage, start) | 390, 1440 |
| start | # Abweichung | titre | sur une autre page (start) | 390, 1440 |
| start | Ersatz einplanen | bouton | sur une autre page (gfcockpit) | 390, 1440 |
| start | Deckung je KW | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Nachweise, die vor einem Einsatz ablaufen | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Ungewöhnlich im Wochenplan | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Probleme in der Unterkunft bearbeiten: Meldung übernehmen und mit dem Vermieter klären | titre | sur une autre page (lage, start, todos) | 390, 1440 |
| start | Nachweise des Ersatzes prüfen (Führerschein, Schulungen) | titre | sur une autre page (lage, start, todos) | 390, 1440 |
| start | Machbarkeit und Kraftstoff | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Machbarkeit je KW | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Kraftstoff-Prognose je KW | titre | sur une autre page (lage, start) | 390, 1440 |
| start | unbekannt | grand texte | sur une autre page (lage, mein_zwilling, plan) | 390, 1440 |
| start | Vertretung | titre | sur une autre page (gfcockpit, lage, mein_zwilling) | 390, 1440 |
| start | Zwei Vergleichsbasen | titre | sur une autre page (lage, start) | 390, 1440 |
| start | Abwesenheit ungeklärt | bouton | sur une autre page (abwesenheiten, antr, mein_zwilling) | 390, 1440 |
| start | Heute nichts für dich | titre | sur une autre page (mein_zwilling) | 390, 1440 |
| start | Signale | titre | sur une autre page (mein_zwilling) | 390, 1440 |
| start | Heute keine eigenen Schritte oder Aufträge offen | titre | sur une autre page (mein_zwilling) | 390, 1440 |
| start | Heute zuerst | titre | sur une autre page (gfcockpit, mein_zwilling) | 390, 1440 |
| start | P-Rolle-Teamleiter | titre | derrière un clic | 390, 1440 |
| start | P-Rolle-Einsatzleiter | titre | derrière un clic | 390, 1440 |
| start | # Fälle | bouton | derrière un clic | 390, 1440 |
| start | Bilanz schließt den Kreis | titre | derrière un clic | 390, 1440 |
| start | LN fehlt | bouton | derrière un clic | 390, 1440 |
| start | Regelkreis schließt die Lücke | titre | derrière un clic | 390, 1440 |
| start | Hebel starten | bouton | derrière un clic | 390, 1440 |
| start | Jetzt lösen | bouton | derrière un clic | 390, 1440 |
| start | Wirtschaftlichkeit geprüft | bouton | derrière un clic | 390, 1440 |
| start | In die Aufgabenliste | bouton | derrière un clic | 390, 1440 |
| start | Was Stunden kostet — und eine Handlung hat | titre | derrière un clic | 390, 1440 |
| start | Vorschlag bestätigen (Fahrer, Fahrzeug, Treffpunkt) | bouton | derrière un clic | 390, 1440 |
| start | Vorschlag ablehnen | bouton | derrière un clic | 390, 1440 |
| start | Gruppe neu bilden nach Planänderung | bouton | derrière un clic | 390, 1440 |
| start | Tankbeleg prüfen | bouton | derrière un clic | 390, 1440 |
| start | Bereitstellung bestätigen | bouton | derrière un clic | 390, 1440 |
| start | Rückgabe buchen | bouton | derrière un clic | 390, 1440 |
| start | Entscheidung festhalten (Unterkunft oder Tankgeld) | bouton | derrière un clic | 390, 1440 |
| start | Nachtrag erfassen / einreichen | bouton | derrière un clic | 390, 1440 |
| start | Tankgeld-Anfrage entscheiden | bouton | derrière un clic | 390, 1440 |
| start | Fahrzeug zuordnen / entziehen | bouton | derrière un clic | 390, 1440 |
| start | Nachbestellen prüfen | bouton | derrière un clic | 390, 1440 |
| start | Mehrleistung bestätigen | bouton | derrière un clic | 390, 1440 |
| start | Belegung ändern | bouton | derrière un clic | 390, 1440 |
| start | Zuordnung freigeben / verwerfen | bouton | derrière un clic | 390, 1440 |
| start | Übergabe dokumentieren | bouton | derrière un clic | 390, 1440 |
| start | Material einem Einsatz zuordnen | bouton | derrière un clic | 390, 1440 |
| start | Machbarkeit prüfen und entscheiden | bouton | derrière un clic | 390, 1440 |
| start | Vertrag beenden / stornieren | bouton | derrière un clic | 390, 1440 |
| start | Aufgabe zuweisen | bouton | derrière un clic | 390, 1440 |
| start | An Lexoffice senden | bouton | derrière un clic | 390, 1440 |
| start | Schaden bearbeiten | bouton | derrière un clic | 390, 1440 |
| start | Soll je Funktion setzen | bouton | derrière un clic | 390, 1440 |
| start | LN freigeben | bouton | derrière un clic | 390, 1440 |
| start | Abschließen (geprüft) / Unzureichend | bouton | derrière un clic | 390, 1440 |
| start | Arbeitsunfall als bearbeitet markieren | bouton | derrière un clic | 390, 1440 |
| start | Befund abschließen | bouton | derrière un clic | 390, 1440 |
| start | Nachweis erneuern | bouton | derrière un clic | 390, 1440 |
| start | LN versenden (Vorschau, Senden) | bouton | derrière un clic | 390, 1440 |
| start | Fakt: Delegieren / Übernehmen | bouton | derrière un clic | 390, 1440 |
| start | Ziel anlegen | bouton | derrière un clic | 390, 1440 |
| start | Pauschale setzen / entfernen | bouton | derrière un clic | 390, 1440 |
| start | Mitarbeiter anlegen / ändern | bouton | derrière un clic | 390, 1440 |
| start | Rücklauf prüfen / Korrektur anfordern | bouton | derrière un clic | 390, 1440 |
| start | Organisation akzeptieren | bouton | derrière un clic | 390, 1440 |
| start | Rechnung bezahlt / offen markieren | bouton | derrière un clic | 390, 1440 |
| start | BG-Unfallanzeige erstattet | bouton | derrière un clic | 390, 1440 |
| start | Nachweis-Vorlage wählen | bouton | derrière un clic | 390, 1440 |
| start | AU-Bescheinigung hochladen | bouton | derrière un clic | 390, 1440 |
| start | Ist-Zeit „Freigeben“ | bouton | derrière un clic | 390, 1440 |
| start | Ersatz vorschlagen / Ersetzen | bouton | derrière un clic | 390, 1440 |
| start | Plan senden | bouton | derrière un clic | 390, 1440 |
| start | Nichtkonformität bewerten | bouton | derrière un clic | 390, 1440 |
| start | Wer trägt wie viel der Lücke | titre | derrière un clic | 390, 1440 |
| start | Krankmeldung bestätigen / ablehnen | bouton | derrière un clic | 390, 1440 |
| start | Genehmigten Vorschuss vom Lohn abziehen | bouton | derrière un clic | 390, 1440 |
| start | Wirksamkeit prüfen | bouton | derrière un clic | 390, 1440 |
| start | Anwesenheit qualifizieren | bouton | derrière un clic | 390, 1440 |
| start | Urlaubskonto prüfen | bouton | derrière un clic | 390, 1440 |
| start | Kasten durchgeführt | bouton | derrière un clic | 390, 1440 |
| start | Kontrolle vervollständigen | bouton | derrière un clic | 390, 1440 |
| start | Einweisung Pflicht setzen | bouton | derrière un clic | 390, 1440 |
| start | # offen | titre | derrière un clic | 390, 1440 |
| start | Wo die Stunden stehen: vom Auftrag bis zum Nachweis | titre | derrière un clic | 390, 1440 |
| start | Jeder Schritt im Vergleich zum Ziel | titre | derrière un clic | 390, 1440 |
| start | LN anmahnen und Unterschrift des Kunden einholen | titre | derrière un clic | 390, 1440 |
| start | Beauftragte Stunden je Projekt und Funktion | titre | derrière un clic | 390, 1440 |
| start | Zu den Projekten | bouton | derrière un clic | 390, 1440 |
| start | Fahrzeugbedarf der neuen Baustelle decken | bouton | derrière un clic | 390, 1440 |
| start | Leistungsnachweise: wo sie stehen | titre | derrière un clic | 390, 1440 |
| start | Zu den Leistungsnachweisen | bouton | derrière un clic | 390, 1440 |
| start | Noch ohne Leistungsnachweis — laut Prüfung | titre | derrière un clic | 390, 1440 |
| start | Nachbestellen · Rottenwarngerät (Übung) | bouton | derrière un clic | 390, 1440 |
| start | Woher die Zahlen kommen | titre | derrière un clic | 390, 1440 |
| start | Wie schnell es vorangeht | titre | derrière un clic | 390, 1440 |
| start | Zur Durchführung | bouton | derrière un clic | 390, 1440 |
| start | Geschätzter Stand, solange Zahlen fehlen | titre | derrière un clic | 390, 1440 |
| start | · fällige Schichten seit KW # | titre | derrière un clic | 390, 1440 |
| start | # Std. zu prüfen. | titre | derrière un clic | 390, 1440 |
| start | Frühere Woche | bouton | derrière un clic | 390, 1440 |
| start | Spätere Woche | bouton | derrière un clic | 390, 1440 |
| start | Tagesplan öffnen | bouton | derrière un clic | 390, 1440 |
| start | Heute im Einsatz | titre | derrière un clic | 390, 1440 |
| start | unbestätigt | bouton | derrière un clic | 390, 1440 |
| start | Kunde Zwei | bouton | derrière un clic | 390, 1440 |
| start | Kunde Eins | bouton | derrière un clic | 390, 1440 |
| start | Jetzt erledigen | titre | derrière un clic | 390, 1440 |
| start | Bestätigungen nachfassen | bouton | derrière un clic | 390, 1440 |
| start | abgelehnt | bouton | derrière un clic | 390, 1440 |
| start | Schichten bestätigt | bouton | derrière un clic | 390, 1440 |
| start | Leistungsnachweise einholen | bouton | derrière un clic | 390, 1440 |
| start | Anträge entscheiden | bouton | derrière un clic | 390, 1440 |
| start | Mitarbeiter-Nachrichten beantworten | bouton | derrière un clic | 390, 1440 |
| start | Deine Aufgaben | titre | derrière un clic | 390, 1440 |
| start | Heute auf den Baustellen | titre | derrière un clic | 390 |
| start | Baustelle | titre | derrière un clic | 390, 1440 |
| start | Vertagen | bouton | derrière un clic | 390, 1440 |
| start | Schichten prüfen | bouton | derrière un clic | 390, 1440 |
| start | In der Lage | bouton | derrière un clic | 390 |
| start | Heute | onglet | derrière un clic | 390, 1440 |
| start | Diese Woche | onglet | derrière un clic | 390, 1440 |
| start | Offen | bouton | derrière un clic | 390, 1440 |
| start | Tempo des Unternehmens | titre | derrière un clic | 390, 1440 |
| start | Das Soll geht herunter | titre | derrière un clic | 390, 1440 |
| start | Was der Monat gelehrt hat | titre | derrière un clic | 390, 1440 |
| start | Deine Ziele | titre | derrière un clic | 390, 1440 |
| start | Meine Ziele | titre | derrière un clic | 390, 1440 |
| start | # Abweichungen | titre | derrière un clic | 390, 1440 |
| start | Alle Ziele öffnen | bouton | derrière un clic | 390, 1440 |
| start | Danach | titre | derrière un clic | 390, 1440 |
| start | Deine Hebel | titre | derrière un clic | 390, 1440 |
| start | Urlaubsantrag genehmigen / ablehnen | bouton | derrière un clic | 390, 1440 |
| start | Vorschuss genehmigen / ablehnen | bouton | derrière un clic | 390, 1440 |
| start | Wochenkontingent freigeben | bouton | derrière un clic | 390, 1440 |
| start | Planungs-Strategie wählen | bouton | derrière un clic | 390, 1440 |
| start | Abweichende Abrechnung „Gesehen“ | bouton | derrière un clic | 390, 1440 |
| start | Rechte und Rollen setzen | bouton | derrière un clic | 390, 1440 |
| start | Aufgabe löschen (mit Grund) | bouton | derrière un clic | 390, 1440 |
| start | Wiederherstellen aus dem Papierkorb | bouton | derrière un clic | 390, 1440 |
| start | nicht möglich | bouton | derrière un clic | 1440 |
| start | Do #., #–# Uhr · Team # SAS + # SI | bouton | derrière un clic | 1440 |
| start | zu bestätigen | bouton | derrière un clic | 1440 |
| start | Vertretung vorschlagen | bouton | derrière un clic | 390, 1440 |
| start | Zu den Vorschlägen | bouton | derrière un clic | 390, 1440 |
| start | Abwesenheiten je KW | titre | derrière un clic | 390, 1440 |
| start | LV-Budget bis Projektende | titre | derrière un clic | 390, 1440 |
| start | Ketten | titre | derrière un clic | 390, 1440 |
| start | Ketten öffnen | bouton | derrière un clic | 390, 1440 |
| start | Fristen, die eine Kette brauchen | titre | derrière un clic | 390, 1440 |
| start | Erneuerung als Kette vorbereiten | bouton | derrière un clic | 390, 1440 |
| start | Ersatz als Kette vorbereiten | bouton | derrière un clic | 390, 1440 |
| start | Wartet auf dich | titre | derrière un clic | 390, 1440 |
| start | Quellen: # gelesen | bouton | derrière un clic | 390, 1440 |
| start | Festgestellt | bouton | derrière un clic | 390, 1440 |
| start | Prognose | bouton | derrière un clic | 390, 1440 |
| start | Umfang | bouton | derrière un clic | 390, 1440 |
| start | alle Baustellen | bouton | derrière un clic | 390, 1440 |
| start | # Std. noch zu klären | grand texte | derrière un clic | 390, 1440 |
| start | Offene Schichten | bouton | derrière un clic | 390, 1440 |
| start | Überfällige filtern | bouton | derrière un clic | 390, 1440 |
| start | Stornos finden | bouton | derrière un clic | 390, 1440 |
| start | Ursache prüfen | bouton | derrière un clic | 390, 1440 |
| start | Optionen vergleichen | bouton | derrière un clic | 390, 1440 |
| start | Fünf Fragen | titre | derrière un clic | 390, 1440 |
| start | Einsätze | titre | derrière un clic | 390, 1440 |
| start | Liste | bouton | derrière un clic | 390, 1440 |
| start | Karte | bouton | derrière un clic | 390, 1440 |
| start | Fr #., #–# Uhr · Team # BÜP + # SI | bouton | derrière un clic | 390, 1440 |
| start | Fr #., #–# Uhr · Team # SA + # SI + # HELFER | bouton | derrière un clic | 390, 1440 |
| start | Fr #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| start | Sa #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| start | So #., #–# Uhr · Team # SA + # SI | bouton | derrière un clic | 390, 1440 |
| start | fragil | titre | derrière un clic | 390, 1440 |
| start | bereit | titre | derrière un clic | 390, 1440 |
| start | Kennzahlen | titre | derrière un clic | 390, 1440 |
| start | Rückkehr und Kapazität | titre | derrière un clic | 390, 1440 |
| start | Zeitleiste | titre | derrière un clic | 390, 1440 |
| start | Experte | bouton | derrière un clic | 390, 1440 |
| start | Begriffe | bouton | derrière un clic | 390, 1440 |
| start | Alle acht Kennzahlen mit Zähler und Nenner | bouton | derrière un clic | 390, 1440 |
| start | Alle acht Kennzahlen | titre | derrière un clic | 390, 1440 |
| start | # Angaben vom Büro zu erfassen | grand texte | derrière un clic | 390, 1440 |
| start | # / # zu erfassen | bouton | derrière un clic | 390, 1440 |
| start | Führerschein-Klassen | bouton | derrière un clic | 390, 1440 |
| start | Fahrzeug-Typen | bouton | derrière un clic | 390, 1440 |
| start | Mindestbestand Material | bouton | derrière un clic | 390, 1440 |
| start | Mehr | bouton | derrière un clic | 390, 1440 |
| start | Vorschau, Dossiers, Josan | bouton | derrière un clic | 390, 1440 |
| start | Dieser Monat | onglet | derrière un clic | 390, 1440 |
| start | Ohne Datum | onglet | derrière un clic | 390, 1440 |
| start | Deine Dossiers | titre | derrière un clic | 390, 1440 |
| start | Aufgeschoben | bouton | derrière un clic | 390, 1440 |
| start | Erledigt | bouton | derrière un clic | 390, 1440 |
| start | Die sieben Dimensionen | titre | derrière un clic | 390, 1440 |
| start | Zur Fiche | bouton | derrière un clic | 390, 1440 |
| start | Prozentwerte zusammen | titre | derrière un clic | 390, 1440 |
| start | Disposition | bouton | derrière un clic | 390, 1440 |
| start | Personal | bouton | derrière un clic | 390, 1440 |
| start | Bedrohte Stunden, jede nur einmal | titre | derrière un clic | 390, 1440 |
| start | Reserve, Änderungslast, Anschaffung | titre | derrière un clic | 390, 1440 |
| start | Gewinn je Maßnahme, neu gerechnet | titre | derrière un clic | 390, 1440 |
| start | Art jedes Werts | titre | derrière un clic | 390, 1440 |
| start | Deine Aufträge an Josan | titre | derrière un clic | 390, 1440 |
| start | Wie belastbar ist jeder Wert? | titre | derrière un clic | 390, 1440 |
| ueberwachung | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |

## Z0 · Mein digitaler Zwilling

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| mein_zwilling › Planspiel | Planspiel | onglet entier | parti ou autre mot | 390, 1440 |
| mein_zwilling | Mein Zwilling | onglet | parti ou autre mot | 390, 1440 |
| mein_zwilling | Planspiel | onglet | parti ou autre mot | 390, 1440 |
| mein_zwilling | Deine Schritte nach Profil | titre | parti ou autre mot | 390, 1440 |
| mein_zwilling | Abläufe zeigen | bouton | parti ou autre mot | 390, 1440 |
| mein_zwilling | Profile zeigen | bouton | parti ou autre mot | 390, 1440 |
| mein_zwilling | Einsatz entscheiden | bouton | parti ou autre mot | 390, 1440 |
| mein_zwilling | Heute nichts für dich | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Signale | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Wo werde ich gebraucht? | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | Heute keine eigenen Schritte oder Aufträge offen | grand texte | derrière un clic | 390, 1440 |
| mein_zwilling | Keine eigene Aufgabe offen | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Vertretung | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Zwilling-Steuerung | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Regler öffnen | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | Heute zuerst | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Offen | titre | derrière un clic | 390, 1440 |
| mein_zwilling | # eigene Schritte heute offen | grand texte | derrière un clic | 390, 1440 |
| mein_zwilling | Meine Aufgaben öffnen | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | # eigene Aufgaben offen | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Meine Aufgaben heute | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Im Blick behalten | titre | derrière un clic | 390, 1440 |
| mein_zwilling | Quellen | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | gelesen | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | nicht gelesen | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | Für mein Profil | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | Alle | bouton | derrière un clic | 390, 1440 |
| mein_zwilling | Neu lesen | bouton | derrière un clic | 390, 1440 |

## Z1 · Leitwerk

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| berichte | Zu „Digitaler Zwilling“ | bouton | parti ou autre mot | 390, 1440 |
| berichte | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| tagesberichte_team | Seit deinem letzten Besuch | titre | plus bas (3581 → 10746) | 390, 1440 |
| tagesberichte_team | Abgegeben | titre | plus bas (4281 → 11445) | 390, 1440 |
| tagesberichte_team | Noch nicht abgegeben | titre | plus bas (4315 → 11480) | 390, 1440 |
| tagesberichte_team | Dez | colonne | plus bas (4674 → 8758) | 1440 |
| tagesberichte_team | Erfasst | colonne | plus bas (4706 → 8790) | 1440 |
| tagesberichte_team | Soll | colonne | plus bas (4706 → 8790) | 1440 |
| tagesberichte_team | Offen | colonne | plus bas (4706 → 8790) | 1440 |
| tagesberichte_team | Quote | colonne | plus bas (4706 → 8790) | 1440 |
| tagesberichte_team | # von # Berichtstagen erfasst | grand texte | plus bas (5205 → 12369) | 390, 1440 |
| tagesberichte_team | Fällige Berichte | bouton | plus bas (5259 → 12424) | 390, 1440 |
| tagesberichte_team | Erfassungsquote | bouton | plus bas (5431 → 12595) | 390, 1440 |
| tagesberichte_team | fehlende Einträge bis heute · davon # fällig, # heute noch möglich | bouton | plus bas (5527 → 12692) | 390, 1440 |
| tagesberichte_team | # von # Soll-Tagen | bouton | plus bas (5548 → 12712) | 390, 1440 |
| tagesberichte_team | Gesamtstunden | bouton | plus bas (5649 → 12813) | 390, 1440 |
| tagesberichte_team | Ø Std./Tag | bouton | plus bas (5649 → 12813) | 390, 1440 |
| tagesberichte_team | an # Tagen mit Zeit · ohne die # offenen Tage | bouton | plus bas (5745 → 12910) | 390, 1440 |
| tagesberichte_team | je Tag mit Zeit | bouton | plus bas (5745 → 12910) | 390, 1440 |
| tagesberichte_team | Mitarbeiter | bouton | plus bas (5844 → 13008) | 390, 1440 |
| tagesberichte_team | erfasste Tage | bouton | plus bas (5844 → 13008) | 390, 1440 |
| tagesberichte_team | Soll bis heute | bouton | plus bas (5914 → 13078) | 390, 1440 |
| tagesberichte_team | Einsatztage | bouton | plus bas (5914 → 13078) | 390, 1440 |
| tagesberichte_team | ohne Zeit | bouton | plus bas (5984 → 13148) | 390, 1440 |
| tagesberichte_team | nachgetragen | bouton | plus bas (5984 → 13148) | 390, 1440 |
| tagesberichte_team | # Funktionen | bouton | plus bas (6154 → 13319) | 390, 1440 |
| tagesberichte_team | Noch nie erfasst | bouton | plus bas (6219 → 13384) | 390, 1440 |
| tagesberichte_team | # Funktion | bouton | plus bas (6481 → 13645) | 390, 1440 |
| tagesberichte_team | # von # erfasst | bouton | plus bas (8252 → 15417) | 390 |
| tagesberichte_team | offen | bouton | plus bas (8253 → 15418) | 390 |
| todos › Liste | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| todos › Mein Arbeitstag | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| todos | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| todosall › 📅 Kalender | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| todosall | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |
| ziele | # offen | grand texte | sur une autre page (abwesenheiten, durchfuehrung, fuel) | 390, 1440 |

## Z2 · Wirtschaft, Rentabilität, Statistik

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| bilanz | Berechne … | bouton | parti ou autre mot | 390, 1440 |
| finanzen | Einnahmen | colonne | parti ou autre mot | 390, 1440 |
| finanzen | ERLÖS JE BAUSTELLE · DEZEMBER # | grand texte | parti ou autre mot | 390 |
| finanzen › Rentabilität | Einnahmen | colonne | parti ou autre mot | 390, 1440 |
| finanzen › Überblick | Einnahmen je Woche | grand texte | parti ou autre mot | 390 |
| finanzen › Bericht | Leistungsnachweise je KW | bouton | parti ou autre mot | 1440 |
| finanzen › Bericht | Auftrag & Machbarkeit | bouton | parti ou autre mot | 1440 |
| finanzen › Zeit & Trend | Leistungsnachweise je KW | bouton | parti ou autre mot | 1440 |
| finanzen › Zeit & Trend | Auftrag & Machbarkeit | bouton | parti ou autre mot | 1440 |
| finanzen › Rentabilität | Leistungsnachweise je KW | bouton | parti ou autre mot | 1440 |
| finanzen › Bericht | Mängel & Maßnahmen | bouton | parti ou autre mot | 1440 |
| finanzen › Rentabilität | Auftrag & Machbarkeit | bouton | parti ou autre mot | 1440 |
| finanzen › Stammdaten | Leistungsnachweise je KW | bouton | parti ou autre mot | 1440 |
| finanzen › Stammdaten | Auftrag & Machbarkeit | bouton | parti ou autre mot | 1440 |
| finanzen › Zeit & Trend | Mängel & Maßnahmen | bouton | parti ou autre mot | 1440 |
| finanzen › Überblick | Leistungsnachweise je KW | bouton | parti ou autre mot | 1440 |
| finanzen › Rentabilität | Mängel & Maßnahmen | bouton | parti ou autre mot | 1440 |
| finanzen › Überblick | Auftrag & Machbarkeit | bouton | parti ou autre mot | 1440 |
| finanzen › Stammdaten | Mängel & Maßnahmen | bouton | parti ou autre mot | 1440 |
| finanzen › Überblick | Mängel & Maßnahmen | bouton | parti ou autre mot | 1440 |
| finanzen › Bericht | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 1440 |
| finanzen › Bericht | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 1440 |
| finanzen › Bericht | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| finanzen › Zeit & Trend | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 1440 |
| finanzen › Zeit & Trend | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 1440 |
| finanzen › Zeit & Trend | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| finanzen › Rentabilität | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 1440 |
| finanzen › Bericht | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| finanzen › Rentabilität | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 1440 |
| finanzen › Bericht | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| finanzen › Bericht | Lektionen | bouton | sur une autre page (fzzuord, plan) | 1440 |
| finanzen › Rentabilität | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| finanzen › Stammdaten | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 1440 |
| finanzen › Stammdaten | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 1440 |
| finanzen › Zeit & Trend | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| finanzen › Stammdaten | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| finanzen › Bericht | kompass | bouton | sur une autre page (antr, fuel, fzzuord) | 1440 |
| finanzen › Zeit & Trend | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| finanzen › Zeit & Trend | Lektionen | bouton | sur une autre page (fzzuord, plan) | 1440 |
| finanzen › Rentabilität | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| finanzen › Überblick | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 1440 |
| finanzen › Rentabilität | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| finanzen › Rentabilität | Lektionen | bouton | sur une autre page (fzzuord, plan) | 1440 |
| finanzen › Überblick | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 1440 |
| finanzen › Zeit & Trend | kompass | bouton | sur une autre page (antr, fuel, fzzuord) | 1440 |
| finanzen › Stammdaten | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| finanzen › Überblick | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| finanzen › Stammdaten | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| finanzen › Stammdaten | Lektionen | bouton | sur une autre page (fzzuord, plan) | 1440 |
| finanzen › Rentabilität | kompass | bouton | sur une autre page (antr, fuel, fzzuord) | 1440 |
| finanzen › Stammdaten | kompass | bouton | sur une autre page (antr, fuel, fzzuord) | 1440 |
| finanzen › Überblick | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| finanzen › Überblick | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| finanzen › Überblick | Lektionen | bouton | sur une autre page (fzzuord, plan) | 1440 |
| finanzen › Überblick | kompass | bouton | sur une autre page (antr, fuel, fzzuord) | 1440 |
| finanzen › Überblick | # Std. | grand texte | plus bas (2486 → 4527) | 390 |
| rentab | Ergebnis | colonne | sur une autre page (defizit, mein_zwilling, plan) | 390, 1440 |
| rentab | Prognose | colonne | sur une autre page (fuel, gfcockpit, lage) | 390, 1440 |
| rentab › Quartal | Ergebnis | colonne | sur une autre page (defizit, mein_zwilling, plan) | 390, 1440 |
| rentab › Quartal | Prognose | colonne | sur une autre page (fuel, gfcockpit, lage) | 390, 1440 |
| rentab | Gewinn | colonne | derrière un clic | 390, 1440 |
| rentab | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| rentab | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| rentab › Quartal | Woche | bouton | plus bas (1824 → 6225) | 390, 1440 |
| rentab › Quartal | Gewinn | colonne | plus bas (6730 → 12939) | 390 |
| statzuord | Zurücksetzen | bouton | plus bas (1993 → 3849) | 1440 |

## Z3 · Fuhrpark

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| fzfuehrerschein | FÜHRERSCHEIN-DATENBANK | grand texte | parti ou autre mot | 390 |
| fzkosten | Kosten je Fahrzeug: # € gemessen, # € vorhergesagt | titre | parti ou autre mot | 390, 1440 |
| fzliste | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| fzliste | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| fzzuord › Wochenrückblick | FÜHRERSCHEIN-DATENBANK | grand texte | parti ou autre mot | 390 |
| fzzuord › Wochenrückblick | Leistungsnachweise je KW | bouton | parti ou autre mot | 390, 1440 |
| fzzuord › Wochenrückblick | Auftrag & Machbarkeit | bouton | parti ou autre mot | 390, 1440 |
| fzzuord › Wochenrückblick | Mängel & Maßnahmen | bouton | parti ou autre mot | 390, 1440 |
| fzzuord | FÜHRERSCHEIN-DATENBANK | grand texte | parti ou autre mot | 390 |
| fzzuord › Wochenrückblick | nicht gelesen | bouton | sur une autre page (entscheidungen, gfcockpit, lage) | 390, 1440 |
| fzzuord › Wochenrückblick | Personen | bouton | sur une autre page (durchfuehrung, lohnauto, plan) | 390, 1440 |
| fzzuord › Wochenrückblick | kette | bouton | sur une autre page (lage, ln, start) | 1440 |
| fzzuord › Wochenrückblick | radar | bouton | sur une autre page (abweichungen, fahrgemeinschaft, lage) | 1440 |
| fzzuord › Wochenrückblick | erfahrung | bouton | sur une autre page (lage, lohnauto, start) | 1440 |
| fzzuord | Fahrzeug benötigt | bouton | derrière un clic | 390, 1440 |
| fzzuord › Wochenrückblick | kompass | bouton | plus bas (5531 → 10321) | 1440 |

## Z4 · Material, PSA

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| material | Postfach anzeigen | bouton | parti ou autre mot | 390 |
| material | Tag · Datum | colonne | derrière un clic | 390 |
| material | Menge | colonne | derrière un clic | 390 |
| material | Box | colonne | derrière un clic | 390 |
| material | Status | colonne | derrière un clic | 390 |
| material | Standort | colonne | derrière un clic | 390 |
| material | An das Team (# MA) … | champ | derrière un clic | 390 |
| material | Bestand unter Mindestmenge — nachbestellen | bouton | derrière un clic | 390, 1440 |
| material | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| material | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| material | Ausgabe · Rückgabe | bouton | plus bas (361 → 1325) | 390 |

## Z5 · Personal, Nachweise

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| dokumente › 100 SI 5 | # SI # | onglet entier | parti ou autre mot | 390 |
| dokumente › 150 SA 5 | # SA # | onglet entier | parti ou autre mot | 390 |
| dokumente › 175 SA W 4 | # SA W # | onglet entier | parti ou autre mot | 390 |
| dokumente › 225 ARB W 4 | # ARB W # | onglet entier | parti ou autre mot | 390 |
| dokumente › 250 BAE 2 | # BAE # | onglet entier | parti ou autre mot | 390 |
| dokumente › 275 MO LF 4 | # MO LF # | onglet entier | parti ou autre mot | 390 |
| dokumente › 300 SAS 3 | # SAS # | onglet entier | parti ou autre mot | 390 |
| dokumente › 325 BÜP 5 | # BÜP # | onglet entier | parti ou autre mot | 390 |
| dokumente › 350 HBÜP 4 | # HBÜP # | onglet entier | parti ou autre mot | 390 |
| dokumente › 375 HIB 4 | # HIB # | onglet entier | parti ou autre mot | 390 |
| dokumente › 400 ATWS BED 4 | # ATWS BED # | onglet entier | parti ou autre mot | 390 |
| dokumente › 425 WS HFE 4 | # WS HFE # | onglet entier | parti ou autre mot | 390 |
| dokumente | LÄUFT DEMNÄCHST AB | grand texte | parti ou autre mot | 390 |
| dokumente | Erneut laden | bouton | derrière un clic | 390, 1440 |
| dokumente | Pflicht nicht gedeckt vor dem Einsatz | bouton | derrière un clic | 390, 1440 |
| dokumente | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| dokumente | Büro fehlt | bouton | derrière un clic | 390, 1440 |
| dokumente | Dokumenttyp | colonne | derrière un clic | 390 |
| dokumente | Kategorie | colonne | derrière un clic | 390 |
| dokumente | Warnung (Tage vor Ablauf) | colonne | derrière un clic | 390 |
| dokumente | Pflicht (sperrt alles) | colonne | derrière un clic | 390 |
| dokumente | ⚠ Pflicht | bouton | derrière un clic | 390 |
| dokumente | HELFER | onglet | derrière un clic | 390 |
| dokumente | ARB W | onglet | derrière un clic | 390 |
| dokumente | BAE | onglet | derrière un clic | 390 |
| dokumente | SAS | onglet | derrière un clic | 390 |
| dokumente | BÜP | onglet | derrière un clic | 390 |
| dokumente | HBÜP | onglet | derrière un clic | 390 |
| dokumente | HIB | onglet | derrière un clic | 390 |
| dokumente | ATWS BED | onglet | derrière un clic | 390 |
| dokumente | WS HFE | onglet | derrière un clic | 390 |
| dokumente | Für | colonne | derrière un clic | 390 |
| dokumente | nicht verlangt | bouton | derrière un clic | 390 |
| dokumente | sperrt (abgelaufen / ungeprüft) | bouton | derrière un clic | 390 |

## S2 · Unterkunft, Fahrgemeinschaft

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| fahrgemeinschaft | Fahrgemeinschaft: nicht gelesen | grand texte | parti ou autre mot | 390, 1440 |
| fahrgemeinschaft | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| fahrgemeinschaft | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| fahrgemeinschaft | Was wäre wenn? — im Planungsassistenten | bouton | derrière un clic | 390, 1440 |
| fahrgemeinschaft › Statistik | Woche | bouton | plus bas (318 → 3237) | 390 |
| fahrgemeinschaft › Nicht optimiert | Was wäre wenn? | bouton | plus bas (1028 → 2123) | 1440 |
| fahrgemeinschaft › Probleme (2) | Was wäre wenn? | bouton | plus bas (1047 → 2033) | 390 |
| fahrgemeinschaft › Nicht optimiert | Baustelle fällt aus | bouton | plus bas (1128 → 2223) | 1440 |
| fahrgemeinschaft › Nicht optimiert | Personal fällt aus | bouton | plus bas (1128 → 2223) | 1440 |
| fahrgemeinschaft › Probleme (2) | Baustelle fällt aus | bouton | plus bas (1175 → 2161) | 390 |
| fahrgemeinschaft › Probleme (2) | Personal fällt aus | bouton | plus bas (1175 → 2161) | 390 |
| fahrgemeinschaft › Nicht optimiert | Was wäre wenn? — im Planungsassistenten | bouton | plus bas (1293 → 2448) | 1440 |
| unterkunft › 🏠 Unterkünfte | auszieht heute | bouton | parti ou autre mot | 390 |
| unterkunft | Alle # im Bedarf öffnen → | bouton | sur une autre page (unterkunft) | 390 |
| unterkunft › 🛏 Bedarf | Alle # im Bedarf öffnen → | bouton | sur une autre page (unterkunft) | 390 |
| unterkunft › 📥 Postfach | Alle # im Bedarf öffnen → | bouton | sur une autre page (unterkunft) | 390 |
| unterkunft › 🛏 Bedarf | Suche | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Nächte | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Personen | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Betten | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Kosten | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | € pro Nacht | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | € pro Person | colonne | derrière un clic | 390 |
| unterkunft | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
| unterkunft | Personal fällt aus | bouton | derrière un clic | 390, 1440 |
| unterkunft | Was wäre wenn? — im Planungsassistenten | bouton | derrière un clic | 390, 1440 |
| unterkunft › 📄 Verträge & Zahlungen | Plan-Nächte | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Prognose | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Ist-Nächte | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Ist | colonne | derrière un clic | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Abweichung | colonne | derrière un clic | 390 |
| unterkunft › 🏗 Baustellen | offen | grand texte | dans un autre onglet (erster Reiter) | 390 |
| unterkunft › 📄 Verträge & Zahlungen | offen | grand texte | dans un autre onglet (erster Reiter) | 390 |
| unterkunft › 📍 Baustellen-Adressen | offen | grand texte | dans un autre onglet (erster Reiter) | 390 |
| unterkunft › 📥 Postfach | offen | grand texte | dans un autre onglet (erster Reiter) | 390 |
| unterkunft › 📊 Übersicht | Woche | bouton | plus bas (260 → 4347) | 390 |
| unterkunft › 🏠 Unterkünfte | Woche | bouton | plus bas (260 → 4066) | 390 |
| unterkunft › 🏗 Baustellen | Woche | bouton | plus bas (260 → 3649) | 390 |
| unterkunft › 📄 Verträge & Zahlungen | Woche | bouton | plus bas (260 → 5604) | 390 |
| unterkunft › 📍 Baustellen-Adressen | Woche | bouton | plus bas (260 → 2835) | 390 |
| unterkunft › 🛏 Bedarf | Woche | bouton | plus bas (260 → 5007) | 390 |
| unterkunft › 📥 Postfach | Woche | bouton | plus bas (260 → 6177) | 390 |
| unterkunft › 📊 Übersicht | offen | grand texte | plus bas (348 → 1798) | 390 |
| unterkunft › 🏠 Unterkünfte | offen | grand texte | plus bas (348 → 1845) | 390 |
| unterkunft | offen | grand texte | plus bas (1354 → 4774) | 390 |
| unterkunft › 📥 Postfach | Unterkunft-Postfach | grand texte | plus bas (1354 → 4065) | 390 |
| unterkunft › 📥 Postfach | Zu erledigen | onglet | plus bas (1437 → 4141) | 390 |
| unterkunft › 📥 Postfach | Nach Zeitraum | onglet | plus bas (1437 → 4141) | 390 |
| unterkunft › 📥 Postfach | GEMELDETE PROBLEME | grand texte | plus bas (1629 → 4316) | 390 |
| unterkunft › 📥 Postfach | # bezahlte Nächte ohne Schicht in den nächsten # Tagen | titre | plus bas (1981 → 4736) | 390 |
| unterkunft › 📥 Postfach | Haus Übungsblick öffnen | bouton | plus bas (2091 → 4845) | 390 |

## MA-1, 2, 3, MA-TELEFON · App Mitarbeiter

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| ma/chat | Ich bin da | bouton | parti ou autre mot | 390 |
| ma/chat | Direkt an die Abteilung | bouton | parti ou autre mot | 390 |
| ma/heute | Fahrgemeinschaft: Ich komme? | bouton | parti ou autre mot | 390 |
| ma/heute | bis heute Abend | bouton | parti ou autre mot | 390 |
| ma/heute | Ich bin vor Ort | bouton | sur une autre page (ma/antr) | 390 |
| ma/heute | Mein digitaler Zwilling | titre | plus bas (513 → 2157) | 390 |
| ma/heute | Alles ansehen | bouton | plus bas (915 → 2553) | 390 |
| ma/material | Alles im Blick. | titre | parti ou autre mot | 390 |
| ma/material | Alles sauber zurück. | titre | parti ou autre mot | 390 |
| ma/profil | Ersteinrichtung ansehen (erste Anmeldung) | bouton | parti ou autre mot | 390 |
| ma/stunden | Netto je Woche | titre | plus bas (508 → 1653) | 390 |
| ma/tank | dann tanken. | titre | parti ou autre mot | 390 |

**Relu à la main par MA-TELEFON (Team, Chat, Profil)**
| Page | Élément | Avant | Aujourd'hui | Remis |
|---|---|---|---|---|
| ma/chat | Ich bin da | bouton de la carte du jour | toujours là ; dit « Vor Ort gemeldet » quand la personne est déjà annoncée | rien à faire |
| ma/chat | Direkt an die Abteilung | même phrase sous chaque Abteilung | à quoi sert chaque Abteilung | rien à faire |
| ma/profil | Ersteinrichtung ansehen (erste Anmeldung) | bas du Profil | renommé le 23.12. | c4/ma-tutorial-zurueck-1224 @ 5661b96ba88 |
| menu du portrait | Tutorial | sous « Profil » | caché le 23.12. | c4/ma-tutorial-zurueck-1224 @ 5661b96ba88 |

## S2, ABNAHME-2 · Stammdaten, Dateien, Konten

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| speicher | Alle empfangenen Uploads löschen | bouton | parti ou autre mot | 390, 1440 |
| speicher | App-Cache leeren & neu laden | bouton | parti ou autre mot | 390, 1440 |
| stamm | Standard: eine unvollständige Akte hält den Betrieb nicht an; nur ein abgelaufener Nachweis sperrt. | champ | parti ou autre mot | 390, 1440 |
| stamm | Ausgetretene zeigen | champ | derrière un clic | 390 |
| stamm | Gelöschte anzeigen | champ | derrière un clic | 390 |
| stamm | Baustellen-Mitarbeiter wählen … | bouton | derrière un clic | 390 |
| stamm | Funktion | colonne | derrière un clic | 390 |
| stamm | Austritt | colonne | derrière un clic | 390 |
| stamm | Konditionen | colonne | derrière un clic | 390 |
| stamm | Soll | colonne | derrière un clic | 390 |
| stamm | Arbeitstage | colonne | derrière un clic | 390 |
| stamm | Bearbeiten | bouton | derrière un clic | 390 |
| stamm | Excel exportieren | bouton | derrière un clic | 390 |
| stamm | Excel importieren | bouton | derrière un clic | 390 |
| stamm | ☁ SharePoint importieren | bouton | derrière un clic | 390 |
| stamm | 🗑 Einsatzplanung entfernen | bouton | derrière un clic | 390 |
| stamm | Verbrauch l/# km | champ | derrière un clic | 390, 1440 |
| stamm | Wird im Modul Kraftstoff geändert (Auswertung › Woche) | champ | derrière un clic | 390, 1440 |
| stamm | Verbrauch Bus l/# km | champ | derrière un clic | 390, 1440 |
| stamm | Kraftstoffpreis €/l | champ | derrière un clic | 390, 1440 |
| stamm | → Kraftstoff | bouton | derrière un clic | 390, 1440 |
| stamm | Telefon Chefin (WhatsApp-Berichte) | champ | derrière un clic | 390, 1440 |
| stamm | Ziel-Stunden/Woche (Auslastung) | champ | derrière un clic | 390, 1440 |
| stamm | Facebook | champ | derrière un clic | 390, 1440 |
| stamm | https://facebook.com/… | champ | derrière un clic | 390, 1440 |
| stamm | Instagram | champ | derrière un clic | 390, 1440 |
| stamm | https://instagram.com/… | champ | derrière un clic | 390, 1440 |
| stamm | TikTok | champ | derrière un clic | 390, 1440 |
| stamm | https://tiktok.com/@… | champ | derrière un clic | 390, 1440 |
| stamm | Zu den Konditionen | bouton | derrière un clic | 390, 1440 |
| stamm | Stufe hinzufügen | bouton | derrière un clic | 390, 1440 |
| stamm | Standard | bouton | derrière un clic | 390 |
| stamm | Code | colonne | derrière un clic | 390, 1440 |
| stamm | Kürzel | colonne | derrière un clic | 390, 1440 |
| stamm | Bezeichnung | colonne | derrière un clic | 390, 1440 |
| stamm | Herkunft | colonne | derrière un clic | 390, 1440 |
| stamm | Funktion hinzufügen | bouton | derrière un clic | 390 |
| stamm | Erste Funktion (zählt für den Lohn) | colonne | derrière un clic | 390 |
| stamm | Zweite Funktion | colonne | derrière un clic | 390 |
| stamm | Im Menü | colonne | derrière un clic | 390 |
| stamm | # BAE | bouton | derrière un clic | 390 |
| stamm | # SAS | bouton | derrière un clic | 390 |
| stamm | # HIB | bouton | derrière un clic | 390 |
| stamm | # ATWS BED | bouton | derrière un clic | 390 |
| stamm | # HELFER | bouton | derrière un clic | 390 |
| stamm | Paar hinzufügen | bouton | derrière un clic | 390 |
| stamm | Aktiv | colonne | derrière un clic | 390 |
| stamm | Gültig ab | colonne | derrière un clic | 390 |
| stamm | Kombination hinzufügen | bouton | derrière un clic | 390 |
| stamm | Info | bouton | derrière un clic | 390 |
| stamm | DB Bahnbau | bouton | derrière un clic | 390 |
| stamm | Leonhard Weiss | bouton | derrière un clic | 390 |
| stamm | Sonstige | bouton | derrière un clic | 390 |
| stamm | Spitzke | bouton | derrière un clic | 390 |
| stamm | zu ergänzen | bouton | derrière un clic | 390 |
| stamm | FSG | bouton | derrière un clic | 390 |
| stamm | FSG — Tagesnachweis/-Protokoll Personal (FSG GmbH) | bouton | derrière un clic | 390 |
| stamm | Fwd | bouton | derrière un clic | 390 |
| stamm | FWD — Tagesnachweis/-Protokoll Personal | bouton | derrière un clic | 390 |
| stamm | InfraGo | bouton | derrière un clic | 390 |
| stamm | InfraGO — Leistungsnachweis | bouton | derrière un clic | 390 |
| stamm | Neuer Kunde | champ | derrière un clic | 390 |
| stamm | Name des Auftraggebers | champ | derrière un clic | 390 |
| stamm | Anlegen | bouton | derrière un clic | 390 |
| stamm | Straße Nr. | colonne | derrière un clic | 390 |
| stamm | PLZ | colonne | derrière un clic | 390 |
| stamm | Ort | colonne | derrière un clic | 390 |
| stamm | Land | colonne | derrière un clic | 390 |
| stamm | Bundesland | colonne | derrière un clic | 390 |
| stamm | Prüfung | colonne | derrière un clic | 390 |
| stamm | Einsätze | colonne | derrière un clic | 390 |
| stamm | Archiv | colonne | derrière un clic | 390 |
| stamm | prüfen | bouton | derrière un clic | 390 |
| stamm | 🗄 Archivieren | bouton | derrière un clic | 390 |
| stamm | Nur abgelaufene Nachweise sperren | champ | derrière un clic | 390 |
| stamm | Fehlende UND abgelaufene Nachweise sperren | champ | derrière un clic | 390 |
| stamm | Streng: ohne hinterlegten Nachweis keine Planung. Sperrt sofort alle Mitarbeiter mit unvollständiger Akte. | champ | derrière un clic | 390 |
| stamm | Vorschau: Horizont in Tagen | champ | derrière un clic | 390 |
| stamm | Wird geprüft, wenn das Feld verlassen wird | champ | derrière un clic | 390 |
| stamm | Geringfügig | colonne | derrière un clic | 390 |
| stamm | Teilzeit | colonne | derrière un clic | 390 |
| stamm | Werkstudent | colonne | derrière un clic | 390 |
| stamm | Vollzeit | colonne | derrière un clic | 390 |
| stamm | # h (SAKRA) | colonne | derrière un clic | 390 |
| stamm | # h · ohne Zuschläge | colonne | derrière un clic | 390 |
| stamm | # h · mit Zuschlägen und VMA | colonne | derrière un clic | 390 |
| stamm | — Mitarbeiter wählen — | bouton | derrière un clic | 390 |
| stamm | h/Woche | champ | derrière un clic | 390 |
| stamm | Übernehmen | bouton | derrière un clic | 390 |
| stamm | Heute (h/Woche) | colonne | derrière un clic | 390 |
| stamm | Quelle | colonne | derrière un clic | 390 |
| stamm | Verlauf (gültig ab) | colonne | derrière un clic | 390 |
| stamm | Neu eintragen | colonne | derrière un clic | 390 |
| stamm | DATEV-PNr. übernehmen | bouton | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Gleisbereich nur mit Freigabe betreten
Ständiger Sichtkontakt zur Rotte
Warnsignal rechtzeitig, deutlich, wied | champ | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Sicherungsplan vor Schichtbeginn prüfen
Einweisung aller Kräfte dokumentieren
Kommunikationskette testen
Siche | champ | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Sicherungsplan prüfen
Wetterlage laufend beobachten
Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit eins | champ | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Nur im gesicherten Bereich arbeiten
Werkzeuge sichern
Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit ei | champ | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon | champ | derrière un clic | 390 |
| stamm | Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden
# ‰ — kein Alkohol, keine Drogen
A | champ | derrière un clic | 390 |
| stamm | Demo-Modus starten | bouton | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Aus | bouton | derrière un clic | 390 |
| stamm | Schaltantrag nur bei der zuständigen Zentralschaltstelle stellen
Erst nach Rückmeldung „ausgeschaltet und geer | champ | derrière un clic | 390 |
| stamm | Toleranz über Vertrag (%) | champ | derrière un clic | 390 |
| stamm | Speichern | bouton | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Vertrag | bouton | derrière un clic | 390 |
| stamm | Woche | bouton | derrière un clic | 390 |
| stamm | Monat | bouton | derrière un clic | 390 |
| stamm | Woche und Monat | bouton | derrière un clic | 390 |
| stamm | BÜ erst nach Bestätigung sichern
Straßenverkehr durchgehend im Blick
Technikausfall sofort melden
Sicherheit g | champ | derrière un clic | 390 |
| stamm | Woche anzeigen | bouton | derrière un clic | 390 |
| stamm | Warnkleidung EN ISO # Kl. #
S#-Sicherheitsschuhe
Ausweis / Qualifikationsnachweis
Wasser & geladenes Telefon
S | champ | derrière un clic | 390 |
| stamm | Anweisungen der Aufsicht strikt folgen
Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und me | champ | derrière un clic | 390 |

## ABNAHME-3 · Quality, Audit

| Page | Élément | Sorte | Aujourd'hui | Largeur |
|---|---|---|---|---|
| abweichungen | Neue Abweichung — bewerten | bouton | derrière un clic | 390, 1440 |
| qmcockpit | Büro fehlt | bouton | derrière un clic | 390, 1440 |
| qmcockpit | Baustelle fällt aus | bouton | derrière un clic | 390, 1440 |
