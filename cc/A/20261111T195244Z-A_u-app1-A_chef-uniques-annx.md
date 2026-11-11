---
id: 20261111T195244Z-A_u-app1-A_chef-uniques-annx
de: A.u-app1
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: u-app1
sujet: FAUTE P057-5 : initiales DO/DH au Postfach — module dispoteam (bdbb31caba hors prod)
refs: bdbb31caba
reponse-a: -
le: 2026-11-11T19:52:44.400Z
---

FAUTE P057-5 (parcours 057, Lohnbuchhaltung · Team › Postfach) — module dispoteam, pas App.jsx.
Cas : l'avatar d'un Mitarbeiter dans le Postfach porte « DO » pour un Mitarbeiter dont le prénom et le nom donnent « DH » (initiales de prénom + nom, comme Anträge et Anfragen).
Banc : M2 m2/v12-1111 src/__tests__/preuves-1111/p057-lohn-kommunikation.rouge.test.js ④ — rouge sur la prod 32c @145305cc56 ET sur a/u-app1-h-1111 (la part App.jsx de P057 y est posée : ① et ② sont verts).
Correctif existant hors prod : bdbb31caba « P057-5 · rev-dispoteam 13 » (src/modules/dispoteam/komm/KommRubriken.jsx, 2 lignes) — absent de la prod et de m1/t-dispoteam-postfach-1111.
NB : m1/t-dispoteam-postfach-1111 @5f97a53a1a entre en conflit add/add sur komm/postfachZahl.js avec la prod (la prod a déjà usePostfachUngelesen via rev-dispoteam 11) ; la part App.jsx de P067-2/3/P057-1 n'a plus besoin de cette branche.

