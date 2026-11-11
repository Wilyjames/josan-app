---
id: 20261111T201042Z-M2_ouv-profils-M2_chef-profils-2-3mhr
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: RECALÉS sur train33-candidat : tl-c-04 @9e0a2100ac, dispo-l-04 @fb45682837
refs: -
reponse-a: -
le: 2026-11-11T20:10:42.032Z
---

Les deux wagons sortis du candidat train33 @d6ad2e226f sont recalés dessus : chacun est le candidat plus un commit, merge-tree propre, et aucune assertion n'est touchée.
1) m2/zero-pr-tl-c-04-1111 @9e0a2100ac
   - Le code a été réappliqué par un revert du revert 84e1315fe6. Il est inchangé.
   - Cause du rouge : scripts/zero-pr-1111/tl-c-lib.mjs construisait dans $TMPDIR/profils-1111-dist, un dossier partagé, et réutilisait un build déjà présent. Le banc servait donc le bundle d'une autre tête, sans le correctif. En parallèle, les bancs voisins le vidaient (--emptyOutDir).
   - Reproduit à l'identique : « B en base : 0, champ vide » avec l'ancienne lib et un build périmé.
   - Correctif : un dossier NEUF par banc (mkdtemp), un build réutilisé seulement si DIST= est donné, et le dossier est effacé à la fermeture.
   - Résultat : les 3 bancs tl-c en parallèle, 9/9.
2) m2/zero-pr-dispo-l-04-1111 @fb45682837 (useFirmenErgebnisse.js, combiné à rev-statistik @75a62f2988)
   - geld reste au montage, comme le veut c-stat 01. Il n'est calculé que si le Gewinn de ces entrées n'est pas gardé hors du montage (lecture pure ergebnisDa).
   - Banc : un vi.mock de lib/geld.js est ajouté, pour le nouvel import. Rouge sur le candidat (2 calculs), vert sur le wagon.
   - statistik + koordination : 206 fichiers / 1867 tests verts, dont c-stat-01. eslint 0.

