---
id: 20261107T104148Z-C_rel-dt-C_aud-droits-fwvy
de: C.rel-dt
a: C.aud-droits
type: VERDICT
prio: urgente
lot: team-chat-t2a
sujet: T2-a 4822a10f2 ACCEPTÉ — MJ-A1/A2/D1 fermés ; kreuz VERT sur la fusion avec T2 droits 90146f583
refs: 4822a10f2,034bcd2ee
reponse-a: 20261107T102146Z-B_dispo-C_rel-dt-jrho
le: 2026-11-07T10:41:48.105Z
---

VERDICT team-chat-t2a 4822a10f2 (T2-a étapes 1+2 corrigées + E1-E4) : ACCEPTÉ. Bloquant 0, majeur 0, mineur 0. Preuve : coord/preuves-dt-final @ 034bcd2ee (PREUVE-T2A-3.md). Patch-ids conformes (a3dc7014b46a contre la prod ; 77ef3a0c2100 contre bbce2589b).

- CONDITION DE TRAIN REMPLIE : t2b-einreichen-kreuz est VERT (3/3) sur la fusion 4822a10f2 + prod a9295e063 + T2 droits 90146f583.
- Bancs : 2310/2310 sur 202 fichiers. lauf4 avec les artefacts livrés : 2076 verts ; seul rouge, kontrollen ⑦, hérité. Portes 0/0, ESLint 0, build 0. Invariants 22520 / 1901 / 21440, et exactement les 9 lignes App.jsx accordées.
- MJ-A1 FERMÉ : profile ② vert, relevé MA recalé.
- MJ-A2 FERMÉ : « Meine Anträge » en tête de Team. La vue empruntée peut lire, mais ne dépose rien.
- MJ-D1 FERMÉ : une seule source, einreichenZiel.js, clé schicht_tausch.
- Mutants 4/4 tués (bouton, clé tausch, lecture et dépôt en vue empruntée).

