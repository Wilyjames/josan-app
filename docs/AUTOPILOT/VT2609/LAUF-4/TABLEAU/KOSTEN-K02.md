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

- K03b (verdict de C.aud-kosten) : une Rückzahlung `offen` (réclamée en entier) est traitée comme `erledigt`.
- K05 : l'ANCIEN prix se fige sur les mouvements de l'article (sorties, retours, Rückgaben refusées) au CHANGEMENT de
  prix (`inventarSpeichern`, `inventarFeld`, les deux seules portes qui changent un prix) ; sammler lit `b.preis` en
  premier. Raison : décision 33 (« un mois clos ne bouge jamais »). Un ancien prix nul ne se fige pas : le premier
  prix saisi complète l'historique (hypothèse la plus sûre).
- K07 : `AUSGEZAHLT_STATUS` (unterkunft/tankgeld.js) reprend `GENEHMIGT_STATUS`, comme la leçon S-078 (« angenommen » =
  l'argent part).
- K09 : la cloche `ks-lohnabzug:<id>` est retirée à `lohnabzugBestaetigen` et à `lohnabzugAblehnen`.
- K12 : `bewegungBuchen` reçoit `clientRequestId` (le rejeu rend la bewegung, avant les gardes de stock) ;
  MaterialAktionSheet envoie une clef par geste (elle change si le geste change).
- K15 : werksReset vide aussi material.verbrauch/nichtErhalten et fuhrpark.fahrzeugAnfragen/protokolle.

- K16 : la cloche d'Aufrechnung dit « mit der nächsten Kraftstoff-Auszahlung verrechnet » (le drapeau ne sert qu'à
  `annehmen`, jamais à la paie).
- K18 : `tankbelegMonatsTor(belegId)` (exporté de kraftstoff/repository.js) garde le mois clos. Il est appelé par les
  4 portes humaines de LN : poser, poser sur plusieurs cibles, lever, libérer une proposition. Le mois est celui de
  l'Anfrage, ou l'Einsatzzeitraum pour un Beleg direct. La 1re pose dans un mois clos est refusée aussi (décision de
  l'auditeur, décision 33). Les écritures automatiques ne sont pas gardées : une proposition n'est pas comptable.

- K08 : la carte Finanzen (legacy FinanzenView) lit « payé, sinon estimation » par Einsatz
  (`statistik/finanzenKraftstoff.js` `kraftstoffJeEinsatz`). Une position de carburant est répartie sur les Einsätze
  de son chantier le jour même, sinon la même semaine ISO, au prorata des minutes ; l'estimation se tait là où le
  payé est connu. Jeton A (registre 9d57ed147) : 6 lignes App.jsx (584, 17014, 17180, 17190, 17191, 17195) en
  remplacement pur, 22520 lignes gardées. La ligne 17014 sera reprise par stat-kosten R2 par-dessus.

- K08b (verdict de C.aud-kosten) : rien ne se perd. Repli sur les Einsätze de la position-mère (même quelleId :
  Belegdifferenz datée de la Prüfung, Rückzahlung soldée), puis sur tous ceux du chantier. Ce qu'aucun Einsatz ne
  porte va dans la ligne « Kraftstoff ohne Einsatz » des 4 tables de la carte, dans sa période. Jeton A : 17182 et 17183.
- Les bancs de l'audit passent sous src/__tests__/audit-kosten (point 4 de A, 20261106T221009Z) : liens.mjs plantait
  (TypeError l.846) sur un .test.js hors __tests__.

## Reste (non traité)
- Le miroir tables (`write_to=tables`, drapeau de recette coupé par défaut) : les RPC `tankbeleg_einreichen` et
  `tankbeleg_pruefen` posent encore leur différence. Le KV fait foi.
- Une Rückzahlung encore `offen`, puis un Beleg tardif : non mesuré.
- Le conflit d'adjacence demo/global.js avec coord/serene-h3-t6b (K01 et K15) se résout au rebase sur la prod du train 23.

## État
- 06.11 : k01, k02, k03 ROUGES sur la base, VERTS ensuite. k02-rueckweg-rejeu : 5 cas. k04-doku-verdrahtung :
  ROUGE sur la base, VERT ensuite. Mutants : 6 sur 6 tués pour K02/K03, 2 sur 2 pour K01.
  Non-régression des 129 fichiers kraftstoff/werksReset : 2261 sur 2262 ; le seul rouge,
  agenten-r25-dichtigkeit, est rouge aussi sur la base.
- 06.11 21:30 : tête 0ccb3f1c0. Bancs src/__tests__/audit-kosten : 11 fichiers verts. Mutants : K03b 1/1, K05 5/5, K09 2/2, K12 3/3.
  Non-régression de 268 fichiers : 4049 sur 4052 ; les 3 rouges (wortlaut-459, agenten-r25) sont rouges aussi sur la base.
- 06.11 21:40 : tête 8ecd74454 (K16, K18). Mutants K18 : 5 sur 5. Non-régression LN/Kraftstoff, 188 fichiers : 3242 sur
  3244. Les 2 rouges, lauf4/kontrollen ① et ⑦, viennent des lignes de source citées par les fichiers du Gate Sweep, qui
  se régénèrent à la pose.
- 06.11 22:00 : tête K08. Mutants : 4 sur 4. Non-régression des 64 fichiers Finanzen : 1049 sur 1049. Tous les constats
  de l'audit qui me sont confiés sont livrés.
- 06.11 22:30 : K08b. Bancs audit-kosten : 17 fichiers, 36 tests verts. Mutants K08b : 4 sur 4. Finanzen : 68 fichiers,
  1067 sur 1067. Sur une copie de k3/deploy-t24 0d22f5f10, sans la garde l.846 et avec les bancs déplacés :
  `liens.mjs && liens.mjs --plan`, puis `--plan --controle` → EXIT 0 (avant le déplacement : TypeError).

- 06.11 22:40 : prod du train 23 (dcccbfb32) FUSIONNÉE par un merge, sans conflit, sans rien réécrire. B.stat est prévenue.
  Non-régression de 346 fichiers : 5270 sur 5274. wortlaut-459 est rouge aussi sur dcccbfb32 ; kontrollen ① et ⑦ viennent
  des lignes de source citées par les fichiers du Gate Sweep, qui se refabriquent à la pose. merge-tree à 0 avec
  stat-kosten, fuhrpark-f1 et ln-l123.
- 06.11 22:45 : verdict A.rel-paie (pmal), K08b-P. Le repli « tous les Einsätze du chantier » est retiré : il déplaçait
  le coût dans une autre période. Restent jour → semaine → mère → ligne « ohne Einsatz » (décision de C, yt0d). Le banc
  rel-paie/rel-k08b-periode est repris dans le lot. Bancs : 37 sur 37 ; Finanzen : 68 fichiers verts.
