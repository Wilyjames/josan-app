# Interrupteur `read_from["statistik.perioden_berlin_tag"]` — ST-06 (train 41, couloir C2a)

Code : `src/modules/statistik/logic.js` — `periodenDatum` et le lecteur `periodenBerlinAn` au bout de la ligne qui ferme `kwJahr` ; `periodenKeyRoh` et `periodenFenster` passent par `periodenDatum` ; la clé du cache `PK_PUFFER` porte l'état de l'interrupteur. 5 lignes remplacées, aucune ajoutée.
Source : fix/cockpit-k23-kachel-luecke d59681812b (part periodenDatum). Lecteur pur `lib/schalterKarte.js` (pas de client réseau dans logic.js).
Banc : `src/__tests__/t41-c2a/st06-perioden-berlin-tag.test.js` (tourne à New York pour voir l'écart).
Aucune migration. Côté client seulement.

## Ce que c'est
`new Date("2026-01-01")` est minuit UTC : dans un fuseau à l'ouest de l'UTC, c'est le 31.12.2025, et l'année perdait son premier jour. Un horodatage « 2026-03-31T23:30Z » (01:30 le 1er avril à Berlin) tombait en mars.

## AUS (défaut)
`new Date(iso)`, comme avant.

## EIN
Un jour ISO nu est un jour du calendrier ; un horodatage devient le jour de Berlin (`berlinTag`, la règle de lib/smart/bilanzWoche.js). Une Date passée telle quelle garde son sens.

## Qui perd quoi
Personne. Sous TZ=Europe/Berlin (les appareils de l'entreprise), rien ne bouge.

## Basculer
`… value || '{"statistik.perioden_berlin_tag":"an"}'::jsonb …` ; retour : `value - 'statistik.perioden_berlin_tag'`.
Aucun texte neuf.
