# RAPPORT a/l-woche-1111 — A.l-woche (src/lib/woche.js)

Branche neuve depuis `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).
Seul fichier source écrit : `src/lib/woche.js` (+ bancs neufs `src/__tests__/l-woche-1111/`).

## Fait

### l-woche 1 — P032-4 (MAJEUR) : « ohne LN » de la Wochenbilanz
- Défaut : `computeWeek().oLN` ne lisait que la croix du plan (`!b.ln`) ; une Schicht dont le Leistungsnachweis dérivé
  est né (« Zur Unterschrift ») restait comptée « OHNE LN » dans la Wochenbilanz alors que l'écran LN ne la compte plus.
- Décision (Wortlaut 516, `lnVorhanden`) : « Ohne LN » ne compte plus une Schicht dont le document est né.
  La Mappe d'audit (`audit/mappeQuellen.js:135`) reste plus stricte, inchangée (recommandation du rapport 032).
- Correction : `computeWeek(week, nameOf, { dokumente })` lit les têtes de la Dokumentenablage par sid
  (`abgeleiteteLnIndex` / `abgeleiteterLn`, la lecture de l'écran LN). Sans `opts.dokumente` : chiffre inchangé,
  aucun index construit (pas de coût).
- Banc : `src/__tests__/l-woche-1111/p032-4-woche-ohne-ln.test.js` — 4 rouges / 4 témoins verts sur woche.js d'avant,
  8/8 verts après. Reprend le 3e test du banc `.rouge` de `a/parcours-032-1111`.
- Reste hors de mon poste (FAUTE envoyées sur le bus) :
  - `src/legacy/App.jsx:12345` → A.u-app2 : passer `dokumente` à `computeWeek` (sans cela la tuile ne change pas à l'écran).
  - `src/modules/ln/dossier.js:304` (`lnTagGedeckt`) → M1.r26 : 4e test du banc `.rouge` (section 07).

### l-woche 2 — rejeu de la revue du 11.11 sur woche.js (a/rev-lib-1111 94ab11a2e + f9414b99f ; a/mod-lib-1111 eafb57eed + 0e5d89256)
Part woche.js seule (arbzg.js, schichtVollstaendig.js, format.js… restent à leurs propriétaires).
- P001-4 (MAJEUR, routée par M2.v01 via A.chef-lib) : `buildICS` — UID stable par Schicht (sid), les stornierte sortent
  en `STATUS:CANCELLED` sous LEUR UID, les anciens UID de position (`josan-<name>-<i>`) sont annulés.
  Le banc d'origine `parcours-001-1111/ics-uid-stabil.rouge.test.js` (a/parcours-001-1111) : 5/5 verts sur cette tête.
- M1 : « ab 09:00 » commence à 09:00 (nextShifts, buildICS : 9 h depuis l'heure dite).
- M2 : « 24:00-06:00 » dure 6 h au calendrier (plus 30 h).
- M3 : Doppelschicht vue quelle que soit la casse du nom (`namensSchluessel`, même autorité que perMA).
- F1 : `ruheVerstoesse` mesure le repos depuis la DERNIÈRE fin connue (un poste court dans un long ne cache plus la nuit).
- Bancs neufs : `l-woche-1111/ics-uid-stabil.test.js`, `m1-m3-ics-doppel.test.js`, `f1-ruhe-letztes-ende.test.js` —
  14 rouges / 6 témoins verts avant, 20/20 verts après.

## Chiffres avant/après
- P032-4 : même semaine, 1 Schicht avec LN dérivé → Wochenbilanz 1 avant, 0 après (= écran LN).

## Migrations
Aucune.

## Bancs (codes nus)
RENDU 1 (tête du commit « l-woche 1 » + RAPPORT), joués le 11.11 vers 03:45Z–03:52Z :
- `npx vitest run src/__tests__/l-woche-1111` → 1 fichier, 8/8 verts, code 0 (sur woche.js d'avant : 4 rouges, code 1).
- Les 445 fichiers de `git grep -l -E "lib/woche(\.js)?[\"']" -- src` (bancs), en 3 commandes parallèles :
  170 fichiers / 2237 tests, code 0 ; 139 / 2382, code 0 ; 136 / 1572, code 0. Total 445 fichiers, 6191 tests, 0 rouge.
- `npx eslint src/lib/woche.js src/__tests__/l-woche-1111` → code 0.
- `npm run build` → code 0.

RENDU 2 (tête « l-woche 2 »), joués le 11.11 vers 03:53Z–04:05Z :
- `npx vitest run src/__tests__/l-woche-1111` → 4 fichiers, 28/28, code 0.
- Les 448 bancs qui lisent lib/woche.js, 3 commandes : 171 fichiers / 2157 tests code 0 ; 141 / 2482 code 0 ; 136 / 1572 code 0.
- banc d'origine P001-4 (`ics-uid-stabil.rouge.test.js` de a/parcours-001-1111, joué en copie) : 5/5, code 0.
- eslint woche.js + bancs : code 0 ; `npm run build` : code 0.

## POINT D'ARRÊT
P032-4 (part woche.js) et le rejeu rev-lib/mod-lib (dont P001-4) rendus. Suite : revue en profondeur de woche.js —
lenteur (les fonctions internes computeWeek / allEinsaetze / ruheVerstoesse / nextShifts recalculent weekEinsaetze à
chaque appel ; mesurer avant de toucher), collisions, bords de semaine/année, heure de Berlin.
