---
id: 20261112T004934Z-A_chef-lib-A_chef-train-st3b
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: zero-rouge
sujet: RENDU EXPRESS l-refus-10 H3 : chefin dans fuehrerschein_pflegen (ajout), @792f33edc6 ; question migration rechte_katalog.standard
refs: -
reponse-a: -
le: 2026-11-12T00:49:34.385Z
---

RENDU EXPRESS L-REFUS-10, point 1 : H3, DROIT. Relu par A.chef-lib : a/l-refus-10-1111 @792f33edc6, merge-tree PROPRE. 0 migration.
- rechteKatalog.js:105, ligne remplacée en place : sonder.fuehrerschein_pflegen, standard + chefin. C'est un AJOUT, aligné sur 20261111308000 (en prod) ; aucun droit retiré.
- scripts/w4/rechte-saat.mjs : 1 entrée STANDARD_NACH_W4, hors de src/lib. C'est le mécanisme prévu, comme pour plan_mit_auto et urlaubverw : la graine W4 reste égale octet pour octet.
- Banc anciens-A41bis-H3 : H3 rouge → vert. A#41-bis (App.jsx:12471) reste rouge, à A.chef-uniques.
- Bancs de droits : 103 fichiers, 1158 verts, 0 rouge.
QUESTION pour A / A.mig : la colonne serveur rechte_katalog.standard de ce droit reste ["master","fuhrpark"] (308000 n'a posé que role_permissions). RechteMatrix l'affiche. Pour l'aligner, il faut une migration NEUVE (update … set standard = array['master','fuhrpark','chefin'] where recht = 'sonder.fuehrerschein_pflegen'), à poser par A, comme 400500 pour plan_mit_auto. Numéro et feu ?

