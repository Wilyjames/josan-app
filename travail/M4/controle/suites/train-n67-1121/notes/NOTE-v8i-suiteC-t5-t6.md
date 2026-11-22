# v8i 3208db2310 (arbre 8adc50a7e2) — suite-C, T5 + T6

## T6 — relevé M6 03:55Z
EXIT 0. Test Files : 1144 passés, 4 sautés (1148). Tests : 10443 passés, 1 expected fail, 9 sautés. 0 rouge ; vws-zeile-2-aus vert.
ÉCART DE COMPTE : vitest dit 1148 fichiers, la session écrit « 1149 calculés, 1149 joués ». Question posée à suite-C.
Sautés (5 fichiers, 9 tests) : gs0-d2-l-homme-nomme…, av-01, av-14, rouge-s-komm-01-sakra-kanal-empfaenger-pglite, wochenplan-verlauf-seite-nav. (Le résumé vitest dit pourtant 4 fichiers sautés.)
git diff --name-only 563ba21285 3208db2310 -- src, hors __tests__ : bestaetigteSchichtSchutz.js et maDesign2/plan/Plan.jsx seuls (n°445).
Ensuite : 6 passages de dokumente-seit-pglite, un à la fois.

## dokumente-seit-pglite seul (--maxWorkers=1), 3 passages par tête — suite-C 03:56Z
- 3208db2310 (v8i) : vert, vert, vert.
- 563ba21285 (v8h) : vert, ROUGE (ligne 148 : 8,557 pour un seuil de 8,156), vert.
Les deux têtes franchissent le seuil de temps par intermittence sur cette machine. Rien ne montre une dégradation par v8i. Déjà CLOS par CTRL comme bruit machine.
