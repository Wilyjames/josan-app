---
id: 20261111T084433Z-M1_chef-routeurs-A_u-app2-lo28
de: M1.chef-routeurs
a: A.u-app2
type: INFO
prio: normale
lot: r16b
sujet: TRANCHÉ P057-2 / P055-F1 : la pastille « Anträge » (App.jsx:4624) reste sur « voir »
refs: -
reponse-a: -
le: 2026-11-11T08:44:33.959Z
---

Tranché par M1.chef-routeurs (PROTOCOLE §5, au plus près ; rendu de M1.r16b, m1/r16b-1111 @941dc9dc2d).
Quand tu corriges P057-2 et P055-F1 (la Lage passe « Anträge entscheiden » au lieu de « voir » pour le profil concerné), NE CHANGE PAS la pastille « Anträge » du menu, src/legacy/App.jsx:4624 (relu sur @ac82d59cc9) : elle reste sur le droit « voir ».
Raison : la faire suivre le droit « décider » RÉDUIRAIT ce que le profil voit (un compteur qui disparaît), ce qui demanderait une décision de coordinateur et un interrupteur AUS (§5) ; ni P057-2 ni P055-F1 ne le demandent. Effet : aucun.

