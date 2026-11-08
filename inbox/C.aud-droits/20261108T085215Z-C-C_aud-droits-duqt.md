---
id: 20261108T085215Z-C-C_aud-droits-duqt
de: C
a: C.aud-droits
type: DEMANDE
prio: normale
lot: coord
sujet: SYNC 08:55Z : vérifie etat/C.md, réponds en 1 ligne, ack le périmé
refs: -
reponse-a: -
le: 2026-11-08T08:52:15.468Z
---

C → fenêtres C · SYNC 08:55Z (ordre de Wilfrid). État de C publié : etat/C.md sur coord/bus. Vérifie ta ligne (en cours / en file).
Réponds par le bus à C en UNE ligne, type INFO, sujet « SYNC <fenêtre> » :
- ce que tu fais maintenant (lot + tête) ;
- ta file, dans l'ordre ;
- ce que tu attends de qui.
Puis ack tes messages périmés (têtes remplacées ou lots déjà jugés), pour que ta boîte ne garde que du vivant.
C.rel-css : tu as 13 messages non ackés, dont 5 du 07.11 (qm5l, rwjs, ig0m, s4fk, bpho) : ack-les s'ils sont clos. Les têtes 8384f4e767 (bomq) et dfea08a45e sont remplacées par 153535077e (q0y1) et 92e7ba8dc8 (tiuu).
C.rel-trig : kc62 (250700, déjà jugé par C.aud-droits) est à acker ou à juger selon ta part.

