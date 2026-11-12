# A17 · M06-M12 — la paie exacte au centime (les dimensions après M01-M05)

Règle de le propriétaire, 22.10 21 h 12, vérifiée à la source (CONSIGNES-SIM5.md §0
bis l.280, `origin/sim5/kampagne` f47d3d9eb) : « LA PAIE EST EXACTE AU
CENTIME […] pour les cinq salariés de la fixture ET pour les nouveaux
M06-M12 ; toute différence, même d'un centime, est un ÉCART ». Consigne du
coordinateur (23 h 35) : s'aligner sur les adaptateurs d'O4 (3bc036eec,
M01-M05 : AUCUN ÉCART via lohnVoll), pas de second calcul.

## Ce qui est livré

- **Les oracles** : `SOLL-RECALCUL-M06-M12.json` — 24 lignes, chaque nombre
  DÉRIVÉ EN TOUTES LETTRES depuis les paramètres de la fixture (règles
  recopiées dans l'en-tête : Pausenregel, NZ/SZ/FZ, plancher daté, n°282,
  n°64). Jamais relu dans l'app.
- **Le banc** : `sim5-a17-paie-au-centime-m06-m12.test.js` (14 clauses,
  rouge d'abord — le fichier d'oracles n'existait pas :
  `evidence/FEATURE-ISTZEITEN/a17-centime/fix/rouge.txt`). Adaptateurs = LES
  MÊMES fonctions que le banc d'O4 : lohnVoll, netMinutes, kategorienLohn,
  mindestAufstockung, azkMonat, abzuegeJeMitarbeiter, berechneLohnMonat +
  mitAbzuegen. Comparaison en centimes entiers, clause ⑧ : la comparaison
  mord sur un centime ET sur un dixième de centime, dans les deux sens.

## Les dimensions couvertes (ce que M01-M05 ne portaient pas)

| MA | dimension | oracle (main) | app |
|---|---|---|---|
| M06 | nuit 22-06 (25 %) | 150,00 + 37,50 = 187,50 € | identique |
| M06 | dimanche (50 %) | 160,00 + 80,00 = 240,00 € | identique |
| M06 | férié (125 %) | 160,00 + 200,00 = 360,00 € | identique |
| M07 | ÜZ aujourd'hui (n°282) | 10 h réelles 200,00 €, ÜZ 0,00 €, Aufbau +2 h | identique |
| M08 | Urlaub/Krank Vollzeit | 152,00 € chacun | identique |
| M08B | Krank Teilzeit (n°64) | 0,00 €, 8 h documentées | identique |
| M09 | plancher 8 h | 105,00 + 63,00 = 168,00 € | identique |
| M09 | Sonderfall | 105,00 € (réel), ligne plancher à zéro | identique |
| M10 | Tankgeld | retenue 28,00 €, Auszahlung 132,00 € | identique |
| M11 | Unterkunft (cl. 269) | AUCUNE retenue de paie (coût → O5, exigence 2) | identique (pincé) |
| M12 | mois composite | Brutto 560,00 €, plancher 60,00 €, Auszahlung 532,00 € | identique |

## VERDICT : AUCUN ÉCART

Les quatorze clauses tombent au centime du premier coup de l'app — comme
pour M01-M05 chez O4, la mesure est l'ouvrage. AUCUNE source de paie n'a été
modifiée ; il n'y a donc pas de chiffres AVANT/APRÈS à donner à le propriétaire : le
AVANT est déjà le APRÈS.

Deux erreurs DE MA DÉRIVATION (pas de l'app), corrigées et instructives :
1. la Pausenregel a TROIS seuils (≥5 h→30, ≥9 h→45, ≥10 h→60) : 10 h 45
   brutes perdent 60 min, pas 45 — la fixture est passée à 09:00-20:00 ;
2. un jour Sonderfall laisse la ligne plancher VISIBLE À ZÉRO
   (`mindest: 0`, `mindestTage: 0`) — il ne l'efface pas : un jour échappé
   se voit.

## Ce que ce banc ne couvre PAS (et pourquoi)

- L'exigence (2) « tous les coûts remontent » (WAGES/COST/REVENUE/…) :
  ligne O5 (statistik/ln), nommée par la règle elle-même.
- L'ordre 2 (ÜZ reconnu au-delà de 8 h) : ATTEND la preuve d'écran de la
  ligne Lohn — la clause M07 pinne l'état n°282 d'aujourd'hui et se mettra à
  jour en nommant l'ordre quand il part.
- Les suppléments de fonction / Sakra et le taux daté : déjà M01-M05 (O4).
