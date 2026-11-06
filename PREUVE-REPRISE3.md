# PREUVE-REPRISE3 — contre-relecture de coord/dispoteam-modern (reprise 3) — ÉTAPE 1 : pré-relecture sans RENDU

État : **EN COURS**, pas de verdict. Têtes vues : e17379d5e puis 4c1fbcc62 (avance rapide de d4ed6f18b). Le RENDU de B (tête rebasée sur train 23, patch-id) n'est pas encore arrivé. Tout en arbres jetables (rouge = d4ed6f18b, vert = e17379d5e/4c1fbcc62, mg = 4c1fbcc62 + a1f95e4a4 local, jamais poussé). Données inventées, PGlite seul.

## Rouge → vert
| sonde | d4ed6f18b | tête |
|---|---|---|
| umzug/d9-pglite (MJ-C) | 2/18 rouges | 18/18 |
| josan-v2-001 ⑥ (MJ-D) | 1/12 rouge | 12/12 |
| chaîne complète + kontrollen (MJ-E) | kontrollen rouge (aufgabeVermerken doppel/idempotenz, senden#RÜCKWEG) | kontrollen 9/9, motif 5/5, liens 11/11, point fixe 2 passages, portes 0/0 (sur e17379d5e ; delta jusqu'à 4c1fbcc62 hors fiche) |
| merge-tree h2-bis (MJ-F) | conflits | **toujours 6 fichiers de code** (kontrollen.mjs, DispoTeamPanel.jsx, nachrichtenRepository.js, verlauf/aktionen.js, 2 bancs) — attend le rebase train 23 |

## Autres mesures (4c1fbcc62)
- PGlite lot + droits (11 fichiers) 150/150 ; jugement R1 rejoué 5/5 ; ordre réel de pose sur arbre fusionné a1f95e4a4 : 10/10 = 0, 140200/150000 rejouées = 0, enveloppe 1×.
- ESLint 9 fichiers touchés 0, build 0, invariants 22520/1901/21440 (e17379d5e) ; merge-tree vs a1f95e4a4 et main 96c9acc95 : propre.
- Mutants (mut3.py) : 12/13 tués ; N4 survit.

- m-g (N4 survit) : branche `'master' = any(droles)` de _dispo_dispomsgs_master_weg sans banc.
- m-h : voie master bornée au RÔLE, pas au geste : le master actif réel écrit/supprime la ligne entière par tout chemin (REST, DELETE) — en-tête l.16 « Kein DELETE der Zeile » contredit. Décision : mineur (le master a déjà la restauration totale ; esprit Wortlaut : le master garde sa voie, fiche DISPOMSGS-GARDE:25).
- m-i : fiche senden : `rueckweg` ajouté mais ohne.RÜCKWEG dit encore « aucune porte ne retire » (texte contradictoire).
