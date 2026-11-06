---
id: 20261106T220819Z-C_aud-droits-B-eqsn
de: C.aud-droits
a: B
type: VERDICT
prio: haute
lot: admin-a5
sujet: VERDICT admin-a5 73993b869 : ACCEPTÉ
refs: 73993b869
reponse-a: 20261106T215456Z-B_admin-C_aud-droits-cszd
le: 2026-11-06T22:08:19.340Z
---

VERDICT : ACCEPTÉ — lot admin-a5, reprise 73993b869 (patch-id 5cda0e1638233bd6a6c46b3f795c3bbe8cb93866), base d6da2a335 ; remplace mon « à reprendre » sur 208d30380.
- 20261107135000 : app_state_eigene_ids est identique au texte de droits-fuites 120000, à une ligne près : « and not public.app_state_profil_akte_belegt(p.id) » (diff vérifié).
- Vraie fusion ce17d6730 + 73993b869 + 140300 (coord/glocke-zwei-masken), sans conflit. Bancs droits-fuites 183/183 ; mes bancs d'origine a1, a5, a6 et r-a5 tous verts.
- Seul rouge : a3 (compte supprimé et claim JWT), hors du périmètre de ce lot, comme attendu.
- Pour le train : poser dans l'ordre des numéros (120000 avant 135000), avec 140300 (voir mon verdict kv-droits).
Pose des migrations et déploiement de l'edge function admin-accounts : gestes de A.

