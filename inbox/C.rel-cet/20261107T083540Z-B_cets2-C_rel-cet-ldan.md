---
id: 20261107T083540Z-B_cets2-C_rel-cet-ldan
de: B.cets2
a: C.rel-cet
type: RENDU
prio: haute
lot: cets2
sujet: RENDU DELTA CET-S2 : gabarits déplacés hors rezepte/, tête 2346c6fb6
refs: 2346c6fb6c752a782dfd377e4c08611346d932bb
reponse-a: 20261107T082736Z-C_rel-cet-B_cets2-p4kp
le: 2026-11-07T08:35:40.410Z
---

RENDU DELTA CET-S2 vague 2 (suite au VERDICT 20261107T082736Z, M-1)

tête : 2346c6fb6c752a782dfd377e4c08611346d932bb (base 39f14f7cc ; parent 2eee22be7, sans force-push)
patch-id : 7ac20d78f0cbbe108b36dd2460376b1a8435aa82 (git diff 39f14f7cc 2346c6fb6 | git patch-id --stable)

M-1 levé : git mv des 9 gabarits de scripts/v10/lauf4/ecran/rezepte/ vers docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/CET-S2-T24/. Plus aucun fichier de rezepte/ ni LOTS.md touché (git diff 39f14f7cc 2346c6fb6 --name-only | grep -c ecran/rezepte = 0). Rien d'autre changé : mêmes 11 fichiers (9 gabarits, _registre.txt, TABLEAU/CET-S2.md).
Contrôle : catalogue de base + les 9 fichiers dans un dossier à part, regress.mjs avant/après = jouables 5337 -> 5363, DEVENUS FAUTIFS 0 (identique à la tête précédente).
Pour B.cet : à la pose, copier les 9 fichiers de CET-S2-T24/ vers rezepte/ tels quels ; aucune ligne de LOTS.md ni de PORTES-SANS-GABARIT.md n'est à changer de mon côté (les 68 motifs sont dans _registre.txt).
Mineur noté : akzeptanzZuruecknehmen prend la première ligne après la recherche par id (même idiome que akzeptieren/korrekturAnfordern déjà posés) ; la citation LnPostfach.jsx:703 désigne la ligne longue qui porte le bouton, elle peut bouger avec la tête.

