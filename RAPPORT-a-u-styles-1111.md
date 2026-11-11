# RAPPORT — A.u-styles (branche a/u-styles-1111)

Poste : `src/styles.js` + `src/styles/` (seule fenêtre qui y écrit) — P061-5 + fautes CSS routées (M1, M2). Remplacer, jamais insérer.

## Base
- Départ : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30), puis `git merge origin/a/fix-styles-1111` @8886bbb4b0 (avance rapide, 6 commits, 10 lignes remplacées ; non refaits : P036-F2, P065-G4, P005-06, P092-4, F74, PH-H1).

## Fait
- **P061-5** (styles.js:15058-15059, heure du Kasten coupée « 07:00-15… ») : DÉJÀ CORRIGÉE dans la base par ccd7c8945 (Revue einsatzsteuerung 13, dans la candidate du train 30), avec son banc `src/__tests__/rev-einsatzsteuerung-1111/p061-5-kasten-uhrzeit-abgeschnitten.test.js`. Lignes réelles relues : `.wm-zeit{flex:0 0 auto;…}` et `.wm-marke{margin-left:auto;flex:0 1 auto;overflow:hidden;white-space:nowrap;…}` = exactement la correction du rapport 061. Je ne la refais pas (« ne refais rien de ce qui est poussé »). **Aucune ligne de styles.js touchée par moi.**
- Ajout : banc de garde aux trois tailles `src/__tests__/u-styles-1111/p061-5-uhrzeit-drei-groessen.test.js` (règle lue dans le vrai fichier + squelette Chromium 390 / 820 / 1440). Preuve du rouge : avec les deux lignes d'avant ccd7c8945 remises (essai local, retiré), 2 rouges (règle + 1440) ; 390 et 820 sont des témoins (verts avant et après). À 390 la largeur de carte est supposée (toute la largeur), pas relevée à l'écran.

## Bancs (codes nus)
- `npx vitest run src/__tests__/u-styles-1111/` → 1 fichier, 4 tests verts, code 0.
- `npx vitest run` des 4 bancs voisins (rev-einsatzsteuerung-1111/p061-5, parcours-005-1111/p005-06, parcours-065-1111/g4, parcours-092-1111/zeiterfassung-telefon-sichtband) → 4 fichiers, 9 tests verts, code 0.
- Suite complète : non rejouée (aucune ligne de source modifiée).

## Les trois `wc -l` (avant = après)
- src/legacy/App.jsx 22520 · src/styles.js 21440 · src/lib/roles.js 1901

## Fautes routées / patchs
- Boîte du bus : vide au 11.11 04:43Z. Branche a/u-styles-prep-1111 : n'existe pas encore sur origin (aucun PATCHS-STYLES/ à relire).
- F91, F16 : refusées, non rouvertes.

## POINT D'ARRÊT
P061-5 close (déjà dans la base, gardée par banc 3 tailles). En attente des fautes CSS routées (bus) et des patchs du préparateur. Après deploy du train 30 : `git merge origin/coord/train-ecrans-5` (jamais rebase), re-vérifier les trois `wc -l`.
