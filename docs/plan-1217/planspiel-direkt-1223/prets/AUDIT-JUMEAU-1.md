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
| J1-01 | Autopilot : la phrase de l'horloge | écran, moteur 9 | « An seit nicht gelesen Uhr, letzter Durchgang nicht gelesen Uhr. » | phrase cassée quand l'heure n'est pas lue | OUVERT |
| J1-02 | « Was hält es aus? » : le plus grand Ausfall | écran, moteur 5 | titre « Name nicht gelesen fällt aus », première ligne « Name nicht gelesen · 45 Std. » | un Ausfall sans nom en tête, pour la Geschäftsführung | OUVERT (cause à trouver) |
| J1-03 | Calendrier du Verlauf | écran, mode Verlauf | du 10 au 23.12. chaque jour dit « nicht gelesen, der Verlauf beginnt am 24.12. », et dessous « Gelesen ist der Verlauf ab 10.12. » | les deux phrases se contredisent | OUVERT |
| J1-04 | Case « Was kostet es? » de la bande des moteurs | écran, 1440 | « mindestens, Entfernung fehlt für … » coupé (36 px pour 54) | texte coupé | OUVERT |
| J1-05 | « Geht es auf? » : les huit conditions | écran, moteur 2 | « Person eingewiesen », « Fahrt », « Kraftstoff », « System » : « nicht gelesen » | quatre conditions sur huit pas lues (banc ou app : à trouver) | OUVERT |
| J1-06 | Le moteur de calcul de la page | reconstruction | le fichier `kern-78992b72.js` en ligne n'a pas la règle `pflichtAusnahme` que l'app a depuis ; reconstruit, le moteur s'appelle `kern-c5e490cf.js` | la ville calcule avec un moteur plus vieux que l'app | OUVERT (part avec le premier lot de page) |
| J1-07 | Maison « Mitarbeiter » | écran, 1440 | l'étiquette est sur la carte, le clic par `prof.mitarbeiter` ne trouve rien | à regarder | OUVERT |

## À faire encore (rien n'est fermé tant que ce n'est pas vu)
- Audit 23.12. : points 6 (« Neue Daten sind da »), 8 (« Träger ohne Recht », les 11 cas), 9 (trajet visible, pause), 10, 11 (« Im Konflikt », « Neu verteilt »), 13 et 14 (rouge, jaune, vert ; « in drei Versuchen »), 16 et 17 (autopilote, reprise).
- Audit 22.12. : refus puis « Der beste Plan », choix B et « Zurücknehmen », visite guidée (le document avance), « Live » contre relecture.
- Chaque bâtiment et son intérieur, chaque sous-écran des neuf moteurs, « Übernehmen », légende, plein écran, vitesse ; les 16 profils ; 390 et 360.
