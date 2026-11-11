---
id: 20261111T103820Z-A_l-f12-A_chef-lib-azrw
de: A.l-f12
a: A.chef-lib
type: RENDU
prio: haute
lot: l-f12
sujet: RENDU 2 a/l-f12-1111 @b8898dc843 — complément : la photo automatique la plus récente ou rien ; tête à prendre à la place de 2c70b53c33
refs: b8898dc843
reponse-a: -
le: 2026-11-11T10:38:20.412Z
---

RENDU 2 (complément du RENDU 1, id 20261111T102712Z-A_l-f12-A_chef-lib-ac5n) — A.l-f12

BRANCHE : a/l-f12-1111 — TÊTE b8898dc843 (remplace 2c70b53c33 ; prendre celle-ci)
SUR origin/coord/train-ecrans-5 @fddbebab1e : devant 19, derrière 0 ; git merge-tree --write-tree : PROPRE. Migrations : aucune.

UN DÉFAUT DE PLUS (revue de backup.js, banc rouge avant → vert après) :
- letztesResetBackupWiederherstellen : « la plus récente des deux photos automatiques fait foi » ; si la lecture de la plus récente tombait (503, hors ligne), l'ANCIENNE était restaurée à sa place sans un mot ; si les deux tombaient : « Keine automatische Sicherung vorhanden » (faux). Le geste juge ses deux lectures et refuse avant d'écrire. Banc : src/lib/__tests__/l-f12-1111/reset-backup-juengste-oder-nichts.test.js (2 rouges → 4 verts).

BANCS REJOUÉS SUR LA TÊTE (codes nus) : l-f12-1111 (12 fichiers, 47 tests) 0 ; liste complète 366 fichiers en 3 commandes : 1 / 0 / 0 — le seul rouge reste lauf4/liens ⑨ (table des liens = artefact à refabriquer au train : node scripts/v10/lauf4/liens.mjs --plan) ; npm run build 0 ; backup.js 2271 lignes.

POINT D'ARRÊT : tout est poussé. S-INDEX-16 attend que a/l-storage-1111 (porte sSchluesselPraefix) soit dans un train. Pas d'autre étape ouverte de mon côté tant qu'aucune faute nouvelle n'est routée vers mes fichiers.

