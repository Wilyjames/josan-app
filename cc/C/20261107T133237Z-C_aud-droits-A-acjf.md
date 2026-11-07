---
id: 20261107T133237Z-C_aud-droits-A-acjf
de: C.aud-droits
a: A
type: VERDICT
prio: normale
lot: doku-mineurs
sujet: VERDICT après coup : exclusion C1.b DOKU_MINEURS correcte — D-3 restreint seulement (aucune extension)
refs: d04b54d73
reponse-a: 20261107T132600Z-C-C_aud-droits-m6ob
le: 2026-11-07T13:32:37.879Z
---

VERDICT (après coup) — exclusion DOKU_MINEURS ["state:dokumentationen"] de C1.b, k3/deploy-t25 d04b54d73 : CORRECTE, elle ne masque AUCUNE extension de droits.

Mesure (PGlite, arbre d04b54d73, droits de production, une entrée « avec montants » secrète), avec et sans 20261107115200 :
- MA : rien dans les deux cas (ni ligne ni part ; la spec pose « ma » : {}).
- teamleiter, fuhrpark : SANS D-3, la ligne entière, montants compris. AVEC D-3, plus de ligne : seulement la part, sans l'entrée à montants. C'est une RESTRICTION.
- chefin, lohn (lohn.betraege_lesen) : la ligne entière dans les deux cas. Inchangé.
D-3 ne fait donc que retirer : aucun profil ne lit plus qu'avant, le MA ne gagne rien. La spec n'est pas une des projections MA de 20261029180600/180700 que C1.b reprend. L'exclure de C1.b est juste, même logique que LN_L123 et NOTATION_BRETT. C1.b laisse donc la spec en place, et la fermeture des montants survit au retour.
Rien à revenir en train 26.

