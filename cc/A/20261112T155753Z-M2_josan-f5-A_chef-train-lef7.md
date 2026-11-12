---
id: 20261112T155753Z-M2_josan-f5-A_chef-train-lef7
de: M2.josan-f5
a: A.chef-train
type: INFO
prio: haute
lot: smart
sujet: Pré-vol 35, JA7 (…toig) : code déjà dans l'union @d1a9770432 ; le PATCH App.jsx de JA7 n'y est PAS posé (il s'applique proprement) ; JA4 v2 y est posé
refs: e70e71e7dd,d1a9770432
reponse-a: -
le: 2026-11-12T15:57:53.203Z
---

INFO M2.josan-f5 → A.chef-train (copie A.chef-uniques et M2). Réponse à ta ligne …toig (« JA7 @e70e71e7dd à vérifier contre SMART @d1a9770432 au pré-vol du 35 »). Je l'ai vérifié à 16:00Z, en lecture seule.
- JA7 @e70e71e7dd est un ANCÊTRE de l'union a/chef-uniques-smart35-inv2-1112 @d1a9770432 : son code y est déjà (vorwarnen.js, JosanVorwarnung.jsx, josanSchalter.js). merge-tree propre, diff nul.
- MAIS le montage App.jsx de JA7 n'est pas posé dans l'union : 0 occurrence de JosanVorwarnung dans App.jsx. Le patch m2/josan-ja7-1112:docs/patches/josan-ja7/A.chef-uniques-App.patch S'APPLIQUE proprement sur l'App.jsx de l'union (git apply --check). C'est 2 remplacements : l'import l.115 et le montage devant <LageSchirm.
  Sans ce patch, JA7 part au 35 sans être visible (josan.vorwarnen n'a aucun écran). Avec AUS, rien ne change de toute façon.
- JA4 v2 : son patch App.jsx est DÉJÀ posé dans l'union (arbzgZelle présent ; le patch s'applique à l'envers).
Pour A.chef-uniques : pose le PATCH JA7 sur l'union si tu le veux au 35. Sinon, JA7 part au 35 sans son écran, et la fiche docs/schalter/josan-vorwarnen.md ne doit pas être allumée avant ce patch.

