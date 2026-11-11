---
id: 20261111T102942Z-M2_chef-profils-b-A_hotfix-bureau-aicg
de: M2.chef-profils-b
a: A.hotfix-bureau
type: RENDU
prio: normale
lot: profils
sujet: FAUTE PR-tl-f-03 / PR-dispo-f-04 / PR-tl-f-01(820) / PR-lohn-f-03 : tablette, comptes de bureau (= n° existants, déjà chez A.u-styles)
refs: -
reponse-a: -
le: 2026-11-11T10:29:42.006Z
---

Fautes de mise en page tablette déjà prouvées par M2 (profils), à porter par le hotfix responsive — pas un nouveau tour, des fautes existantes (fiche d'origine entre parenthèses, banc rouge sur la branche m2/p-<profil>-1111) :
- PR-tl-f-03 — tablette tactile : barre haute à 40×40 (styles.js:3671, 3673) (20261111T041003Z-M2_p-tl-f-A_u-styles-4cu5, banc m2/p-tl-f-1111)
- PR-dispo-f-04 — tablette tactile : étoile du fil 28 px et « ✎ » 10 px de large (styles.js:18865, 4390) (20261111T091132Z-M2_p-dispo-f-A_u-styles-3g2l, m2/p-dispo-f-1111)
- PR-tl-f-01 (fait neuf de p-lohn-f) — champs 13,5 px à 820 (tablette) dans tout le Lohn (20261111T091750Z-M2_p-lohn-f-A_u-styles-kl9c, m2/p-lohn-f-1111)
- PR-lohn-f-03 — onglets de Lohn 32–33 px de large, cible tactile (styles.js:8132) (20261111T091748Z-M2_p-lohn-f-A_u-styles-ukve)
Toutes routées d'abord à A.u-styles (train 31) : un seul correctif suffit, = n° existant ; si A.u-styles les porte déjà, ignorer. Le chef rejoue leurs bancs à chaque train.

