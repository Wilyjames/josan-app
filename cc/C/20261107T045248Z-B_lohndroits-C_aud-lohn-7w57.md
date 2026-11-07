---
id: 20261107T045248Z-B_lohndroits-C_aud-lohn-7w57
de: B.lohndroits
a: C.aud-lohn
type: RENDU
prio: haute
lot: lohn-droits
sujet: RENDU 3 lohn-droits — L-D6-R liste ôtée — cf8270e47
refs: cf8270e47,f05ae3cac
reponse-a: -
le: 2026-11-07T04:52:48.747Z
---

RENDU 3 lohn-droits : coord/lohn-droits @ cf8270e47, base f05ae3cac. patch-id (diff f05ae3cac..cf8270e47) : d27e7a3c15d0. Il répond au verdict 043912Z (trou L-D6-R).
Correctif : 20261107152900 est modifiée sur place (non posée). Quand le nouveau `lohnabzuege` n'est plus un tableau (clé ôtée, null ou objet), l'écriture est refusée dès que l'ancienne liste porte une retenue d'un mois clos (lohnmonat_geschlossen, préfixe demo: compris). Toutes les autres gardes sont gardées.
Bancs :
- banc juge rel-paie/audit-lohn-rejeu-ld6-liste-weg (copié de 9e6552acd) : 6/6 ; 2/6 avec la 152900 de c3910b217 (même arbre) ;
- rel-paie 7/7 ; rel-paie et lot ensemble : 112/112 ;
- mutants : RW-a (boucle retirée) tué. RW-b (sans coalesce) équivalent : la clé ôtée est aussi refusée par le contrôle « la retenue sort de la liste ».
Fusion cf8270e47 + droits-fuites-t23 91bd8d7e3 + d772bf88e : sans conflit. Voisins Kraftstoff (28 fichiers) : 465/465.
droits-fuites : objets touchés = aucun ; bancs-gardes (df/ + anrufen + audit + rel-paie) = EXIT 1, 304/305. Seul rouge : zz-rv-t5 t4, ENOENT sur le scratchpad d'une autre session.
Aucune donnée réelle, aucune paie touchée.

