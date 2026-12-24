# AUDIT-JUMEAU-1 · la ville et le Planspiel (« Digitaler Zwilling ») · 24.12.2026

Fenêtre JUMEAU-1. Branches : app `c4/jumeau1-1224` (partie de la production h176, 2cb1d990d49) ; source de la page `c4/jumeau1-seite-1224` (partie de c5c1ebc40b7, la source exacte de la page en production).
Banc : l'app h176 montée, base inventée, clés de production (`lots-ville/karte-heute.tsv` sans `kraftstoff:alarm_server`). Chaque point est regardé à l'écran, geste fait.

**Vérifié d'abord** : la page en production se reconstruit depuis c5c1ebc40b7 à l'octet près (seuls changent l'heure de construction et le moteur de calcul, voir J1-06).

## Le tableau

État : OUVERT · CORRIGÉ (sha, pas encore en ligne) · EN LIGNE (heure) · BON (rien à corriger, vu à l'écran) · DIT (défaut dans un fichier d'une autre fenêtre, signalé).

| N° | Point | D'où il vient | Ce qu'on voit aujourd'hui (h176) | Défaut | État |
|---|---|---|---|---|---|
| A-01 | « Budget respecté » seulement quand tous les prix sont connus | Audit du Chef 23.12., p. 2 | Objectif 1 h, plafond 20 € puis 0 €, prix du véhicule vide : « Zu bestätigen. Höchstens 20,00 €, aber noch ist kein Preis bekannt » ; « Ein fehlender Preis zählt nicht als 0 € » | aucun | BON |
| A-02 | Solutions au prix incomplet classées à part | Audit, p. 2 | « Noch nicht vollständig berechnet · 1 Auswahl » | aucun | BON |
| A-03 | Temps disponible, arrivée, réalisable côte à côte | Audit, p. 3 | « Zeit bis Schichtende 3 Std. 17 Min. · Ankunft: Fahrzeit nicht gelesen · Machbar: wartet auf die Fahrzeit » ; « 0 Std. gesichert » | aucun | BON |
| A-04 | Objectif, potentiel, sécurisé séparés ; le dépassement expliqué | Audit 22.12. essai 03 ; 23.12. p. 3 | « Ziel +1 Std. · Möglich bis zu 9,9 Std. · Davon sicher 0 Std. » ; « Das sind 8,9 Std. mehr als dein Ziel. Der Grund: Eine Schicht lässt sich nur ganz besetzen » ; compteurs de la seule Schicht retenue | aucun | BON |
| A-05 | La recette n'est ni marge ni facture | Audit, p. 4 | « Der Erlös ist weder Gewinn noch Rechnung » | aucun | BON |
| A-07 | « Lecture partielle » au niveau de « Live » | Audit, p. 5 | À l'ouverture : « Live · teilweise gelesen · 6 Angaben nicht gelesen », puis « vollständig gelesen » | aucun | BON |
| A-12 | En crise, d'abord les heures exposées sans intervention | Audit, p. 7 | « Ohne Eingreifen offen 45 Std. » en premier | aucun | BON |
| A-15 | Prévisions : dates exactes, « précision non mesurée » | Audit, p. 9 | « 7 Tage bis 31.12. · 30 Tage bis 23.01. · 90 Tage bis 24.03. » (jours de calendrier justes depuis le 24.12.) ; « Genauigkeit: nicht gemessen. Von 3 Vorhersagen ist noch keine abgelaufen » | aucun | BON |
| J1-01 | Autopilot : la phrase de l'horloge | écran, moteur 9 | avant : « An seit nicht gelesen Uhr, letzter Durchgang nicht gelesen Uhr. » | après : « Seit wann: Aufträge bis 24.12.2026, 12:51 Uhr » ; tant que la lecture court : « Echter Betrieb: wird gerade gelesen. » | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-01-…` |
| J1-02 | « Was hält es aus? » : le plus grand Ausfall | écran, moteur 5 | avant : « Name nicht gelesen fällt aus » | après : « Unterkunft Haus Übungsblick fällt aus », la recommandation nomme la maison, « Dran: Unterkunft » ; le bloc ne dit plus « nicht gerechnet » alors que c'est calculé | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-02-…` |
| J1-03 | Calendrier du Verlauf | écran, mode Verlauf | avant : chaque jour « nicht gelesen, der Verlauf beginnt am 24.12. » alors que la lecture part du 10.12. | après : un jour lu sans rien dit « nichts eingetragen » | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-03-…` |
| J1-04 | Case « Was kostet es? » de la bande des moteurs | écran, 1440 | avant : texte coupé (36 px pour 54) | après : « 85 € mind. / Entfernung fehlt für 3 Fahrten », rien de coupé | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-04-…` |
| J1-05 | « Geht die ganze Woche auf? » : les huit conditions | écran, moteur 2 | avant : « Person eingewiesen », « Fahrt », « Kraftstoff », « System » disaient « nicht gelesen », alors que les ponts de la ville les ont lues (1 et 2 Schichten bloquées). Cause : le moteur de simulation ne calcule pas ces quatre-là (`simkern/index.js:123`) | après : la ligne dit ce que le pont a lu : « nichts eingetragen », « blockiert bei 1 Schicht », « blockiert bei 2 Schichten », « erfüllt » ; « nicht gelesen » reste seulement si le pont n'a rien lu | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-05-…` |
| J1-06 | Le moteur de calcul de la page | reconstruction | le fichier `kern-78992b72.js` en ligne est plus vieux que l'app (il lui manque la règle `pflichtAusnahme` et les changements du jour) | rebâti sur la production de 12:19 (8907e983a37) : `kern-d9c5c2df.js` | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7) |
| J1-07 | Maison « Mitarbeiter » | écran, 1440 | la maison s'ouvre par « Alles finden » (`haus:mitarbeiter`, 8 pièces dessinées) ; l'étiquette de la carte change selon le contexte | aucun | BON |
| J1-08 | Maison « Erfahrung », pièce « Vorhersage und Ergebnis » | écran, toutes les maisons | avant : « Vorhersage und Ergebnis: undefined » pour les gares 5, 6, 7 | après : « Nachgewiesen », « Freigegeben », « Bilanz » | CORRIGÉ c4/jumeau1-1224 @ 62794ec1c2d (source c4/jumeau1-seite-1224 @ ccc86c1a6c7), images `jumeau1/J1-08-…` |
| J1-09 | Profils à 1440 | balayage de chaque profil (4 modes, 9 moteurs, lieux) | Einsatzleiter, QM, Fuhrpark, Unterkunft, Statistiker, Teamleiter, Lohn, Material, LNB, Projektmanager, Kraftstoff, Fahrgemeinschaft : rien de cassé, rien qui déborde, hors J1-08. Mitarbeiter : pas de ville (ordre du Chef). Master et Verwaltung : mon outil a décroché, à refaire | aucun pour les douze | BON pour douze · OUVERT pour Master, Verwaltung |

## À faire encore (rien n'est fermé tant que ce n'est pas vu)
- Audit 23.12. : points 6 (« Neue Daten sind da »), 8 (« Träger ohne Recht », les 11 cas), 9 (trajet visible, pause), 10, 11 (« Im Konflikt », « Neu verteilt »), 13 et 14 (rouge, jaune, vert ; « in drei Versuchen »), 16 et 17 (autopilote, reprise).
- Audit 22.12. : refus puis « Der beste Plan », choix B et « Zurücknehmen », visite guidée (le document avance), « Live » contre relecture.
- Chaque bâtiment et son intérieur, chaque sous-écran des neuf moteurs, « Übernehmen », légende, plein écran, vitesse ; les 16 profils ; 390 et 360.
