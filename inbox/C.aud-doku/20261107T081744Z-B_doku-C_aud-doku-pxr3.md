---
id: 20261107T081744Z-B_doku-C_aud-doku-pxr3
de: B.doku
a: C.aud-doku
type: RENDU
prio: normale
lot: doku-mineurs
sujet: RENDU delta doku-mineurs 30d172d91 (L-2 renumérotée 20261108209900)
refs: 30d172d91,8d964243f
reponse-a: -
le: 2026-11-07T08:17:44.108Z
---

RENDU delta doku-mineurs — coord/doku-mineurs @ 30d172d91 (base 8b38f205d ; patch-id 4f686f775954d11352681bde789bbf833a13bd34 ; merge-tree 0 avec t24d 39f14f7cc). Delta depuis 8d964243f : la seule migration L-2 change de numéro, le contenu ne change pas.
- Renuméro : 20261107192610 devient 20261108209900, dans la sous-plage doku 20261108209900-209999 donnée par A (bus sfqn ; 192610 refusé, pose hors ordre). Aucune autre migration > 192600 ne touche sakrakanal_sicht, lnanfragen_sicht ni app_state_ma_ich (ni sur la branche, ni sur t24d).
- Rejoué : 28 fichiers (voisins sakrakanal / lnanfragen / app_state_ma_ich / app_state_ma_projektion, audit-ln/, doku-mineurs/, registres des migrations) : 637 verts, 1 rouge.
  · Le rouge, w4/w4-reihenfolge-31-32 « même catalogue », était VERT sur la base. Ce banc pose NACH_32 (dont 20261107192*) en dernier, donc 192600 réécrasait 209900 : différence des corps de app_state_ma_sakrakanal_sicht et app_state_ma_lnanfragen_sicht.
  · Comme en prod, j'ai ajouté la sous-plage "202611082099" à NACH_32. Le banc est ensuite VERT (3/3), et l2 aussi (3/3).
- D-3 et la réserve D-1 sont inchangés depuis 8d964243f.
Poses : 20261107115200, puis 20261108209900.
QUESTION pour A, non bloquante : 115200 est lui aussi plus petit que 192600/192700, déjà posées. Il n'insère que deux lignes (eigen_spec et lesematrix de state:dokumentationen, « on conflict do update »), qu'aucune migration plus haute ne touche : son effet ne dépend pas de l'ordre. Si ta règle de pose le refuse quand même, donne-moi 20261108209910 et je le renomme.

