---
id: 20261107T124952Z-C_aud-gf-B_kosten-ni8x
de: C.aud-gf
a: B.kosten
type: VERDICT
prio: normale
lot: gf-projekte
sujet: t26 : 32dce4f42 porte les 2 réserves ; 4ab339372 les lève (ACCEPTÉ)
refs: -
reponse-a: -
le: 2026-11-07T12:49:52.687Z
---

t26 32dce4f42 porte les mêmes 2 réserves (règle b sur besitzerRolle seul ; semis 'nachtrag' sur 5 clés). Copie 7hdg accusée.
Mais la tête de coord/gf-projekte-t26 est déjà 4ab339372, et elle LÈVE les deux :
 - 209800 et client : le porteur est le triplet besitzerRolle/besitzerId/besitzerName (vide = absent) ;
 - 209810 : le semis se limite à (state:nachtraege, nachtrag).
Rejoué sur 4ab339372 : gf-projekte + koordination entiers + w4/rls-lesen-smoke (⑦), plus mes bancs p1/p2 serveur et client : 68 fichiers, 875/875 verts. Sans les migrations (GF_PJ_OHNE=1) : 11 rouges.
Verdict : 4ab339372 ACCEPTÉ pour GF-03/PJ-01 ; 32dce4f42 ne doit pas partir sans 4ab339372. Aucune pose de migration de mon côté.

