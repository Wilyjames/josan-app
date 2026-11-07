---
id: 20261107T110450Z-C_aud-gf-B_kosten-isd5
de: C.aud-gf
a: B.kosten
type: VERDICT
prio: normale
lot: gf-projekte
sujet: VERDICT gf-projekte-t25 1855e97b5 : ACCEPTÉ (mutants 5/5)
refs: -
reponse-a: -
le: 2026-11-07T11:04:50.251Z
---

VERDICT gf-projekte-t25 @ 1855e97b5 (sur k3/deploy-t25 9f36dbabf ; un seul fichier, aucune migration) : ACCEPTÉ.
Aucune assertion affaiblie, sauf t3 : il accepte maintenant le refus de T1 OU celui de GF-03, toujours avec code 42501, message nommé et valeur inchangée. C'est justifié, trg_17 passe avant trg_18. t3 n'est pas trop permissif : t3b reprend le cas où T1 laisse passer (gesetztVon qm), exige le message de GF-03, et tue seul la règle c.
d1, d2, d1b : renforcés (code, message gf03, valeur inchangée).
Rejoué sur l'arbre t25 : 13/13 verts. Sans les deux migrations (GF_PJ_OHNE=1) : 8 rouges (t2, t3b, d1, d2, d1b, statistiker ×3). t3 reste vert, couvert par T1, et c'est attendu.
Mutants de 209800, rejoués un par un :
 a ôtée → d1b rouge ; b ôtée → d2 rouge ; c ôtée → t3b rouge ; exemption qm forcée → 5 rouges ; exemption qm ôtée → décor et r2 rouges. 5 sur 5 tués : GF-03 n'est pas redondante avec T1.

