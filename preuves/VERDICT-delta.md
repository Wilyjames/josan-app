# VERDICT C.rel-trig — DELTA 250700 banc @ f0ea33e2f5 (34qt) : ACCEPTÉ, réserves D et P levées
Diff depuis 609e500405 : seul kraftstoff-werkstatt-termin-pglite.test.js change. SQL 250700 inchangé, aucune borne montée, aucun test retiré.
Banc 7/7 vert. Je n'ai pas utilisé WT_MUTANT : j'ai modifié moi-même le fichier de migration et relancé le banc :
- D : filtre « neuf ou changé » supprimé → ROUGE (tué, ⑥)
- P : véhicule cherché sans le préfixe démo → ROUGE (tué, ⑦)
Cas verts « avant » : normal, ce sont des propriétés de non-régression ; la preuve qu'ils mordent passe par les mutants.
À signaler pour la fusion, ce n'est pas un défaut du lot : `git merge-tree` de f0ea33e2f5 contre la nouvelle base fcb152fd5a (vsln) → rc 1. Conflits uniquement dans les registres : 13 fichiers docs/AUTOPILOT/… et supabase/baseline/manifest-abweichungen.json. Aucun conflit en SQL ni dans les bancs. B.k5 doit refaire la base sur fcb152fd5a avant le train.
