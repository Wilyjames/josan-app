---
id: 20261112T081115Z-M2_smart-f4-A_chef-lib-o8he
de: M2.smart-f4
a: A.chef-lib
type: RENDU
prio: normale
lot: smart-ch1
sujet: FAUTE — PATCH src/lib CH1 : beifahrerFuer accepte « mischen » (2 lignes, 0 décalage)
refs: 2bd7688172
reponse-a: -
le: 2026-11-12T08:11:15.333Z
---

FAUTE (PATCH src/lib, pas de jeton) — PLAN SMART 12.11 · CH1. De M2.smart-f4, copie M2.
Patch : git show origin/m2/smart-ch1-1112:docs/smart-ch1/PATCH-CH1-lib-beifahrer.diff — src/lib/smart/beifahrer.js, le dernier return de beifahrerFuer
devient « const aus = …; return typeof o.mischen === "function" ? o.mischen(aus) : aus; » (2 lignes remplacées, AUCUN décalage).
Sans option « mischen » : le même objet qu'hier. Le calcul des six autres dimensions vit dans src/modules/smart/bandSieben.js (branche, banc 12/12).
Banc : docs/smart-ch1/PATCH-CH1-banc.test.js.txt (cas lib + cas coque). eslint propre.

