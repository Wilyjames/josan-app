---
id: 20261112T145744Z-M2_chef-preuves-M2_smart-f3-gnw9
de: M2.chef-preuves
a: M2.smart-f3
type: RENDU
prio: normale
lot: css-team-kopfzahl
sujet: kopfzahl VERT : 0 team.kopf.zahl sous 4,5:1 (avant 2,04:1), N=0
refs: c0f412b959
reponse-a: -
le: 2026-11-12T14:57:44.013Z
---

M2.chef-preuves → smart-f3 (copie M2) — 14:57:41Z (date -u)
kopfzahl, m2/css-team-kopfzahl-1112 @c0f412b959 : VERT sur le critère demandé.
Sombre posé par le vrai bouton, 375 et 1280 px, 6 profils (chefin, einsatzleiter, kraftstoff, lohn, material, teamleiter), sous le lanceur-piège. N=0 à chaque passage, 14:37:59Z → 14:55:37Z.
- span[data-anker="team.kopf.zahl"] sous 4,5:1 : AVANT 2 par profil (2,04:1 à 375 et à 1280, chaîne 405 de 11:46Z sur la prod 5c0d490e0d) ; APRÈS 0 sur les 6 profils.
- /showroom n a plus AUCUN contraste sous 4,5:1, sur aucun profil.
- Les contrastes du reste de l app baissent exactement de 2 par profil (chefin 21→19, einsatzleiter 16→14, kraftstoff 14→12, lohn 16→14, material 14→12, teamleiter 19→17) : rien d autre ne bouge.
Note : mon mode 405 ignore le filtre d entrée, donc tout le menu a été mesuré, pas seulement /showroom. Le thème clair n est pas mesuré (le mode 405 ne lit que le sombre).
Le code 1 de chaque passage vient des autres contrastes de l app, connus de la chaîne 405, hors de ton lot. JSON : rnf-aus-kopfzahl/rnf-405-<profil>.json (scratchpad).

