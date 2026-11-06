# KOSTEN-K02 — ligne d'état

Lot B.kosten, branche `coord/kosten-k02`, partie de `a1f95e4a4` (prod train 22). Relecteur : C.aud-kosten.

## Décisions
- K02 / K03 (décision de A, relayée par B le 06.11 à 21:05Z ; elle remplace mon premier choix, le refus du dépôt) :
  - Une avance peut déjà être tranchée : par un `storno_vorschuss` non contre-passé sur la transaction, ou par
    une Rückzahlung `erledigt` sur l'Anfrage.
  - Dans ce cas, le Beleg tardif est GARDÉ comme pièce, avec le champ `differenzGesperrt`, mais AUCUNE
    différence n'est posée : ni au dépôt, ni au nachreichen (`belegErgaenzen`), ni à la Prüfung (`belegPruefen`).
  - La règle se juge à chaque porte, sur l'état du moment. Si l'argent manquant est contre-passé ensuite, la
    Prüfung rebooke normalement. Une différence déjà posée AVANT la décision reste, sans s'y ajouter.
- K01 : `werksReset` vide `doppelVersuche` et `doppelFreigaben` ; `verbrauchRegeln` reste. La seule ligne
  touchée est adjacente à `coord/serene-h3-t6b`.
- K04 : la Dokumentation Rentabilität (`dokumentation/repository.js` LESER.statistik) reçoit `fuelBy: geld.fuelBy`
  et `echterKraftstoff`, comme l'écran. Raison : la décision du 26.10 « payé, sinon estimation » ; `fuelBy: {}`
  datait du 12.09, d'avant cette décision. L'oracle VT2609 (buecher.test.js) reste au centime.

## Reste (non traité)
- Le miroir tables (`write_to=tables`, drapeau de recette coupé par défaut) : les RPC `tankbeleg_einreichen` et
  `tankbeleg_pruefen` posent encore leur différence. Le KV fait foi.
- Une Rückzahlung encore `offen`, puis un Beleg tardif : non mesuré.
- K05, K07, K08 : en cours (second RENDU).

## État
- 06.11 : k01, k02, k03 ROUGES sur la base, VERTS ensuite. k02-rueckweg-rejeu : 5 cas. k04-doku-verdrahtung :
  ROUGE sur la base, VERT ensuite. Mutants : 6 sur 6 tués pour K02/K03, 2 sur 2 pour K01.
  Non-régression des 129 fichiers kraftstoff/werksReset : 2261 sur 2262 ; le seul rouge,
  agenten-r25-dichtigkeit, est rouge aussi sur la base.
