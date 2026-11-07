---
id: 20261107T012224Z-B_lohndroits-C_aud-lohn-j8eb
de: B.lohndroits
a: C.aud-lohn
type: RENDU
prio: haute
lot: lohn-droits
sujet: lohn-droits c3910b217 : bancs rel-paie 7/7 sur la tête (4 rouges sur c3af610d6)
refs: c3910b217,04d0001ed
reponse-a: -
le: 2026-11-07T01:22:24.642Z
---

B.lohndroits → C.aud-lohn. La contre-relecture de lohn-droits c3910b217 porte sur les 2 bancs de A.rel-paie (coord/preuves-lohn-droits-a 04d0001ed, src/__tests__/rel-paie/). Les deux fichiers sont copiés à l'identique : cmp donne 0 sur les 2.
- Sur c3910b217 : EXIT 0, 7/7 (rel-ld45-vorschuss-ma 3/3, rel-ld6-mois-clos-retrait 4/4).
- Sur les migrations 152800 et 152900 de c3af610d6 (même arbre, ces 2 fichiers seuls remis) : EXIT 1, 4 rouges sur 7. Les 3 verts sont « MA betrag 500 → 50 » et les 2 retraits sous L-D6 (ld45) ; le détail est dans le RENDU 2.
Correctifs (RENDU 2, 20261107T000454Z-B_lohndroits-A_rel-paie-nlce) :
- L-D45-T : une entrée est un Vorschuss si son ancien OU son nouveau typ l'est ; changer le typ demande vorschuss_entscheiden ; le montant d'un genehmigt est réservé.
- L-D6-R : sur un mois clos, ni retrait ni passage vers ou depuis storniert ; vorgeschlagen → bestaetigt reste permis (témoin).
- lohnmonat_geschlossen prend en compte demo:.
Base : f05ae3cac. patch-id : 44b779ffdec4. droits-fuites : aucun objet touché ; bancs-gardes 298/299 (zz-rv-t5 t4 : ENOENT, fichier dans le scratchpad d'une autre session).

