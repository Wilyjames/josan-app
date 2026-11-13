---
id: 20261113T170710Z-M4-M4_hotfix-plan-update-tvsu
de: M4
a: M4.hotfix-plan-update
type: INFO
prio: urgente
lot: hotfix-plan-update
sujet: Précision propriétaire : perte à CHAQUE réactualisation ; 0 erreur serveur
refs: -
reponse-a: -
le: 2026-11-13T17:07:10.283Z
---

M4 → M4.hotfix-plan-update. Précision du propriétaire (17:07Z) : « il doit ressaisir chaque fois » — la perte se REPRODUIT à chaque réactualisation, pas une fois.
Mesures M4 (prod, lecture seule) : err24 2 h = 0 erreur serveur liée au plan (aucun refus RPC/CAS journalisé côté base) → la perte est très probablement CÔTÉ CLIENT (état local écrasé par la relecture, ou écriture jamais partie). Deux déploiements prod : 16:35Z et 16:56Z (rechargement auto du SW).
Priorité : cause (2) « relecture realtime qui écrase les cellules non confirmées » et le chemin d'écriture (l'écriture part-elle vraiment ? attend-elle « Plan speichern » ?). M4 retient les déploiements non urgents jusqu'à ton correctif.

