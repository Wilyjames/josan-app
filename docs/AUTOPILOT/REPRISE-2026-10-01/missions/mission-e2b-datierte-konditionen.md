# Mission E2b : le barème lu à la date, partout, d'un seul geste

Écrite le 01.10.2026 par l'agent D-LOHN, en exécution de la décision 43 de `docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md` : « L'écran reste et il dit en toutes lettres qu'une date d'effet ne s'applique pas encore, et le câblage des huit fichiers devient une mission à part. […] la mission le ferme d'un seul geste sur les huit appelants, avec ses bancs. Retour en arrière : la phrase tombe le jour où la mission est livrée. » Cette mission ne rediscute pas la décision, elle la ferme.

## Ce qui existe, mesuré le 01.10 dans la source

La couche datée est livrée et prouvée au banc (E2, 30.09) : `src/modules/lohn/konditionen.js` expose `loehneAm`, `funktionsZusaetzeAm` (décision 46, livrée le 01.10), `sdAm` et `satzAm`. `sdAm(sd, konditionen, datum)` rend les Stammdaten du jour, et rend `sd` LUI-MÊME (même référence) tant qu'aucune version n'est en vigueur. Les versions vivent dans `state:lohnkonditionen` (`LOHN_KONDITIONEN_KEY`, lues par `lohnRepository.konditionen()`), posées par la porte `lohnRepository.konditionenSetzen` qui refuse un mois clos.

Aucun appelant de production n'appelle `sdAm`. Le moteur de la paie lit `sd.loehne` et `sd.funktionsZusaetze` NUS, par `rateFor` et `lohnVoll` (`src/lib/lohn.js`). Les appelants de production de cette soeur non datée, comptés le 01.10 :

1. `src/lib/lohn.js` : `lohnVoll` (appelle `rateFor` sur `st.sd`, le barème que `lohnStamm` rend, y compris pour un homme parti).
2. `src/modules/lohn/logic.js` : `lohnEinsatz` (un appel `lohnVoll`), donc `berechneLohnMonat`, `maVerlauf`, `maMonatDetail`, les exports `csvMonat`, `csvDatev`, `csvLohnGesamt`, `datevZeilen`.
3. `src/modules/lohn/nachweis.js` : `rateFor(sd, ma.id, z.als)` dans le Stundenzettel (`nachweisMonat`).
4. `src/lib/geld.js` : `lohnVoll` pour les coûts par Einsatz (Statistik, `src/modules/statistik/logic.js` le lit par `lohnBy`).
5. `src/modules/einsatzsteuerung/logic.js` : `rateFor` pour le coût d'une proposition de planification.
6. `src/lib/planungsAssistent.js` : `rateFor` pour le coût d'un candidat.
7. `src/modules/durchfuehrung/abschluss.js` et `logic.js` : la clôture de la Durchführung relit la paie (commentaires l. 245 et l. 326 : vérifier si l'appel passe par `lohnVoll` ou par un montant déjà calculé).
8. `src/legacy/App.jsx` : environ quinze appels (`rateFor` l. 2209, 5862, 6342, 8425, 9492, 9496, 11542 ; `lohnVoll` l. 9225, 10192, 13523, 13963, 14257, 14269, 14270, 14273 au 01.10 ; les numéros bougent, adresser par le texte).

Recompter avant de commencer : `rg "\b(lohnVoll|rateFor)\(" src --glob '!**/__tests__/**'`.

## Ce qu'il faut faire

Un seul geste, sur les huit, jamais un sous-ensemble : un câblage partiel ferait dire deux montants à deux surfaces pour la même Schicht, exactement le défaut que l'update 10 ferme (`e2-kette-eine-schicht-ein-mensch.test.js` est le banc qui le dit).

Le point de branchement unique est `lohnVoll` : il reçoit la date de la Schicht (`date`) et peut demander `sdAm(sd, konditionen, date)` avant `lohnStamm`. Les appels directs à `rateFor` (planification, Stundenzettel, App.jsx) reçoivent la même chose, à la date du jour qu'ils chiffrent. La liste des versions doit ARRIVER à ces fonctions sans qu'elles lisent un magasin : soit un paramètre `konditionen` ajouté, soit un état de module posé par l'hôte comme `setAusfallBezahltZuschlaege` (n°233), soit `sd.konditionen` rangé dans les Stammdaten à la lecture. Trancher par la mesure, et nommer qui pose la liste et qui la reçoit.

Ce qui ne doit pas bouger : sans version datée, pas un centime. La preuve existe déjà (identité de référence de `sdAm`) ; le banc de la mission la rejoue sur les huit surfaces.

## Ce qui tombe le jour de la livraison

`src/modules/lohn/konditionen.js` porte `KONDITION_WIRKUNG = "noch_nicht_verdrahtet"` et la phrase `KONDITION_NOCH_OHNE_WIRKUNG`, lue par `konditionWirkungHinweis()`. L'écran `KonditionenGueltigAb.jsx` la montre sous l'ancre `kondition.noch-ohne-wirkung`, montre à côté du taux de la version le taux « Heute gerechnet » (`kondition.probe-heute`), et son toast dit « sie wirkt noch nicht auf den Lohn ». La mission passe `KONDITION_WIRKUNG` à `"verdrahtet"` : la phrase, la seconde probe et le toast tombent d'un coup. Le banc `src/modules/lohn/__tests__/d-lohn-entscheidungen-40-46.test.js` (bloc décision 43) ROUGIT alors à dessein : le corriger en retirant ce qui portait la phrase fait partie de la livraison.

## Les bancs à écrire

UNIT : `sdAm` appelé par `lohnVoll` rend le même objet sans version ; avec une version au 1er octobre, une Schicht du 30.09 paie l'ancien taux et une du 01.10 le nouveau, pour le Grundlohn, le taux fixe, le Zusatz individuel ET le Zusatz global d'un code (décision 46).

KETTE : un homme, deux Schichten de part et d'autre du 1er octobre, et les huit surfaces (Lohn-Monat, Verlauf, Nachweis, AZK, CSV, DATEV, Gesamt, Statistik, coût de planification) disent le même montant pour chaque Schicht. Un mutant qui ne câble que la paie doit rougir le banc.

## Règles

Celles de `docs/AUTOPILOT/REPRISE-2026-10-01/AGENT-REGELN-DISTANT.md`. App.jsx : lignes d'hôte dans le rapport, ancre par son texte, sauf si la mission est confiée à un intégrateur. Bancs ciblés seulement.
