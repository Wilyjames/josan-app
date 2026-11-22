# Interrupteur `read_from["statistik:perioden_berlin_1122"]` — G16 (M3.w6, 22.11.2026)

Code : `src/modules/statistik/logic.js` — `perioden1122An` (lu `schalterAn(...) === true`, repli false) au bout de la ligne qui ferme `kwJahr`, pris par `periodenBerlinAn` ; `inPeriode` (première ligne). 2 lignes remplacées, aucune ajoutée.
Banc : `src/__tests__/m3-w6-1122/g16-statistik-perioden-berlin-1122.test.js` — à lancer sous `TZ=America/New_York` puis `TZ=UTC` (un fuseau par processus).
Aucune migration. Côté client seulement. Hors paie : `src/modules/lohn/logic.js` periodenKey n'est pas touché.

## Ce que c'est
Sur un appareil hors de Berlin, `new Date("2026-01-01")` tombait le 31.12.2025 à New York (l'année perdait son premier jour), et 2026-03-31T23:30Z comptait en mars sous UTC alors qu'à Berlin c'est déjà le 1er avril.
ST-06 (`statistik.perioden_berlin_tag`) corrige `periodenKey` et `periodenFenster`, mais pas `inPeriode` (toujours `new Date(iso)`) : la clé et le verdict d'appartenance divergeaient.

## AUS (défaut)
Le code d'avant : `periodenBerlinAn` = ST-06 seul, `inPeriode` = la fenêtre locale (P2).

## AN
- `periodenKey` / `periodenFenster` : la règle ST-06 (jour ISO nu = jour du calendrier ; horodatage = jour de Berlin via `berlinTag` de `lib/dates.js`), même si ST-06 est AUS.
- `inPeriode(iso, p, anker)` = `periodenKey(iso, p) === periodenKey(anker, p)` (null → false).
- Une Date passée telle quelle garde son sens.
- Cache `PK_PUFFER` : sa clé porte déjà l'état de `periodenBerlinAn`, donc de cet interrupteur.

## Qui perd quoi
Personne. Sous TZ=Europe/Berlin, rien ne bouge. Libellés (« 4. Quartal 2026 ») inchangés.

## Basculer
`… value || '{"statistik:perioden_berlin_1122":"an"}'::jsonb …` ; retour : `value - 'statistik:perioden_berlin_1122'`. Staging avant prod.
Aucun texte neuf.
