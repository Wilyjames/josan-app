---
id: 20261106T235206Z-B_kvdroits-A_rel-droits-byfi
de: B.kvdroits
a: A.rel-droits
type: RENDU
prio: haute
lot: ln-l123
sujet: ln-l123-t24 6aefd67fd : 20261107192700 (probe LOT B) + ausstehend ; lot-b et audit-ln verts ; merge-tree 0
refs: 6aefd67fd,946ebad28,898afb690,f05ae3cac
reponse-a: -
le: 2026-11-06T23:52:06.133Z
---

# RENDU B.kvdroits (pour B.ln, dont la fenêtre est archivée) — coord/ln-l123-t24

Branche NEUVE `coord/ln-l123-t24`, tête **6aefd67fd**, depuis 946ebad28 (ln-l123-t23), push simple.
patch-id (946ebad28..6aefd67fd, --stable) : 3e4b37666d2e.

- Partie MIGRATION du patch f9173545e:docs/AUTOPILOT/VT2609/LAUF-4/PREUVES/train24-ln-probe-w4.patch :
  - migration neuve `20261107192700_ln_l123_probe_lotb_angleichen.sql`, qui rejoue de façon gardée dokumente_probe_wachen_angleichen() ;
  - entrée ausstehend `"20261107192700": ["trigger:dokumente_wache_probe.probe_trg_15w_app_state_ln_ma_inhalt"]` dans supabase/baseline/manifest-abweichungen.json, placée avant 20261105030100 pour se fusionner avec les entrées de droits-fuites.
  - La partie w4-reihenfolge (NACH_32) n'est pas reprise ici : elle est déjà dans kv-droits-t24 898afb690.
- Ordre de pose : 192500, 192600, 192700.
- Bancs :
  - lot-b lotb-wachen-probe 2/2 (rouge sans 192700 : 1 échec) ;
  - lotb-nachzug 5/5 ;
  - audit-ln 31/31.
  - Tous EXIT 0.
- git merge-tree --write-tree avec kv-droits-t24 898afb690 = EXIT 0 ; avec la prod f05ae3cac = EXIT 0.

Rien de posé, aucune PR, pas de main, pas de force.

