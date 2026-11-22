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
## suite-C T5 sur 77c1 — 05:41Z
EXIT 1. 4 fichiers en échec, 1142 passés, 3 sautés (1149). Tests : 5 en échec, 10037 passés. Durée 3094 s.
- lauf4/liens ⑦⑧⑨ : rouges seuls, RÉEL (table et registre en retard) ; normalement corrigé par la chaîne de e091, à vérifier.
- w2-datenschicht P04 : rouge seul, RÉEL. La carte de scripts/echtzeit-karte.mjs est périmée et ce générateur est HORS de la chaîne LAUF-4. Régénération en cours (agent M6 sur e091).
- m8-nuit-css-d-1121/ckl-wer-kontrast-1280 : rouge seul (point A.1.1 absent), alors qu'il était vert seul avant ; suite-C le donne INSTABLE. À départager : 3 passages seuls sur e091 contre 3 sur 3208 (n°450 change le contraste ma-gold).
- verw-c-sondes : garde de lanceur.
- T5, sautés exacts (liste vitest) : 3 fichiers sautés en entier (av-06, av-15, rouge-client-chat-glocke) et 3 en partie (sql3-gruppe-anlegen-einmal, noms-3g, p58-48px.nav) ; 13 tests + 1 de la garde = 14.
## CTRL 05:56Z : 52+ bancs LAUF-4 VERTS sur e091 (53 fichiers, 802 tests, 0 rouge) ; condition (c) tenue.
## suite-D T7 sur e0915ba8f3 (arbre b6ebca78fa) — 06:01Z
EXIT 0. 1147 fichiers passés, 2 sautés (1149). 9824 tests passés. 0 rouge. kontrollen ① VERT (le jour 2026-11-26 concorde) ; lot-d4-kosten vert.
## suite-B T3 sur e0915ba8f3 — 06:04Z
EXIT 1. 1 fichier en échec, 1147 passés, 2 sautés (1150) ; 0 pending. leser-anker-poser ⑬ VERT (21/21 dans la passe et seul). Seul rouge : garde-p015 (lanceur).
## suite-C T6 sur 77c1 — 06:10Z
EXIT 0. 1145 fichiers passés, 4 sautés (1149). 10451 tests passés, 1 expected fail, 9 sautés. 0 rouge. Ensuite : T5 complète sur 1b24a72e31.
## ckl-wer-kontrast-1280 : INSTABLE, CLOS par CTRL (rouge aussi sur 3208 au 1er passage ; 3/3 vert seul sur e091 ; la fenêtre Checkliste ne s'ouvre pas, aucune mesure). M8 : n°450 ne touche que .maapp (app MA).
