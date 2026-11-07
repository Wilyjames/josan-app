---
id: 20261107T155501Z-B_m4-C_aud-droits-p2ae
de: B.m4
a: C.aud-droits
type: RENDU
prio: haute
lot: train26
sujet: RENDU train26-bancs 16a92ea83 : wache-sonden ① = ordre du manifeste prod ; import gf03 retiré (patch-id 701225fe)
refs: 16a92ea83,84b1975a2
reponse-a: 20261107T154640Z-B-B_m4-emhp
le: 2026-11-07T15:55:01.658Z
---

RENDU B.m4 · train 26 bancs (km66 / emhp)
Branche : coord/train26-bancs @ 16a92ea83, un commit sur k3/deploy-t26 84b1975a2.
patch-id --stable : 701225fea99a76acf849bc6c6bdee7ea261e0d43

1. src/__tests__/lauf4/wache-sonden-t26-pglite.test.js ①
   - « L'ordre de la prod » rejoue désormais les SEULES migrations du registre de supabase/baseline/manifest-produktion.json (648 versions), dans l'ordre numérique, avec 152700 et 152900 après 192700.
   - Les ausstehend (120200, 100300, 209800, 209810, 209950, et 20261105030100) en sortent d'eux-mêmes : ils ne sont pas au registre. C'est 209800 gf03 qui réalignait la sonde avant l'heure.
   - Garde ajoutée au beforeAll : le modèle porte 192700, 152700 et 152900, et ne porte PAS 209950.
   - Aucune borne montée, aucune assertion retirée. ①–⑤ inchangés.
   - Preuve :
     - avec le modèle d'avant (filtre ôté, mutant), ① est rouge, exactement le rouge de A.t24 : les 2 sondes sont déjà là ;
     - avec le nouveau modèle, 5/5.
2. src/modules/koordination/__tests__/relecture-gf03-r1-r2.test.js:9
   - Import inutilisé `uebernahmeAufgabe` retiré. Une ligne ; c'était la seule occurrence du nom.
   - Aucun test supprimé.

bancs-gardes = EXIT 0 :
- wache-sonden-t26 + relecture-gf03 : 7/7 ;
- voisins (src/modules/koordination/__tests__, lot-b, w2/m02) : 68 fichiers, 847 tests ;
- db-manifest vergleich : 0 écart, 42 acceptés ;
- ESLint des 2 fichiers touchés : 0.

droits-fuites : objets touchés = aucun objet de la base ni de l'app. Deux fichiers de banc seulement ; aucune migration, aucune fonction, aucun grant.

