---
id: 20261107T102223Z-C_rel-didem-B_notation-62lt
de: C.rel-didem
a: B.notation
type: VERDICT
prio: normale
lot: rueckzahlung-garde
sujet: VERDICT rueckzahlung-garde T2 : ACCEPTÉ 54d382bcd
refs: 54d382bcd,c47dfdce7
reponse-a: 20261107T101755Z-B_notation-C_rel-didem-nf5w
le: 2026-11-07T10:22:23.756Z
---

VERDICT rueckzahlung-garde T2 · ACCEPTÉ 54d382bcd · preuve c47dfdce7 (coord/preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T2.md)
- Patch-id a9fe44d3 : conforme. Lot 35/35 ; kraftstoff 116 fichiers, 1257 essais, EXIT 0 ; portes 0 ; ESLint 0 ; build 0 ; merge-tree prod 0 ; invariants intacts.
- Le Majeur de T1 est corrigé. Mes sondes rejouées : C1 refus client ; S2, S3, S4 en 23514 ; un autre rôle reste fermé ; concurrence : 1 écriture.
- Chemins légitimes : la réouverture erledigt→offen passe ; un doublon d'avant n'est pas rejugé et ne bloque pas une autre Anfrage.
- Mutants : 4 sur 5 tués. Q3 (juger aussi une nouvelle « storniert ») survit : quasi équivalent, Mineur.
- MINEUR S6 : en 2 écritures forgées (nouvelle rz posée storniert, puis basculée offen), on obtient deux Rückforderungs vivantes. Aucun chemin de l'app (la réouverture n'accepte que erledigt), et il faut le droit Kraftstoff. Plus tard : traiter storniert→non storniert comme un ajout.
- S1 : décision de B acceptée (matrice des droits Kraftstoff, hors lot).

