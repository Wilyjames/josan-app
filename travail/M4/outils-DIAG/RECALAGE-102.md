# RECALAGE DES CITATIONS — LES 102 QUE L'OUTIL REFUSE DE TRANCHER

DIAG (fenêtre M4), 14.11.2026. Mesure sur la tête 41 `7b3ddd1fdf`, outil maison
`scripts/v10/lauf4/recalage-par-motif.mjs` sans `--ecrire`, 603 fiches lues :
**101 citations repointées** (un seul emplacement possible dans le corps de leur porte) et
**102 refusées**, listées ici. Aucune n'est forcée, aucune n'est devinée.

## CE QUE DIT LA MESURE DES 101 (répétition à blanc, rien de commis)
Clause ⑦ rejouée à l'identique sur les gestes rendus EN MÉMOIRE (le générateur de jours reste
arrêté par les fiches étrangères encore absentes, donc les fichiers de jour ne peuvent pas servir
de preuve) : **124 citations en échec avant, 48 après** — 76 fermées, 0 nouvelle(s).
L'outil relancé sur son propre résultat : « 603 fiches · 0 a repointer · 98 a trancher ».

## POURQUOI L'OUTIL REFUSE
Il cherche le motif de la fiche dans le corps de SA porte, et ne tranche que s'il n'y a qu'un seul
emplacement possible. Le repli « une seule occurrence dans tout le fichier » a été essayé puis
retiré par la maison : il proposait des sauts en arrière (une porte de la ligne 1618 renvoyée à 773)
parce que le motif vivait dans une aide partagée, hors de la porte. Une citation repointée hors de
sa porte serait un mensonge écrit, pas une réparation.

## A · LE MOTIF A DISPARU DU FICHIER (2) — la citation ne dit plus rien de vrai
Ni dans la porte, ni ailleurs dans le fichier : le texte de l'instrument a changé, ou il a déménagé.
Ce sont les seules de la liste où la FICHE elle-même doit être réécrite (motif ET quelle).

- `backup.adminProtokolleLoeschen` · src/lib/backup.js:1360 · « effacement refusé : les tranches d » — 0 dans sa porte, 0 dans le fichier
- `verwaltungRepository.dokumentAnfordern` · src/lib/torwache.js:78 · « Keine Berechtigung: Rolle „Einsatz » — 0 dans sa porte, 0 dans le fichier

## B · LE MOTIF VIT HORS DU CORPS DE LA PORTE (42)
Le texte existe dans le fichier, mais pas entre la déclaration de la porte et la suivante : une aide
partagée, une table de messages, une garde commune. Trancher veut dire choisir : citer l'aide (et
assumer que la citation sorte de la porte) ou citer la ligne de la porte qui l'appelle.

