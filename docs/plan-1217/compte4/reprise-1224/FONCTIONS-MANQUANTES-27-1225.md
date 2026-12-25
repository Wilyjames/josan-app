# Les phrases comprises dont la fonction manque (demande de COORD, 25.12., 11:35)

Source : `wily-fehler/A-COTE-176.md`, note « ehrlich » (Wily dit que rien n'est changé). Partage : SMART-4 fait Plan, Personal, Material, Fahrzeuge, Fahrt, Unterkunft, Leistungsnachweise ; S2 fait Lohn, Verwaltung, Dokumente, QM (et comptes, statistique).
Beaucoup de fonctions existent déjà ailleurs dans l'app : on les branche, on n'en refait pas.

| N° | Phrase (Z0) | Ce qu'il faut | Qui | État |
|---|---|---|---|---|
| 1 | musterstadt is fertig, hol allet zurück ins lager | tout le matériel d'une Baustelle au Lager | SMART-4 | fait, effet et retour relus |
| 2 | dr spiegel am bus sechs isch gmacht, hot 240 euro koscht | dommage réparé et coût | SMART-4 | fait ; sans Freigabe de la Reparatur, seul le coût s’écrit et la carte le dit |
| 3 | erinner mi am 4. januar an d versicherung vom kleinwaga acht | rappel à une date | SMART-4 | fait |
| 4 | tausch em dario sein kleinwaga gega da kombi vier, ab mondag | échange de voiture à partir d'un jour | SMART-4 | fait |
| 5 | buche den tank beleg von montag auf projekt übung zwei | Beleg vers un projet | SMART-4 | fait ; un projet à deux Baustellen demande laquelle, puis écrit |
| 6 | alles von dieser woche was in ordnung ist kannst du frei geben | Belege sans anomalie, une semaine | SMART-4 | fait ; la trace du retour reste dans l’historique du Beleg |
| 7 | markiere mir das mal als auffällig den beleg mit den hundert vierzig litern | Beleg à vérifier, trouvé par ses litres | SMART-4 | fait comme tâche pour soi (« auffällig » est calculé par l’app, pas posé à la main) |
| 8 | bei der tankung vom arvid am montag fehlt die baustelle das war probe heim | Baustelle du Beleg | SMART-4 | fait |
| 9 | dr Kloiwaga 8 für da Bruno am Donnerschdag nächschde Woch, der fährt alloi | voiture et trajet pour une personne, un jour | SMART-4 | fait si la Geschäftsführung permet « Fahrt anlegen » ; sinon préparé ; retour : corbeille |
| 10 | schreib an linus: schlüssel ist bei nachbarin, klingel ganz unten | message à une personne | SMART-4 | fait ; une personne sans compte actif : refus expliqué (train 52) |
| 11 | foto von zimmer, ich schick jetzt, leg bitte zu haus übungsblick | photo jointe à une Unterkunft | SMART-4 | fait ; la photo se voit sur la carte de l’Unterkunft |
| 12 | kopier mer die Woch riwwer uff die nägschd | copier la semaine | SMART-4 | fait ; semaine déjà créée : dit avant le « Ja ». Pas de « Rückgängig » par Wily |
| 13 | Regen zu viel, wir hören auf elf Uhr, schreib das und frag Büro ob andere Arbeit gibt | fin de travail de l'équipe et question au bureau | SMART-4 | fait (tâche à l’Einsatzleitung, règle de MA-3) |
| 14 | Kunde hat Papier unterschrieben, ich mach Foto, du tust zu Musterstadt | photo du LN signé | SMART-4 | fait ; retour (archive) seulement pour qui a ce droit |
| 15 | joris und bruno tauschen zimmer (noté « falsch ») | échange de deux lits | SMART-4 | fait ; geste d’A5, réparé : les deux lits s’échangent en un pas |
| | Lohn, client bloqué, statistique, Unterweisung, Audit, Eintritt, Vertrag, comptes, droits | | S2 | |

## Pris par MA-1 (demande de COORD, 25.12., 12:54) : la carte existe, elle perd une valeur dite

| N° | Phrase (Z0) | Valeur perdue | Qui | État |
|---|---|---|---|---|
| M1 | mach für dario pension ab dienstag, nein, ab mittwoch, drei nächte | la pension et les trois nuits | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M2 | absagen drei betten in pension, freitag, kommt doch keiner | annuler, au lieu de lire les conditions | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M3 | Trag für Enno am elften Januar die Erste-Hilfe-Schulung ein. | le thème | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M4 | halber tag urlaub für elif silvester | la demi-journée et le jour | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M5 | erinner älle Fahrer am Sonndich obad an Mondag früh | les destinataires et l'heure | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M6 | Schick ma ne Rundmail an alle, App is Sonntach ab zweeundzwanzich Uhr ne Stunde aus | les destinataires | MA-1 | fait, b7e5ea25a1b, joué dans l'app |
| M7 | de Bruno is krank, nemm en raus bis Sundach | la maladie et la date de fin | MA-1 | fait, b7e5ea25a1b, joué dans l'app |

SMART-4, 8b00075f647 : les 15 phrases jouées dans l’app montée à 1440 et 390 (`scripts/wily-fehlt-1225/spielen.mjs`), base relue après « Ja » et après « Rückgängig ». Images : `prets/smart4-bilder/fehlt-1225/`.
