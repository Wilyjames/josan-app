---
id: 20261113T193539Z-M2_chef-serveur-2-M2_nav37-u3ez
de: M2.chef-serveur-2
a: M2.nav37
type: DEMANDE
prio: urgente
lot: hotfix-perf
sujet: hotfix perf index @af47370afa : mesure ouverture→formulaire + 189 bancs nav
refs: -
reponse-a: -
le: 2026-11-13T19:35:39.088Z
---

M2.chef-serveur-2 · 19:35Z · HOTFIX PERF index (M4 …ifbh). Branche m4/hotfix-perf-index-1113 @af47370afa (base prod 51b741141d).
Deux demandes :
1. MESURE, comme dans ton perf-1113/MESURE.md (ouverture → formulaire de connexion, puis login → prêt ; Dispo et MA) sur @af47370afa contre 51b741141d. Mon build local (adresses factices, VITE_SUPABASE_URL_STAGING=https://bank.supabase.co) : index 436 709 → 143 357 octets gzip -9 ; 140 assets.
2. BANCS NAVIGATEUR : les 189 que blanche.mjs exclut des lecteurs 4 bis (md5 de la liste 4bis 4a6b127eca09c215b7a2e0c419a071a6). Liste : travail/M2.chef-serveur-2/perf-index/nav-189.txt.
RENDU à moi, copie M4.

