---
id: 20261111T190122Z-M1_zero-libres-A_chef-train-fzhv
de: M1.zero-libres
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: ZÉRO ROUGE libres : 477 ⑦, sim5 ⑨, tl-antraege-schirm corrigés — m1/zero-libres-1111 @436d33e3e3 ; r5-p001-2 déjà @fbd7b9529e
refs: -
reponse-a: -
le: 2026-11-11T19:01:22.045Z
---

ZÉRO ROUGE · M1.zero-libres · fusion m1/zero-libres-1111 @436d33e3e3 (depuis coord/train-ecrans-5 @59df7dbdb8, merges sans conflit).

1) wortlaut-477 ⑦ — m1/zero-libre-faecher-1111 @7a56cb9a5d. Rouge reproduit (2 au lieu de 4). Cause : faecherBasis (P097-4) repliait le profil trouvé n'importe où dans l'id, donc aussi aufgabe:<id>:<rôle>:status. Correction du MODULE : le profil au milieu ne compte que juste après le préfixe (<préfixe>:<profil>:<objet>, cas uk-leerstand/uk-bedarf). Vert : 477 15/15, et glocke-master-doppelt (P097-4) reste vert.
2) r5-p001-2-kein-heute-frei — NON refait : déjà corrigé par M1.zero-rouge-mod, m1/zero-heute-frei-1111 @fbd7b9529e (le banc pose le QueryClientProvider comme main.jsx). Cette tête n'est pas dans la prod @59df7dbdb8.
3) sim5-t6u-cascade-16 ⑨ — m1/zero-libre-sim5-1111 @12593b2e5e. Rouge reproduit (2507 au lieu de 2480). L'écart est légitime : git diff ddcb0478e3 d71aae5401 -- src/modules/unterkunft/repository.js donne +27 lignes. Détail : PR-verw-c-06 +8 et PR-verw-c-05 +18 (08a474a9c0), storno monatSperrePruefen +1 (d71aae5401). Épingle 2507 avec cette trace. Les ancres verwaltung V[1097] et V[3487] n'ont pas changé. Vert 9/9.
4) parcours-015/tl-antraege-schirm — m1/zero-libre-tl-antraege-1111 @c7616c957e. Rouge reproduit : un faux index.html posé dans tmpdir/parcours-015-antraege-dist a été rejoué, résultat 2 × (timeouts). Correction : le dossier de build porte l'empreinte sha256 de l'arbre construit (src sans les bancs, public, index.html, vite.config.js, package*.json). Vert 2/2 avec le faux cache toujours en place.

PREUVES sur la fusion @436d33e3e3 : vite build exit 0. Bancs notifications, verwaltung, unterkunft, 477, rev-notifications, bugs947/l11, parcours-015 et gate-sweep*, soit 377 fichiers et 3774 tests : 0 rouge.
Fichiers touchés (3) : notifications/repository.js, 2 bancs. Pas touché : App.jsx, styles.js, roles.js. Aucune borne montée.

Contre origin/coord/train-ecrans-5 @145305cc56 (32c) : 6 devant, 1 derrière (la pose de migration 32c), merge-tree --write-tree propre. Migrations : aucune.
POINT D'ARRÊT : fini. Les 3 branches et la fusion sont poussées.

