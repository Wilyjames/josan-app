# I173 · patchs pour des bancs qui ne sont pas au compte 2 (ou que la COORDINATION a demandés en patch)

Compte 2, 19.12.2026. Base : `origin/reprise/pose-1218-n-essai` @ `f6a860c6f8`. Rapport : `docs/plan-1217/compte2/audit/PARCOURS-PAIE.md`.
Chaque patch ajoute un filtre de paie par NOM, insensible à la casse, AVANT stat et lecture. Aucun ne retire une garde.
Note : le banc complet n2 (16 profils × 3) dépasse 900 s, avant comme après ; la preuve est faite sur un profil.
Tous s'appliquent sur la tête (`git apply --check`). Preuve : banc seul, `--maxWorkers=1`, UTC puis Europe/Berlin.

| patch | banc (créateur) | avant (tête) | après |
|---|---|---|---|
| `neuberechnen-1219/01-paie-name-avant-lecture.patch` | `src/modules/v2/zeit/__tests__/neuberechnen-1219.test.js` (demande COORD) | ouvre `LohnAusgleichHinweis.jsx` (arrêté) | wache : 13/13 UTC = 13/13 Berlin, 0 paie |
| `audit-10-4/01-paie-nom-avant-lecture.patch` | `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` (REPRISE) | ouvre `LohnAusgleichHinweis.jsx` (arrêté) | surveillant d'audit : 21/21 UTC = Berlin, 0 direct ; wache : NON PROUVÉ (1 rouge = import transitif de la paie par l'app) |
| `design-klassen/01-paie-nom-avant-lecture.patch` | `src/__tests__/design.klassen-existieren.test.js` (Wilfrid) | ouvre `LohnAusgleichHinweis.jsx` (arrêté) | surveillant d'audit : 9/9 UTC = Berlin, 0 direct ; wache : NON PROUVÉ (ne charge pas : refonte/lohn.js transitif) |
| `hf-ios-garde-statique/01-paie-nom-avant-lecture.patch` | `src/__tests__/hf-ios/garde-statique.test.js` (M3) | ouvre `LohnAusgleichHinweis.jsx` (arrêté) | wache : 4/4 UTC = 4/4 Berlin, 0 paie |
| `sichtbarkeit/01-paie-malohnsicht-icase.patch` | `scripts/signale-1218/sichtbarkeit.mjs` (REPRISE) — **remplace** la partie sichtbarkeit de I154j-a | ouvre `maLohnSicht.js` (wache lève) | wache : `--check` lit 6 028 fichiers, 0 paie ; `--check` rouge = doc `SIGNALE-SICHTBAR.md` déjà en retard sur la tête (33 lignes, aucune ne nomme zeitbefund/maLohnSicht) |
| `tl-antraege-schirm/01-paie-nom-avant-lecture.patch` | `src/__tests__/parcours-015-1111/tl-antraege-schirm.test.js` (Claude ; relevé par I162b) | l'empreinte de `src/` ouvre `LohnAusgleichHinweis.jsx` (arrêté, banc ne démarre pas) | surveillant d'audit : 0 lecture directe UTC = Berlin ; le banc est **sauté** hors `lanceur-sur.sh` (3 skipped) : le serveur du dist n'est **PAS PROUVÉ** |
| `perf-0511-projektion-lecteurs/01-paie-nom-avant-lecture.patch` | `src/__tests__/perf-0511/diagnose-register-projektion-lecteurs.test.jsx` (ASM-41-42 ; I162b) | ouvre `LohnAusgleichHinweis.jsx` (parcours de src/) ; le suivi d'imports lit `styles/refonte/lohn.js` (2 rouges) | surveillant d'audit : 14/14 UTC = 14/14 Berlin, 0 lecture directe |
| `n2-ecrans-buehne/01-paie-chunk-jamais-servi.patch` | `src/__tests__/n2-ecrans-1213/buehne.mjs` + `schirme-browser.test.js` (Z1 ; I162b) | le serveur du banc LIT et sert `assets/LohnkostenAblage-<hash>.js` au navigateur (mesuré : 1 fois, profil master) | 404 sur un morceau de paie ; profil `lohn` et vues `lohn*`/`abwesenheit*` écartés (elles chargent la paie). `N2_PROFILE=master N2_MATRIX=1440:hell` : 1/1 UTC = 1/1 Berlin, 0 morceau de paie servi. Sans les vues écartées, master était rouge (import refusé de LohnkostenAblage) |

Patchs déjà livrés, **vérifiés ici** (non refaits) :
- `I160i/zeit/01-paie-name-avant-stat.patch` (@ 7423b8d06b) : s'applique ; zeit.test.js 33/33 UTC = Berlin, 0 lecture de paie.
- `I160i/antwort-wirkung/…`, `I160i/verstehen/…` : s'appliquent ; la tête ouvre toujours la paie (arrêté par le surveillant).
- `I160j/01-paie-name-casse-C.patch` : s'applique ; pilot-1218 17/17 UTC = Berlin, `git grep` en `icase`.
- `I154m/audit-cles/01-paie-regex-i-malohnsicht.patch` (outil C1 audit-cles.mjs) : non rejoué ; son banc c2 travaille sur des fichiers FACTICES.

Sans patch, **à décider par C1** : `src/__tests__/chiffres-einsatz-1215/chiffres-einsatz-1215.test.jsx` (REPRISE) fait `await import("../../lib/woche.js")` :
il LANCE la paie lui-même. Le remplacer demanderait de lire `woche.js` : non fait.
