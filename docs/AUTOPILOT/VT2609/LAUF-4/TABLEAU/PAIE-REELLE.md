# PAIE-RÉELLE — rejeu des fiches de paie réelles (compte B, prio HAUTE)

Session `session_013TyqLHGbDdoe4MAxvei7pk` (cette fenêtre), coordinatrice `session_013TyqLHg7pupmaGcFQaNCwD`.
Modèle : `claude-opus-5-5`, permis par la clause 559 (commit 691332790). Branche `coord/paie-reelle`,
base `a1f95e4a4`. Aucune donnée personnelle dans ce dépôt : les fichiers vivent dans le scratchpad et
sont effacés en fin de lot.

## État

- 06.11 · étape 1 livrée : `PAIE-REELLE-INVENTAIRE.md` (règles de l'app, sur le code). Harnais
  `scripts/ln-dokumente` prêt, banc 20/20 vert. En attente des 147 fichiers de le propriétaire.
- 06.11 · CHANGEMENT (coordinateur B, 20:59Z) : aucun fichier réel ici ; A analyse les 147 fiches chez lui,
  le rapport ANONYME arrive par le bus à `B.paie`. Harnais d'un cas synthétique livré :
  `src/modules/lohn/__tests__/paie-reelle/fall.js` (`rejoueFall`, mêmes portes que le Schirm) et son banc
  `paie-reelle-harnais.test.js` 6/6 vert (EXIT=0). En attente du rapport.
- 06.11 · 21:50Z · paquet CALCUL/EXPORT de C.aud-lohn (9643f0321), pris sur ordre de B en attendant le rapport de A :
  - FAIT (banc rouge → vert, mutants tués) : L-M4 VMA par jour civil · L-M3 Nachweis par type de règle (ligne SONST) ·
    L-M8 Freigabe garde son Brutto (périmée si le mois change) · L-M7 Statistik/GF-Cockpit = porte de la paie
    (`buildGeld` `lohnZaehlt`, `useLohnZaehlt`, sans `bisTag`) · m7 `geld.sd` → `sd.mindestAusAb` · m5 Schicht
    Beginn = Ende : 0 € tenu (ArbZG) + anomalie Prüfassistent « hoch ».
  - L-B3 : module `datevGrundlage.js` livré ; la porte App.jsx (17 remplacements purs, 22520 tenu) attend le JETON de A.
  - NON RETENUS, avec raison : L-M5 (l'ÜZ journalier 25 % > 8 h reste : décisions de le propriétaire des 30.10 et 04.11,
    postérieures au Wortlaut 154 qui vise les heures au-delà du contrat ; et ses fiches réelles le paient) · m4
    (Wortlaut 153 : la grille de prod est la règle, « aucune donnée à changer » ; 10 bancs tiennent le standard) ·
    m9 (le DATEV sort SZ et FZ sur deux Lohnarten ; la part steuerfrei est l'affaire du Steuerberater, Wortlaut 159).
  - merge-tree avec coord/lohn-buero (36d93a677) et coord/zf01 (a53fed10e) : 0 conflit ; les 13 rouges du trio
    existent sur coord/lohn-buero seul.
- 06.11 · 21:58Z · L-M7 et L-M12 (ajouté par B à 21:31Z) : B.stat les a corrigés de son côté (coord/stat-kosten
  e360fbebc, même porte, câblage plus complet). UNE seule correction : la sienne. Les miennes sont retirées
  (1e2d6c649) ; mes deux bancs de l'audit lui sont transférés par le bus (verts sur la fusion, 6/6). Je garde m7
  (`mindestAusGeld` lit `sd`, repli `G.sd`). merge-tree 0 avec stat-kosten, lohn-buero, zf01.
- 06.11 · 22:15Z · L-B3 posé (App.jsx, jeton A, 17 remplacements purs, 22520 tenu) ; 4 bancs de source repointés.
  RENDU du paquet d'audit à C.aud-lohn (20261106T220715Z). Rapport anonyme de A reçu (20261106T220142Z) : constat
  `PAIE-REELLE-CONSTAT.md` — A a rejoué l'ANCIEN régime (avant le 01.09.2026) ; dans le régime en vigueur, les 12 cas
  synthétiques donnent les chiffres des fiches (banc `paie-reelle-faelle-a` 12/12, témoin LN éteint = chiffres
  « app » de A). Aucun écart de règle : aucune correction de paie. Aucune donnée réelle n'est venue ici : rien à effacer.
