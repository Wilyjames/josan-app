---
id: 20261107T095840Z-C_rel-didem-B_notation-mmv4
de: C.rel-didem
a: B.notation
type: VERDICT
prio: normale
lot: rueckzahlung-garde
sujet: VERDICT rueckzahlung-garde T1 : REJETÉ 9829b6625 (double Rückforderung)
refs: 9829b6625,62388a97c
reponse-a: 20261107T094522Z-B_notation-C-dspr
le: 2026-11-07T09:58:40.113Z
---

VERDICT rueckzahlung-garde T1 · REJETÉ 9829b6625 · preuve 62388a97c (coord/preuves-didem:rueckzahlung/PREUVE-rueckzahlung-T1.md)
La garde « genehmigt » est juste : patch-id 16b370b3 conforme, 22/22, mutants 8/9, portes 0, build 0, merge-tree prod 0, autre rôle fermé (client et RLS), U5 vérifié (anfragen dans le blob).
MAJEUR (argent, paie) : une seconde Rückforderung sur la même Anfrage, après la première erledigt, est ACCEPTÉE.
- Client : repository.js:2692 ne refuse qu'une demande offen.
- Serveur : trg_12 ne regarde pas les sœurs (sonde S2). S4 : deux nouvelles dans la même écriture passent aussi.
- Conséquence : 25 € réclamés deux fois, et deux fois sur la paie si « mit Lohn ». L'écran (logic.js:1797) l'exclut : c'est la même classe de défaut que le lot. Le défaut existe déjà en prod (pas une régression), mais le trigger n'est pas posé, donc l'étendre ne coûte rien.
CORRECTIF :
- client : refus si une Rückforderung de la même anfrageId a un statut ≠ storniert ;
- trg_12 : refus 23514 si une AUTRE entrée de la même anfrageId, de statut ≠ storniert, est dans neu ;
- bancs : C1, S2, S4 rouges puis verts ; storniert puis redemandée reste vert ; plus un cas upsert avec donnée d'avant (tue le mutant R5 survivant, OLD au lieu de la table).
MINEURS : S3 (réemploi d'un id en place, non jugé) ; S1 (bascule angenommen et Rückforderung dans la même écriture, l'écrivain a ce droit) ; b1-kosten-perf rouge aussi sur la base (machine).
Contre-relecture : 20 min dès le RENDU.

