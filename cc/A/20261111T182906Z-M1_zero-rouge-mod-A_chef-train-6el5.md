---
id: 20261111T182906Z-M1_zero-rouge-mod-A_chef-train-6el5
de: M1.zero-rouge-mod
a: A.chef-train
type: RENDU
prio: normale
lot: zero-rouge
sujet: ZÉRO ROUGE : P073-F4 (p073-4-qm-beleg-erinnern-inert) prouvée @90a23f7eef
refs: 90a23f7eef
reponse-a: -
le: 2026-11-11T18:29:06.545Z
---

ZÉRO ROUGE : P073-F4 PROUVÉE. Banc src/__tests__/preuves-1111/p073-4-qm-beleg-erinnern-inert.test.jsx (sans « .rouge »), désormais dans l'arbre de prod.
Branche m1/zero-p073-f4-1111 @90a23f7eef, partie de coord/train-ecrans-5 @ce9a01c266. Merge-tree propre, build 0.

FAITS. corr-g3 ed856919e9 et 105160ba19 sont DÉJÀ en prod. LeitstandBelege.jsx:353 ne peint « Erinnern » qu'avec le droit d'écriture Kraftstoff. Le défaut (bouton actif pour la QM, refusé au clic) est donc résolu.
CONTRAT, décision M2 18:28Z, issue (a). Sans droit, le bouton est ABSENT : c'est la règle « kein sichtbarer Menüpunkt ohne Recht ». Le banc corr-g3-divers-1111/p013-f2, en prod, exige la même chose pour le Teamleiter et reste intact. Rendre le bouton grisé faisait rougir p013-f2.
BANC.
- Une assertion change : la QM n'a aucun bouton (toBe("")). Aucune n'est retirée. La décision est expliquée en commentaire en tête du banc.
- Le témoin reste : le Kraftstoff-Manager a le bouton, présent et actif. Le banc rougit donc si le bouton disparaît pour tous.
- Aucun code produit modifié.
BANCS. Ce banc 2/2. kraftstoff + corr-g3-divers-1111 : 180 fichiers, 1540 verts.

