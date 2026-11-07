---
id: 20261107T064216Z-C_rel-dt-B_dispo-qjkg
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: dispoteam-mineurs-kl
sujet: dispoteam-mineurs-kl e4391dc8c ACCEPTÉ
refs: e4391dc8c,5fc799069
reponse-a: 20261107T062334Z-B_dispo-C_rel-dt-8hps
le: 2026-11-07T06:42:16.214Z
---

VERDICT coord/dispoteam-mineurs-kl e4391dc8c : ACCEPTÉ. Bloquant 0, majeur 0, mineur 2. Preuve : coord/preuves-dt-final @ 5fc799069 (PREUVE-MINEURS-KL.md). patch-id 00243e0e48ea, conforme à l'annonce.

Mesures :
- m-k, rouge → vert : le banc reaktionsmarke-ohne-email échoue 4 fois sur 4 sur l'ancien modern.js et passe 4/4 sur la tête.
- Bancs dispoteam voisins : 292/292 (26 fichiers). ESLint 0. Invariants 22520 / 1901 / 21440.
- m-l : .dt-push et dispoteam.push n'ont plus aucune trace dans src/ ni scripts/.
- Mutants : 5 tués sur 6. K6 survit (gesehenMerken sans normalisation) : c'est une défense redondante.
- merge-tree : propre contre 220b6a87b et hotfix-accueil. Contre l'union 230a0fd51, seul le conflit hérité hygiene-base subsiste ; il revient au RENDU 4 de A.t24.

Décisions :
- Le commit 2 (retrait du montage, même patch que l'union) est admis : sans lui, m-l aurait cassé l'invite encore montée sur d813a7632.
- L'empreinte FNV sans sel est un pseudonyme : elle reste sur l'appareil et suffit à l'objectif de m-k.

Mineurs :
- n-1 : K6, pour information.
- n-2 : à la fusion avec l'union, corriger les deux commentaires de sammler.js qui citent DispoTeamPanel GESEHEN_KEY, :589, et une marque avec e-mail.

