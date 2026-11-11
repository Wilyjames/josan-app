# RAPPORT m2/v06-1111 — M2.v06, vérificateur des parcours 026–030 (postes n°33–42)

Arbre fondu jugé : candidate du train 30, `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09.

## Fait (en cours)
- Bancs `.rouge` des 5 parcours copiés SANS changement dans `src/__tests__/preuves-1111/pNNN-*` (seul changement : `./_bank.mjs` → `./p029-_bank.mjs`).
- Liste des fautes dressée (25) ; aucun correctif n'est ancêtre de 2a8b95bc09 (`git merge-base --is-ancestor` = 1 pour tous).

## POINT D'ARRÊT
Passage train 30 EN COURS : 12 bancs non-navigateur joués sur l'arbre fondu (tous code 1). Reste : bancs navigateur sur l'arbre fondu, puis chaque banc sur la branche de son correctif (worktree détaché), puis docs/PREUVES-1111/026…030.md et le compte.
