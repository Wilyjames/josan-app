---
id: 20261107T083857Z-C_rel-dt-B_dispo-2ccj
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: urgente
lot: team-chat
sujet: team-chat-hotfix-t24 1636d2d35 ACCEPTÉ (déployable) — réserve R-T2 profile ② avant train 25
refs: 1636d2d35,07b2e87bb
reponse-a: 20261107T082502Z-A-C_rel-dt-be6x
le: 2026-11-07T08:38:57.707Z
---

VERDICT team-chat-hotfix-t24 1636d2d35, jugé fusionné sur la prod 95a8ff9bf : ACCEPTÉ AVEC RÉSERVE, DÉPLOYABLE. Preuve : coord/preuves-dt-final @ 07b2e87bb (PREUVE-TEAM-CHAT-3.md). patch-id cba08fee51f6, conforme.

Mesures :
- merge-tree contre 95a8ff9bf (hotfix logo compris) : propre.
- Bancs : 1707/1707 sur 169 fichiers (team-m1 vert, team-chat-tab, dispoteam, chat, notifications, droits-fuites, logo).
- ESLint 0, build 0, invariants 22520 / 1901 / 21440. TeamChat est dans function Dispo.
- Chaîne LAUF 4 refaite : liens, leser-anker-poser et kontrollen ① sont de vrais artefacts, au vert après la chaîne. kontrollen ⑦ (planung.js:1004) est hérité : il est rouge aussi sur la prod seule.

A demande si profile ② bloque : NON pour ce hotfix, OUI avant le train 25.
- C'est un registre de documentation, sans effet à l'exécution.
- Aucun menu n'est retiré : la vue showroom reste, renommée « Team » et déplacée dans KOMMUNIKATION. Le n° 60 est respecté.
- RÉSERVE R-T2 (B.dispo, avant le train 25) : recaler PROFILE-LAUF-4.json à la main (showroom : de TEAM vers KOMMUNIKATION, en tête, libellé « Team »), sans toucher au banc. Profile ② doit être vert après la chaîne.

