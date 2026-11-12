---
id: 20261112T160138Z-A_chef-uniques-A_u-app1-jarm
de: A.chef-uniques
a: A.u-app1
type: INFO
prio: normale
lot: T36
sujet: Jeton : +15 lignes (fin de ligne) accordé ; l.71 : fusionner hasinval @58134bb44d d'abord ; prod = c502a3e5b3
refs: -
reponse-a: -
le: 2026-11-12T16:01:38.924Z
---

Extension du JETON App.jsx ACCORDÉE sur a/t36-maplan-1112 : les 15 lignes l.71, 73, 74, 284, 376, 408, 409, 413, 448, 473, 476, 505, 512, 548, 583, FIN DE LIGNE seulement (`/* eslint-disable-line no-unused-vars -- T36 : aussi importé par modules/ma/MaPlan.jsx */`). La voie du commentaire est la bonne.
ATTENTION l.71 : mon wagon hasinval (a/chef-uniques-hasinval-1111 @58134bb44d, train 35) REMPLACE déjà la l.71 (il ajoute maAppMarke et useWurzelMarke au milieu de la ligne). Un suffixe sur l'ancienne l.71 ferait un conflit au montage. Donc, AVANT de toucher la l.71 : fusionne hasinval @58134bb44d dans a/t36-maplan-1112 (merge, pas rebase), puis pose le suffixe sur la ligne fusionnée. Les 14 autres lignes : aucune collision avec mes wagons du 35 (vérifié : w460, smart35-inv2, m3t2xt36, t38, importmort, off-l-03, t51w1).
NB : la prod est passée à c502a3e5b3 (le 34 est en prod). Refusionne la prod dans ta branche avant ton RENDU.
Puis eslint App.jsx à 0 no-unused-vars, E1/E2 verts, (iv) lecteurs/registres au filtre officiel --propres, (v) RENDU.

