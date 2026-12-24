# Écrans remis par Z2 : Rechnungen, Erlöse, Wirtschaft, Rentabilität, Statistik (24.12.)

AVANT a638160e5ba (22.12., ses clés), APRÈS e693a0bb127 (24.12., ses clés). App montée, mêmes données inventées, chefin, 1440 et 390 : chaque texte visible et sa place, plus les images.
Branche `c4/z2-ecrans-1224` @ 71add4a75b5. Aucune clé, aucune migration.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Rentabilität : Wirtschafts-Alarme, Baustellen-Pilotage, Wirtschafts-Regeln | en tête | sous tout le tableau | css:info_unten_1223 | oui |
| Rentabilität : DATEV-Einstellungen | au-dessus du tableau | après lui | css:info_unten_1223 | oui |
| Baustellen-Pilotage : colonne Potenzial | à l'écran | poussée dehors par des titres plus longs | « Ergebnis mit Plan », « Prognose bis Projektende » | oui, titres sur deux lignes |
| Kosten & Erlöse, bureau : liste des chantiers | entière dans la page | boîte de 558 points pour 9 980 | styles/listenBox1224.js | oui |
| Wirtschaft, bureau : Erlös je Schicht, Rechnung für alle Schichten | entiers | boîte de 558 points pour 1 319 | ErloesMehrfach.jsx, c6b4dc7a61e | oui |
| Wirtschaft, téléphone : Szenario | ouvert | fermé sur son titre | Wirtschaft.jsx | oui, ouvert ; un toucher le ferme |
| Kosten & Erlöse, onglets Überblick, Zeit & Trend, Rentabilität, Bericht, Stammdaten | là | là, mots changés seulement | — | rien à faire |
| Monat & Statistik, Kostenmodell | là | là | — | rien à faire |
| Rentabilität : notes sous le tableau | au-dessus | après le tableau | ordre du Chef (l'information en bas) | laissé |
| Cartes « Zwilling · Wirtschaftlichkeit » et « Zwilling · Defizite » | en tête | en bas | même ordre | laissées ; au bureau, un lien « Weiter unten » en tête |

## À trancher par le Chef
1. Au téléphone, les longues listes restent dans leur boîte qui défile (son ordre du 24.12., 00:51). Les veut-il entières là aussi ?
2. Kosten-Zuordnung : les lignes « Leerstand » n'ont plus « Vorschlag annehmen » ni « Ablehnen → pauschal ». Elles disent « Gemeinkosten, keine Entscheidung nötig » (choix d'A6 du 23.12.). Remettre les boutons ?
3. Wirtschaft : sans budget au projet, l'écran dit « kein Budget im Projekt hinterlegt » au lieu de « Budget 0,00 € ». Je le trouve plus juste, je l'ai laissé.

## Vu, chez d'autres
- La bande « Zwilling · Statistik » (Punkte warten, Stunden im Spiel) et « Josan denkt mit » ont changé au bas de chaque écran : Z0 et S1.

## Pas encore vu
- Les profils statistiker, teamleiter, projektmanager : en cours. Les Rechnungen des Leistungsnachweise sont chez LOTS-RESTES.
