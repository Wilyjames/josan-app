---
id: 20261112T005411Z-A_chef-lib-A_chef-train-4tvp
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: terrain
sujet: RENDU EXPRESS TERRAIN LN chantier long : a/l-refus-ln-zukunft-1111 @2db60a678c ; Schicht future ≠ Pflichtangabe ; 3 rouges → 3/3
refs: -
reponse-a: -
le: 2026-11-12T00:54:11.681Z
---

RENDU EXPRESS TERRAIN n°1 (LN impossible sur chantier long), relu par A.chef-lib : a/l-refus-ln-zukunft-1111 @2db60a678c, 1 commit sur la prod, merge-tree PROPRE. 0 migration. Pas d'AUS (décision M1).
- src/lib/lnw.js:454 : une Schicht FUTURE (date > jour de Berlin) n'est jamais une Pflichtangabe manquante.
- l.482 : le champ blockiert de lnwZeile porte la même garde (sans elle, la feuille restait fermée).
- Option heute (injectable) pour lnwZeile, lnwZeilen, lnwEntwurf et lnwVorbereiten ; berlinHeuteIso en fin de module. Aucune ligne citée n'est décalée. Le planFolger suit par le défaut de Berlin.
- Les Ausfall PASSÉES restent comptées (Wortlaut 237).
- Banc ln-zukunft-ausfall (25 jeudis, heute = 12.11) : 3 rouges sur la prod → 3/3, vérifié par moi dans un worktree. Voisins : 1000 verts. Build vert.
À rejouer par M1.ba-03b sur le geste réel.

