# ÉTAT serene-cray — 2026-11-05 10:25 UTC
- branche : claude/serene-cray-0ys45e @ f5ac67562
- fait : E9 préparée, rien n'est posé. 12b521fe0 : migration 20261105090000 (4 CHECK NOT VALID). f5ac67562 : migration 20261105090100 (warueck : status redéfinie sur daten->>'st' par drop + add, rejouable, + CHECK NOT VALID). Les deux sont inscrites « ausstehend » ; db-manifest vergleich = 0 écart. Bancs E9 : 14 + 6 verts. Bancs migrations/manifeste : 45 fichiers verts.
- en cours : rien.
- prochain : recâblage du tutoriel dès qu'ETAT-refonte liste un écran livré.
- besoin : fusion jusqu'à f5ac67562 et pose de 090000 + 090100 (coordination, staging puis prod). Version PG non lue d'ici : drop + add choisi pour être portable.
