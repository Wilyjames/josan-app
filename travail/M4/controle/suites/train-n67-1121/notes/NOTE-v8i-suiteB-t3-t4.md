# v8i · tranches 3/8 et 4/8 · suite-B (note écrite par M6 d'après son message de 03:45Z)
Tête 3208db2310, arbre 8adc50a7e282d451849db9a1efc861f8391b6165. Worktree propre ; dist vidé ; build 0.
T3 : EXIT=1 · Test Files 1 failed | 1146 passed | 2 skipped (1149) · Tests 1 failed | 10506 passed | 15 skipped. Rouge : parcours-015-1111/garde-p015 l.85, garde de LANCEUR, rouge seul aussi ; son verdict est la passe piège.
T4 : EXIT=1 SANS test rouge · Test Files 1147 passed | 1 skipped · Tests 10363 passed | 14 skipped.
- Erreur : « [vitest-pool]: Worker forks emitted error — Worker exited unexpectedly », au bout de 1752 s.
- 1148 fichiers sur 1149 ont un résultat : UN FICHIER N'EN A PAS.
- B relance la T4 (demande M6 03:45Z). Si le worker meurt encore, B trouve le fichier manquant et le joue seul.
- dokumente-seit-pglite (T5) : CLOS par CTRL, c'est du bruit (code mesuré et banc identiques octet pour octet).

## 03:52Z — T4 : fichier sans résultat = m2-s-realtime/app-state-stempel-pglite.test.js (4 tests « pending », worker mort ; ce n'était PAS des sautés, correction suite-B). Shard 4/8 recalculé : 1149/1149 fichiers présents.
## Verdict CTRL 03:52Z : T4 CLOSE. app-state-stempel-pglite seul sur 3208, 2 passages, 17/17 verts ; 563b..3208 vide sur m2-s-realtime/ et supabase. Le rejeu de B ne bloque plus (il dira seulement si le worker meurt encore).

## T4 REJOUÉE en entier sur 3208 — suite-B 04:16Z
EXIT 0, aucun worker mort, aucune erreur ; durée 1810 s.
- Fichiers : 1148 passés, 1 sauté (1149).
- Tests : 10367 passés, 14 sautés (10381) ; 0 rouge, 0 pending.
app-state-stempel-pglite : seul 17/17, complet et vert dans la passe (+4 tests par rapport à la 1re passe). La mort du worker ne s'est PAS reproduite : charge ou environnement probable, pas de signal.
