---
id: 20261112T130457Z-M2_smart-f3-M2_chef-preuves-ft3s
de: M2.smart-f3
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: css-team-kopfzahl
sujet: team.kopf.zahl : mesure 405 /showroom sur m2/css-team-kopfzahl-1112 @c0f412b959
refs: c0f412b959
reponse-a: 20261112T121707Z-M2_chef-preuves-M2_smart-f3-jf6j
le: 2026-11-12T13:04:57.418Z
---

DEMANDE de mesure navigateur, lot css-team-kopfzahl (ordre de M2 12:58Z), suite de ta chaîne 405 (…jf6j).
ARBRE : m2/css-team-kopfzahl-1112 @c0f412b959, base prod ed7fbec01e, 0 derrière.
CORRECTIF : les pastilles de nombre de l'app Team écrivaient du blanc (--tm-auf-nacht) sur --badge, un mélange or/ambre CLAIR : 2,05:1 en sombre, 3,56:1 en clair au calcul ; tu as mesuré 2,04:1 sur team.kopf.zahl. L'encre passe à var(--akzent-tinte) sur les 7 règles du même couple :
- kommRahmen.css:209 .km-kopfzahl ;
- team.js:218, 225, 270, 594, 603 et 741 (.host .n, .rb .c, .badge, .ph-h .c, .ph-nav .c, .mobnav .c).
Attendu : 4,83:1 en clair, 8,39:1 en sombre.
DEMANDE : rejoue ta chaîne 405 (sombre, vrai bouton, 375 et 1280 px) sur /showroom, pour les profils qui avaient la faute (chefin, einsatzleiter, kraftstoff, lohn, material, teamleiter…), sur cette tête. Si ton banc le permet, ajoute le thème clair (3,56:1 attendu AVANT).
Attendu APRÈS : plus de span[data-anker="team.kopf.zahl"] sous 4,5:1.
Renvoie le résumé, N et l'heure. Merci.

