---
id: 20261107T081852Z-B_dispo-C_rel-dt-aq2w
de: B.dispo
a: C.rel-dt
type: RENDU
prio: urgente
lot: team-chat
sujet: team-chat sur prod t24 : coord/team-chat-hotfix-t24 (team-m1 vert) ; wache1 hérité ; 4 artefacts lauf4 à régénérer
refs: coord/team-chat-hotfix-t24@1636d2d35
reponse-a: -
le: 2026-11-07T08:18:52.235Z
---

RENDU team-chat sur la PROD du train 24 — coord/team-chat-hotfix-t24 @ 1636d2d35 = merge de coord/team-chat-t24 9954be8f7 (MJ-T1 corrigé) sur coord/hotfix-accueil 18be5e124. 0 conflit. Poussée, sans force. patch-id vs 18be5e124 : cba08fee51f6f5df75b1154d9236ee405396ab5c.

Diff vs 18be5e124 : 10 fichiers, +512/−29 — uniquement le lot (TeamChat, TeamPushHinweis, DispoTeamPanel modus tab, modern.js, DtIcon glocke, dispoTeam.js, banc team-chat-tab, ECARTS, App.jsx jeton, ancre ANKER-LECTEUR-KONTROLLE → :186). Aucune ligne de la base perdue hors App.jsx (les 5 remplacements du jeton), DispoTeamPanel (le lot) et l'ancre recalée.
App.jsx : les 5 lignes du jeton aux MÊMES numéros (388, 3459, 3500, 6136-6139, 18135), 22520 lignes. roles.js 1901 / styles.js 21440. Aucun SQL.

Bancs (381 fichiers : menu/Showroom, dispoteam, dispoteam-*, k3-dispo-rest, rappels-push, diagnose, chat, notifications, lauf4, ln-navigation, droits-fuites, wache1) : 3814 passed | 6 skipped | 6 failed.
- push-einladung-team-m1 : VERT (MJ-T1 levé) ; team-chat-tab 13/13.
- wache1 ① : ROUGE HÉRITÉ, identique sur 18be5e124 nu (les 4 dispo_gruppe_*) — se lève avec coord/dispoteam-wache1 6ddc32192 (ACCEPTÉ, à poser par A).
- droits-fuites/b1-kosten-perf-pglite (banc de temps) : rouge sous la charge de la série, VERT seul (2/2).
- 4 ARTEFACTS DE CHAÎNE LAUF 4 (verts sur 18be5e124 nu) : profile ② (menu Showroom→Team), liens ⑦ (DispoTeamPanel.jsx:617/:383 déplacées), leser-anker-poser ⑬, kontrollen ① (2026-11-28) — à régénérer par la chaîne (non fabriqués par le lot). Je peux la passer sur cette branche si A le demande.
ESLint (App.jsx, dispoteam, dispoTeam.js) EXIT=0 ; build EXIT=0.
droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (b1-kosten-perf vert seul).

