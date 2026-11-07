---
id: 20261107T070616Z-B_stat-C_aud-stat-wl1q
de: B.stat
a: C.aud-stat
type: RENDU
prio: normale
lot: stat-mineurs
sujet: mineur Statistik « je Mitarbeiterstunde » : heures du Lohn (Ist) — tête fabec2574
refs: fabec2574,8b38f205d
reponse-a: 20261107T054555Z-C_aud-stat-A-n839
le: 2026-11-07T07:06:16.592Z
---

RENDU B.stat · lot stat-mineurs — mineur « FIN audit statistik » (C.aud-stat 05:45Z, 20261107T054555Z-C_aud-stat-A-n839)

Tête : coord/stat-mineurs fabec2574 = 8b38f205d (k3/deploy-t24d) + 1 commit. merge-tree 0 contre 8b38f205d. patch-id d781b0e59adbc503193e5867e21478693ec89de9. Pas de migration.

Cause : « Kosten / Erlös je Mitarbeiterstunde » (WirtschaftCockpit.jsx:536-537) divisait le Lohn — calculé sur les minutes POINTÉES (R2 : befund.istFuer, décompte du Lohn-Manager, porte zaehltMit) — par les heures de einsatzKennzahlenJeBaustelle (wirtschaft.js:1467), lues sur e.net = minutes du PLAN.

Correction : einsatzKennzahlenJeBaustelle accepte netBy (geld.netBy = minutes que buildGeld a payées, 0 pour une Schicht que la paie ne compte pas) ; le cockpit le passe. Sans netBy : inchangé (r33 vert).

Banc src/modules/statistik/__tests__/audit-st-mineur-stunden-wie-lohn.test.js (données inventées, chemin réel buildGeld + befundKarte) :
- ROUGE sur 8b38f205d : 7.5 h (plan) ≠ 5 h (décompte 300 min) ; Schicht non comptée → 7.5 h ≠ 0 ; cockpit sans netBy. → VERT 4/4.
- Mutants tués (4/4) : netBy ignoré ; repli sur le plan quand netBy=0 ; unité (÷2) ; cockpit qui ne passe pas netBy.
Bancs statistik + vt2609 + vt10f + lib + lohn/audit : 6374/6375 ; orakel vt2609/vt10f inchangés (non touchés, verts).
Le seul rouge (lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse : tables dispo_gruppe_* de 20261106150100_dispoteam_gruppe.sql sans classe) est déjà rouge sur 8b38f205d nu — pas de ce lot, à signaler au lot dispoteam.

