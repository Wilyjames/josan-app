# KOSTEN-K02 — ligne d'état

Lot B.kosten, branche `coord/kosten-k02`, partie de `a1f95e4a4` (prod train 22). Relecteur : C.aud-kosten.

## Décisions
- K02 / K03 : la porte `belegEinreichen` REFUSE un Beleg quand l'avance est déjà tranchée, soit par un
  `storno_vorschuss` non contre-passé sur la transaction, soit par une Rückzahlung `erledigt` sur l'Anfrage.
  Raison : par analogie avec la clause (24) (la dette se solde une fois et se remet à zéro) et avec le
  Wortlaut 34 (le Kraftstoff-Manager tranche). Un dépôt tardif ne rouvre pas la décision de sa propre autorité.
  On refuse plutôt que de neutraliser : un recalcul automatique corrigerait la décision du manager et une
  ligne de paie peut-être déjà confirmée.
  Chemin de retour : `bewegungStornieren` ou `rueckzahlungWiederOeffnen` rouvre le dépôt. La garde vit dans le
  repository, au point de passage unique (n°239/n°245), et couvre le rejeu de la file hors ligne. Le rejeu
  d'un Beleg déjà posé (même clientRequestId) répond toujours `schon`.
- K01 : `werksReset` vide aussi `doppelVersuche` et `doppelFreigaben` (des saisies) ; `verbrauchRegeln` reste.
  La modification porte sur la seule ligne `lohnabzuege…`, pour ne pas croiser `coord/serene-h3-t6b`, qui
  réécrit les deux lignes au-dessus.

## Reste (non traité, hors lot)
- Rückzahlung encore `offen` (non soldée), puis Beleg tardif : le montant réclamé reste figé. Non mesuré.
- `belegErgaenzen` après « fehlendes Geld » : non mesuré.

## État
- 06.11 : bancs k01, k02, k03 ROUGES sur la base ; ils passent VERTS avec k02-rueckweg-rejeu. 6 mutants sur 6 tués.