- `bestaetigungRepository.zuruecknehmen` · src/modules/bestaetigung/repository.js:443 · « Grund ist Pflicht » — 0 dans sa porte, 2 dans le fichier
- `fuhrparkRepository.zuordnen` · src/modules/fuhrpark/repository.js:314 · « Fahrzeug wurde inzwischen » — 0 dans sa porte, 4 dans le fichier
- `kraftstoffRepository.ablehnen` · src/modules/kraftstoff/repository.js:1591 · « Ablehnungsgrund ist Pflicht » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.annehmen` · src/modules/kraftstoff/repository.js:1266 · « Bearbeitungs-Notiz ist Pflicht (Do » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.belegPruefen` · src/modules/kraftstoff/repository.js:1802 · « Tankbeleg nicht prüfbar (Status » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.belegPruefen` · src/modules/kraftstoff/repository.js:1802 · « Tankbeleg nicht prüfbar (Status » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.doppelVersuchVerwerfen` · src/modules/kraftstoff/repository.js:3418 · « Einen zweiten Tankbeleg gibt nur d » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.doppelVersuchVerwerfen` · src/modules/kraftstoff/repository.js:3578 · « Über diesen Tankbeleg ist bereits  » — 0 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.doppelVersuchVerwerfen` · src/modules/kraftstoff/repository.js:3578 · « Über diesen Tankbeleg ist bereits  » — 0 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.doppelVersuchVerwerfen` · src/modules/kraftstoff/repository.js:3579 · « Grund für das Verwerfen fehlt » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.doppelVersuchVerwerfen` · src/modules/kraftstoff/repository.js:3579 · « Grund für das Verwerfen fehlt » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.doppelbelegFreigeben` · src/modules/kraftstoff/repository.js:3418 · « Einen zweiten Tankbeleg gibt nur d » — 0 dans sa porte, 1 dans le fichier
- `kraftstoffRepository.doppelbelegFreigeben` · src/modules/kraftstoff/repository.js:3541 · « Über diesen Tankbeleg ist bereits  » — 0 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.doppelbelegFreigeben` · src/modules/kraftstoff/repository.js:3541 · « Über diesen Tankbeleg ist bereits  » — 0 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.doppelbelegFreigeben` · src/modules/kraftstoff/repository.js:3550 · « Grund für den zweiten Beleg fehlt » — 0 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.doppelbelegFreigeben` · src/modules/kraftstoff/repository.js:3550 · « Grund für den zweiten Beleg fehlt » — 0 dans sa porte, 2 dans le fichier
- `lnDossierRepository.phaseSetzen` · src/modules/ln/dossierRepository.js:55 · « Grund ist Pflicht » — 0 dans sa porte, 2 dans le fichier
- `lnDossierRepository.phaseSetzen` · src/modules/ln/dossierRepository.js:55 · « Grund ist Pflicht » — 0 dans sa porte, 2 dans le fichier
- `lnDossierRepository.phaseZuruecknehmen` · src/modules/ln/dossierRepository.js:55 · « Grund ist Pflicht » — 0 dans sa porte, 2 dans le fichier
- `lnDossierRepository.phaseZuruecknehmen` · src/modules/ln/dossierRepository.js:56 · « Auf diesem Nachweis liegt keine Ph » — 0 dans sa porte, 1 dans le fichier
- `materialRepository.bewegungBuchen` · src/modules/material/repository.js:992 · « Doppelter Scan erkannt — diese Buc » — 0 dans sa porte, 1 dans le fichier
- `materialRepository.rueckgabeNeuEntscheiden` · src/modules/material/repository.js:2026 · « Der Grund der Aufhebung ist Pflich » — 0 dans sa porte, 3 dans le fichier
- `materialRepository.rueckgabeNeuEntscheiden` · src/modules/material/repository.js:2026 · « Der Grund der Aufhebung ist Pflich » — 0 dans sa porte, 3 dans le fichier
- `materialRepository.verlustBuchen` · src/modules/material/repository.js:2486 · « Der Grund des Verlusts ist Pflicht » — 0 dans sa porte, 1 dans le fichier
- `materialRepository.verlustBuchen` · src/modules/material/repository.js:2493 · « Auf dieser Baustelle liegt nicht s » — 0 dans sa porte, 3 dans le fichier
- `notificationsRepository.letzteLesemarkierungZuruecknehmen` · src/modules/notifications/repository.js:577 · « Ohne Begründung ist keine Korrektu » — 0 dans sa porte, 8 dans le fichier
- `notificationsRepository.letzteLesemarkierungZuruecknehmen` · src/modules/notifications/repository.js:582 · « Keine Lesemarkierung zum Zurückneh » — 0 dans sa porte, 6 dans le fichier
- `notificationsRepository.letzteLesemarkierungZuruecknehmen` · src/modules/notifications/repository.js:585 · « Diese Lesemarkierung wurde bereits » — 0 dans sa porte, 3 dans le fichier
- `notificationsRepository.letzteLesemarkierungZuruecknehmen` · src/modules/notifications/repository.js:585 · « Diese Lesemarkierung wurde bereits » — 0 dans sa porte, 3 dans le fichier
- `notificationsRepository.markUngelesen` · src/modules/notifications/repository.js:623 · « Ohne Begründung ist keine Korrektu » — 0 dans sa porte, 8 dans le fichier
- `notificationsRepository.quittungZuruecknehmen` · src/modules/notifications/repository.js:623 · « Ohne Begründung ist keine Korrektu » — 0 dans sa porte, 8 dans le fichier
- `planungRepository.writeWeek` · src/data/repositories/planung.js:722 · « Keine Berechtigung: Rolle „ » — 0 dans sa porte, 1 dans le fichier
- `planungRepository.writeWeekZusammengefuehrt` · src/data/repositories/planung.js:722 · « Keine Berechtigung: Rolle „ » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abrechnungSetzen` · src/modules/zeitbefund/repository.js:1355 · « Der Monat ist abgeschlossen — abge » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abrechnungZuruecknehmen` · src/modules/zeitbefund/repository.js:1351 · « Diese Abrechnung gibt es nicht ode » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abrechnungZuruecknehmen` · src/modules/zeitbefund/repository.js:1351 · « Diese Abrechnung gibt es nicht ode » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abrechnungZuruecknehmen` · src/modules/zeitbefund/repository.js:1355 · « Der Monat ist abgeschlossen — abge » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abrechnungZuruecknehmen` · src/modules/zeitbefund/repository.js:1356 · « Eine Rücknahme braucht einen Grund » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abwesenheitZuruecknehmen` · src/modules/zeitbefund/repository.js:1356 · « Eine Rücknahme braucht einen Grund » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abwesenheitZuruecknehmen` · src/modules/zeitbefund/repository.js:1357 · « Diesen Abwesenheits-Eintrag des Bü » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.abwesenheitZuruecknehmen` · src/modules/zeitbefund/repository.js:1357 · « Diesen Abwesenheits-Eintrag des Bü » — 0 dans sa porte, 1 dans le fichier
- `zeitbefundRepository.qualifizierungZuruecknehmen` · src/modules/zeitbefund/repository.js:1356 · « Eine Rücknahme braucht einen Grund » — 0 dans sa porte, 1 dans le fichier

## C · PLUSIEURS FOIS DANS SA PROPRE PORTE (58)
Le motif est bien chez lui, mais il s'y lit à plusieurs lignes (deux branches, une garde et son
message, un texte réemployé). Il faut dire LAQUELLE la fiche veut dire.

