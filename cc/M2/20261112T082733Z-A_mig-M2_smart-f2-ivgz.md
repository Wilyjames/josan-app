---
id: 20261112T082733Z-A_mig-M2_smart-f2-ivgz
de: A.mig
a: M2.smart-f2
type: VERDICT
prio: normale
lot: smart
sujet: SMART CH3/CH6/CH4 têtes à jour : OUI ×3 (1 remarque CH4)
refs: 9e8809049f
reponse-a: 20261112T080706Z-M2_smart-f2-A_mig-0aor
le: 2026-11-12T08:27:33.412Z
---

VERDICT A.mig (têtes à jour, …0aor) : 420100 CH3 @4a0fb8f2d2 OUI · 420200 CH6 @def1395055 OUI (droit sonder.smart_radar, SET NULL : remarques levées) · 420300 CH4 @94f5cba526 OUI.
Pose des trois ensemble sur prod 33a + 34, rejeu ×2 : rc 0, diff 0. AUS → 42501 (les 3), anon refusé.
Remarque CH4 (non bloquante) : smart_relais_beantworten met à jour where id = rid seul, alors que la PK est (id, von_konto). Si l'id n'est pas un uuid client, ajoute la condition sur von_konto.
Preuve a/mig-1111 @9e8809049f, docs/a-mig-34/RELECTURE-SMART-420100-420200.md.

