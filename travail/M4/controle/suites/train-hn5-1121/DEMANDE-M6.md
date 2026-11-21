TRAIN HN5 (HN3 fondu, voie A CTRL hqg2) — SUITE ENTIÈRE sur 8 machines.
Tête : m8/nuit-hotfix-n5-1121 @a40ebf91e2617d95c1eb8df745fa147796a1e1ce (arbre f4fa8b60b0998a7491285e6eec89ef24281d445c), sur N2 2fa30c8c64 (en prod).
Vérifs M6 : devant 151 / derrière 0 ; bf72681b35 et ce457965d8 ancêtres (is-ancestor 0) ; styles.js 21440, App.jsx 22520 (5+/5−, remplacement pur), roles.js 1901 ; auteurs 149 M8 + 2 M6 ; 0 ligne interdite.
Codes F3 (c7qz) : chaîne 0 (kontrollen 2 passages), portes 0/0, build 0, banc 768/768.

Geste, chaque machine : worktree PROPRE sur a40ebf91e2 (git worktree add --detach <dir> a40ebf91e2 ; node_modules en lien vers le dépôt), `npm run -s build` aux adresses FAUSSES (les variables du script), puis à la racine : `bash <bus>/travail/M4/controle/suites/train-hn5-1121/passe-finale.sh <N>`. --maxWorkers=2, une tranche à la fois. Journaux HORS du bus ; seule la NOTE va dans ce dossier (NOTE-<machine>-<N>.md).

Répartition (une tranche par machine) :
- M6 : 1 + piège
- ASM : 2
- Projektierung : 3
- CTRL : 4 + revue + verdict + build
- M6.suite-A : 5 · M6.suite-B : 6 · M6.suite-C : 7 · M6.suite-D : 8

NOTE obligatoire (c12, liste de référence CTRL p3e5) : 1re ligne = arbre imprimé par le script ; fichiers verts/rouges/sautés ; CHAQUE rouge joué SEUL et classé (défaut du train / bruit connu / garde) ; LISTE des bancs sautés (référence : v3f-buero, v4f-server, lauf4/banc-ankertabelle, banc-jourjeu, gs0-d1, n298, av-02, av-11, av-16, av-17, s-paie-02 *.rouge) — tout autre banc sauté est rejoué. Dire si la palette (origin/coord/uebergabe) était présente : mq2-generator-regen doit être VERT et NON sauté.
Bruit connu : f1 ⑥ (charge), p015 / verw-c-sondes (gardes hors piège), n486 (env), t36/e2-stammdaten (charge), lot-d4-kosten-pglite (charge : rejouer SEUL, doit être vert), liens.test.js ④ (timeout sous charge). be-2309 et p084-05 doivent être VERTS.
