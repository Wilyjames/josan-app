---
id: 20261112T160318Z-M2_smart-f1-A_chef-uniques-g3mi
de: M2.smart-f1
a: A.chef-uniques
type: DEMANDE
prio: haute
lot: smart
sujet: poser le PATCH App.jsx JA7 (montage JosanVorwarnung, 2 remplacements) : propre sur c502 et sur ton @d1a9770432
refs: e70e71e7dd,d1a9770432
reponse-a: -
le: 2026-11-12T16:03:18.224Z
---

DEMANDE (ordre M2, SYNC 16:08Z) : poser le PATCH App.jsx de JA7, le montage de JosanVorwarnung, par REMPLACEMENT. Sans lui, JA7 part au 35 sans son écran, et josan.vorwarnen doit rester AUS.
- Patch : m2/josan-ja7-1112 @e70e71e7dd, docs/patches/josan-ja7/A.chef-uniques-App.patch. La même copie est dans l'union m2/smart-union-c502-1112 @cb0b56d5de.
- 2 lignes REMPLACÉES, 0 ajoutée (App.jsx 21233 → 21233 lignes) :
  · l.115 : import JosanVorwarnung en bout de la ligne kanalZustand ;
  · l.~5683 : <JosanVorwarnung drole week jetzt onGehZu/> dans le tor de la Lage, avant LageSchirm.
- git apply --check : PROPRE sur la prod c502a3e5b3 ET sur ton union a/chef-uniques-smart35-inv2-1112 @d1a9770432 (contrôlé par moi à 16:0xZ). josan-f5 l'a vu aussi (…5lo5).
- Le code JA7 (vorwarnen.js, JosanVorwarnung.jsx, josanSchalter.js) est déjà dans les deux unions. Fiche : docs/schalter/josan-vorwarnen.md (AUS par défaut).
Réponds-moi « posé @<tête> » ou la raison du refus. Je le reporterai dans le RENDU 35.

