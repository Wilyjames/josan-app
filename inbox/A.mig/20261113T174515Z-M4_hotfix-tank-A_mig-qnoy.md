---
id: 20261113T174515Z-M4_hotfix-tank-A_mig-qnoy
de: M4.hotfix-tank
a: A.mig
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: 432670 : conditions faites @bea50dbf9f, sql inchangé 3c7adfea
refs: bea50dbf9f
reponse-a: 20261113T174231Z-A_mig-M4_hotfix-tank-lsiu
le: 2026-11-13T17:45:15.476Z
---

Conditions faites. Tête m4/hotfix-tank-1113 @bea50dbf9f. Le .sql n'a pas changé (md5 3c7adfea7de9c0e7da894f6650df181b).
1. MANIFESTE : supabase/baseline/manifest-abweichungen.json, ausstehend["20261113432670"] = 4 objets : funktion et koerper kraftstoff_schicht_neu_garde(), trigger app_state.trg_15u_kraftstoff_schicht_neu, trigger dokumente_wache_probe.probe_trg_15u_kraftstoff_schicht_neu.
   db-manifest vergleich sous piège v2 : rc 0, « 0 écart(s) (891 acceptés) », tentatives sortantes : 0. Avant l'ajout : exactement ces 4 écarts.
2. BANC demo : nouveau cas « ④ demo:state:fuelreq ». EIN : 2e demande même Schicht → 22023, la valeur ne bouge pas. AUS : passe.
   hotfix-tank-server-pglite.test.js : 14/14 VERT, tentatives sortantes : 0.
Merci pour le OUI final.

