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

## Chiffres avant/après
- P032-4 : même semaine, 1 Schicht avec LN dérivé → Wochenbilanz 1 avant, 0 après (= écran LN).

## Migrations
Aucune.

## Bancs (codes nus)
RENDU 1 (tête du commit « l-woche 1 » + RAPPORT), joués le 11.11 entre 03:46Z et 04:10Z :
- `npx vitest run src/__tests__/l-woche-1111` → 1 fichier, 8/8 verts, code 0 (sur woche.js d'avant : 4 rouges, code 1).
- Les 445 fichiers de `git grep -l -E "lib/woche(\.js)?[\"']" -- src` (bancs), en 3 commandes parallèles :
  170 fichiers / 2237 tests, code 0 ; 139 / 2382, code 0 ; 136 / 1572, code 0. Total 445 fichiers, 6191 tests, 0 rouge.
- `npx eslint src/lib/woche.js src/__tests__/l-woche-1111` → code 0.
- `npm run build` → code 0.

## POINT D'ARRÊT
P032-4 (part woche.js) faite. Suite : rejouer sur woche.js ce qui est bon de a/rev-lib-1111 et a/mod-lib-1111
(ICS UID stables P001-4, « ab 09:00 », « 24:00-06:00 », Doppelschicht sans casse, repos derrière un poste imbriqué),
banc à l'appui, puis revue en profondeur de woche.js.