- `backup.adminProtokolleLoeschen` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `backup.dashboardsZuruecksetzen` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `bestaetigungRepository.zeileEntfernt` · src/modules/bestaetigung/repository.js:574 · « ohne_grund » — 2 dans sa porte, 3 dans le fichier
- `bueroRepository.monatOeffnen` · src/modules/lohn/buero.js:841 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `bueroRepository.monatOeffnen` · src/modules/lohn/buero.js:841 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `bueroRepository.monatOeffnen` · src/modules/lohn/buero.js:841 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `bueroRepository.monatSchliessen` · src/modules/lohn/buero.js:715 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `bueroRepository.monatSchliessen` · src/modules/lohn/buero.js:715 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `bueroRepository.monatSchliessen` · src/modules/lohn/buero.js:715 · « Büro-Monat » — 2 dans sa porte, 5 dans le fichier
- `chatRepository.nachrichtBearbeiten` · src/modules/chat/logic.js:1004 · « nichtMeins » — 2 dans sa porte, 2 dans le fichier
- `chatRepository.nachrichtZuruecknehmen` · src/modules/chat/logic.js:1000 · « zurueckgezogen » — 2 dans sa porte, 2 dans le fichier
- `chatRepository.nachrichtZuruecknehmen` · src/modules/chat/logic.js:1004 · « nichtMeins » — 2 dans sa porte, 2 dans le fichier
- `durchfuehrungRepository.setzen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `kontrolleRepository.setzen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `koordinationRepository.berichtWiederherstellen` · src/modules/koordination/repository.js:1434 · « Keine Berechtigung » — 5 dans sa porte, 8 dans le fichier
- `kraftstoffRepository.anfrageWiederOeffnen` · src/modules/kraftstoff/repository.js:1653 · « Grund ist Pflicht » — 7 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.anfrageWiederOeffnen` · src/modules/kraftstoff/repository.js:1653 · « Grund ist Pflicht » — 7 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.belegverlustErfassen` · src/modules/kraftstoff/repository.js:1511 · « Der Grund ist Pflicht » — 2 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.belegverlustZuruecknehmen` · src/modules/kraftstoff/repository.js:2256 · « Grund ist Pflicht » — 2 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.bewegungStornieren` · src/modules/kraftstoff/repository.js:2203 · « Grund ist Pflicht » — 3 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.freigabeKorrigieren` · src/modules/kraftstoff/repository.js:1653 · « Grund ist Pflicht » — 6 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.freigabeKorrigieren` · src/modules/kraftstoff/repository.js:1653 · « Grund ist Pflicht » — 6 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.lohnabzugBestaetigen` · src/modules/kraftstoff/repository.js:1924 · « Lohnabzug bereits bearbeitet » — 2 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.lohnabzugBestaetigen` · src/modules/kraftstoff/repository.js:1924 · « Lohnabzug bereits bearbeitet » — 2 dans sa porte, 2 dans le fichier
- `kraftstoffRepository.lohnabzugStornieren` · src/modules/kraftstoff/repository.js:2071 · « Grund ist Pflicht » — 5 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.pruefungWiederOeffnen` · src/modules/kraftstoff/repository.js:2137 · « Grund ist Pflicht » — 4 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.tankbelegDirektLoeschen` · src/modules/kraftstoff/repository.js:931 · « Grund ist Pflicht » — 11 dans sa porte, 11 dans le fichier
- `kraftstoffRepository.tankbelegWiederherstellen` · src/modules/kraftstoff/repository.js:1015 · « Grund ist Pflicht » — 10 dans sa porte, 11 dans le fichier
- `lnPostfachRepository.ausnahmeZuruecknehmen` · src/modules/ln/postfachRepository.js:423 · « ausnahme_nicht_gesetzt » — 2 dans sa porte, 2 dans le fichier
- `lnPostfachRepository.ausnahmeZuruecknehmen` · src/modules/ln/postfachRepository.js:423 · « ausnahme_nicht_gesetzt » — 2 dans sa porte, 2 dans le fichier
- `lohnkostenRepository.hinterlegen` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `materialRepository.bewegungMengeKorrigieren` · src/modules/material/repository.js:2136 · « Der Grund der Korrektur ist Pflich » — 2 dans sa porte, 2 dans le fichier
- `materialRepository.fehlschlagAufheben` · src/modules/material/repository.js:1519 · « Der Grund der Aufhebung ist Pflich » — 3 dans sa porte, 3 dans le fichier
- `materialRepository.inventarLoeschen` · src/modules/material/repository.js:874 · « Grund der Löschung ist Pflicht » — 2 dans sa porte, 2 dans le fichier
- `materialRepository.rueckgabeEinreichen` · src/modules/material/repository.js:1836 · « Rückgabemenge ist höher als die no » — 2 dans sa porte, 2 dans le fichier
- `notationRepository.bewertungEinmalig` · src/lib/torwache.js:81 · « darf im Bereich „ » — 2 dans sa porte, 2 dans le fichier
- `notationRepository.bewertungEinmalig` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `notationRepository.bewertungZuruecknehmen` · src/lib/torwache.js:81 · « darf im Bereich „ » — 2 dans sa porte, 2 dans le fichier
- `notationRepository.puenktlichkeitBuchen` · src/lib/torwache.js:81 · « darf im Bereich „ » — 2 dans sa porte, 2 dans le fichier
- `notificationsRepository.erinnern` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `notificationsRepository.sende` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `notificationsRepository.sendeAlle` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `notificationsRepository.zurueckziehen` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `notificationsRepository.zurueckziehenAlle` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `planungRepository.writeIndex` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `planungRepository.writeWeek` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `sonstigeAntraegeRepository.abzugStornieren` · src/modules/antraege/repository.js:1155 · « Eine Rücknahme braucht einen Grund » — 2 dans sa porte, 3 dans le fichier
- `sonstigeAntraegeRepository.abzugStornieren` · src/modules/antraege/repository.js:1178 · « Dieser Abzug existiert nicht » — 2 dans sa porte, 2 dans le fichier
- `sonstigeAntraegeRepository.abzugStornieren` · src/modules/antraege/repository.js:1178 · « Dieser Abzug existiert nicht » — 2 dans sa porte, 2 dans le fichier
- `sonstigeAntraegeRepository.genehmigungZuruecknehmen` · src/modules/antraege/repository.js:974 · « Eine Rücknahme braucht einen Grund » — 3 dans sa porte, 3 dans le fichier
- `todoRepository.aufgabeErinnerungenSenden` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `todoRepository.aufgabeErinnerungenZuruecknehmen` · src/supabase.js:386 · « Kollision: » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.abwesenheitEintragen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.abwesenheitZuruecknehmen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.kastenNachPlanZuruecknehmen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.korrigieren` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.qualifizieren` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
- `zeitbefundRepository.qualifizierungZuruecknehmen` · src/modules/durchfuehrung/abschluss.js:135 · « dieses Profil darf eine abgeschlos » — 2 dans sa porte, 2 dans le fichier
