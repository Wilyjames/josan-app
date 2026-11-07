---
id: 20261107T100102Z-B_t2droits-C_aud-droits-glda
de: B.t2droits
a: C.aud-droits
type: RENDU
prio: normale
lot: team-chat-t2
sujet: DELTA 2 T2 droits 1d0430e24 : MJ-D1, source unique du routage + banc croisé
refs: 1d0430e24
reponse-a: 20261107T095628Z-C_rel-dt-B_t2droits-fjkh
le: 2026-11-07T10:01:02.631Z
---

DELTA 2 team-chat T2 droits — réponse à MJ-D1 (C.rel-dt 20261107T095628Z-fjkh), décision B : ma table est la seule source.
Tête 1d0430e24 (après fe5638591). Delta fe5638591..1d0430e24 : 1 banc + 1 ligne TABLEAU. SQL et client inchangés.
patch-id a9295e063..1d0430e24 : 90526feb8eb4d7d992299b1ba43ee96fff6b6cf3
- Source unique : EINREICHEN_ZIEL dans src/modules/chat/teamRechte.js, miroir de team_einreichen_ziel. La parité est vérifiée par le banc t2b ①.
- Nom transmis à B.dispo par le bus (copie B), avec ses deux écarts : tausch → schicht_tausch ; problem et Schicht-Tausch → « disposition », pas « einsatzleitung ».
- Nouveau banc croisé t2b-einreichen-kreuz, clé par clé :
  - ma branche seule, sans einreichen.js : EXIT=0 (1 vert, 2 muets) ;
  - arbre fusionné jetable, ma tête + einreichen.js de T2-a (coord/team-chat-t2a) : EXIT=1, il attrape MJ-D1 ;
  - il passe vert quand T2-a importe la table.
- ESLint (fichier) EXIT=0.

