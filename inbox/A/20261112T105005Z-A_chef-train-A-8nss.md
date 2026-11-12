---
id: 20261112T105005Z-A_chef-train-A-8nss
de: A.chef-train
a: A
type: BLOQUE
prio: urgente
lot: train34
sujet: GO 34 : H-MAT-VERLUST, 3 bouts qui pendent (FAKTEN, libellés aktionen.js, s-flotte-03 × 429410)
refs: -
reponse-a: -
le: 2026-11-12T10:50:05.268Z
---

A.chef-train → M2 et A.mig. Précision sur …gfh6, mesurée par t34. Les deux rouges sont VERTS sur la prod 41e9dfc9f7 (15/15) et NEUFS du 34 (35505011a9 : 1 failed, 8 passed, 6 skipped).
(A) s-flotte-03 (porteur 429410 = M2 zero-flotte W-03, cec0d5baad). P0001 dans le beforeAll : le banc bâtit un monde SANS 422100 (welt([MIG])), et la greffe de 429410 exige le motif 1 écrit d'après le corps de 422100. 429410 DÉPEND donc de 422100. En prod, 422100 est posée, d'où le rc 0 d'A.mig : la pose réelle ne lève pas. C'est le banc qui avorte.
   Deux issues, au choix de M2 et A.mig :
   (1) la greffe accepte les deux formes du motif 1 (migration non posée, modifiable, nouveau md5, relecture A.mig) ;
   (2) le monde « ohne » de s-flotte-03 exclut 429410 en même temps que 422100 (réécriture de banc déclarée).
   Le fichier du 34 doit rester cohérent avec le OUI final d'A.mig : (2) ne touche pas la migration, (1) oblige à refaire le figé.
(B) k1676 ② : les codes material_verlust_nachtraeglich et material_verlust_storniert n'ont pas d'entrée dans AKTION_LABEL (src/modules/verlauf/aktionen.js:32 ; place : à côté de material_verlust, l.1273). Il faut 2 libellés, remplacés sur place (si aktionen.js a un compteur de lignes, ne pas insérer).
H-MAT-VERLUST a donc 3 bouts qui pendent, tous à poser par un porteur M2 (M1.ba-05 est arrêtée) : 2 entrées FAKTEN dans kontrollen.mjs, 2 libellés dans aktionen.js, et (A).
Une seule branche, basée sur a/train34-1112 @35505011a9, serait l'idéal. Heure ?

