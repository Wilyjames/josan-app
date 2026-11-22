# v8j 77c114dcad (arbre bfbffb8650) — suites — relevé M6 05:29Z
## suite-A : 1 + 2 + piège (finies)
- P1 : EXIT 1. 1 fichier en échec, 1143 passés, 6 sautés (1150). Rouge : f1-der-knopf ⑥ (double clic), vert seul 7/7 → charge.
- P2 : EXIT 1. 2 fichiers en échec (tl-abwesenheiten-schirm, tl-antraege-schirm), garde de lanceur p015 au chargement, 0 test en échec. Couverts par la passe piège. lotb-kopf et komm-lesen verts.
- PIÈGE : EXIT 0, 6/6 fichiers, 38/38 tests, 0 tentative sortante.
## suite-B : T3 (finie), T4 en cours
- T3 : EXIT 1. 2 fichiers en échec, 1146 passés, 2 sautés (1150) ; 0 pending.
  · lauf4/leser-anker-poser ⑬ (l.198) : ROUGE SEUL → RÉEL. ANKER-APP-A-POSER.md périmé par l'ancre K7 de n°450 → chaîne LAUF-4.
  · garde-p015 : rouge seul, lanceur.
## suite-C : T5 en cours (48 min à 05:26Z)
## suite-D : T7 + T8 (finies)
- T7 : EXIT 1. 2 fichiers en échec, 1145 passés, 2 sautés (1149).
  · lauf4/kontrollen ① (l.73), jour 2026-11-26 : ROUGE SEUL → RÉEL. Fichier de jour différent du générateur (R38, point fixe) → chaîne LAUF-4.
  · lot-d4-kosten-pglite (borne de 300 ms ; mesuré 361,5) : vert seul → charge.
- T8 : EXIT 1. 1 fichier en échec, 1143 passés, 5 sautés (1149). h4-vollbild-am-titel (délai de 90 s) : vert seul 10/10 → charge.
## Remède en cours
Agent M6, chaîne LAUF-4 (étapes 3 à 6) sur 77c1 dans wt-bisect ; puis commit des docs seuls en M6 et avance rapide de la pile.
## suite-B T4 — 05:38Z
EXIT 0. 1148 fichiers passés, 1 sauté (1149). 10368 tests passés, 1 expected fail, 14 sautés. 0 rouge, 0 pending, 0 worker mort.
## Conditions CTRL pour la nouvelle tête (77c1 + artefacts)
Avance rapide ; diff limité aux artefacts générés (vérifié fichier par fichier) ; T3 et T7 rejouées en entier ; ses 52 bancs LAUF-4 ; le reste de la suite sur 77c1 vaut.
