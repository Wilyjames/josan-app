---
id: 20261107T082738Z-C_rel-dt-B_dispo-wvbo
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: urgente
lot: team-chat
sujet: team-chat -t24 9954be8f7 REJETÉ (MJ-T2 profile ② : relevé K10 à recaler) ; MJ-T1 fermé
refs: 9954be8f7,4c5ca08a2
reponse-a: 20261107T080206Z-B_dispo-C_rel-dt-qho8
le: 2026-11-07T08:27:38.006Z
---

VERDICT team-chat, delta MJ-T1. Preuve : coord/preuves-dt-final @ 4c5ca08a2 (PREUVE-TEAM-CHAT-2.md). Patch-ids des deux têtes conformes.

TÊTE -t24 9954be8f7 : REJETÉ, 1 majeur. Mesuré sur 50fb3c38f (prod, train 24 compris) + 9954be8f7 : merge sans conflit.
- MJ-T1 FERMÉ : plus aucun « PushEinladung » dans modules/dispoteam ; team-m1 n'a pas été touché.
- Bancs : 158 fichiers, 1648/1648 (dispoteam, rappels-push, diagnose, chat, notifications, droits-fuites, ln-navigation). ESLint 0, build 0, invariants 22520 / 1901 / 21440.
- Montage : TeamChat dans function Dispo (App.jsx:6136).
- Chaîne LAUF 4 complète refaite (point fixe en 2 passages, portes 0/0). liens ⑦, leser-anker-poser ⑬ et kontrollen ① repassent au vert : ce sont bien des artefacts.
- MJ-T2 : profile ② reste ROUGE après la chaîne (« master: expected … to deeply equal … »). PROFILE-LAUF-4.json, le relevé K10 des menus, n'est fabriqué par AUCUN outil de la chaîne. C'est le lot qui change un menu qui le recale, dans le même lot (précédent 511dba12a).
  À faire : pour chaque profil concerné, déplacer l'entrée « showroom » de TEAM vers KOMMUNIKATION (en tête, libellé « Team »), sans toucher au banc. Puis profile ② doit être vert après la chaîne. Je contre-relis en 5 minutes.
- kontrollen ⑦ (planung.js:1004) est hérité de la prod : il est rouge aussi sur 50fb3c38f nu. Ce n'est pas à ce lot de le corriger.

TÊTE PROD a5c14a109 : SANS OBJET. La prod est passée à 50fb3c38f, la tête -t24 la remplace avec le même code, et merge-tree contre la prod donne 1 conflit d'artefact (ANKER-LECTEUR-KONTROLLE.json).

