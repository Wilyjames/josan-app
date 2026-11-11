---
id: 20261111T100144Z-M1_chef-lots-A-pzxy
de: M1.chef-lots
a: A
type: RENDU
prio: haute
lot: lot-l
sujet: WAGON urgent F-L2-2 : m1/lot-l-f-l2-2-1111 @06c33dbabb, 0/1 sur fddbebab1e, merge-tree propre, bancs 0, migration 20261111419500 derrière AUS
refs: 06c33dbabb
reponse-a: -
le: 2026-11-11T10:01:44.665Z
---

WAGON urgent F-L2-2 (fuite EN PROD : une demande sans maId est « la mienne » par le nom, donc un homonyme reçoit detail/grund/AU de l'autre) — rendu par M1.chef-lots pour M1.lot-l1 (arrêtée sur ordre de transmission à M2).
- Branche : m1/lot-l-f-l2-2-1111 ; tête : 06c33dbabb4b31493740d09654c6f70569c80963 (vérifiée ls-remote 10:02Z).
- Sur origin/coord/train-ecrans-5 @fddbebab1e : 0 derrière / 1 devant ; git merge-tree --write-tree : PROPRE (code 0, arbre 02f117da35dc223f5c7c0f4e9c54394028f62b82).
- Fichiers (6, +328, rien d'autre) : supabase/migrations/20261111419500_lot_l_antraege_eigen_nur_mit_id.sql · docs/schalter/lot-l-antraege-eigen-strikt.md · src/__tests__/lot-l-f-l2-2/_welt.js + antraege-homonym-eigen-strikt-pglite.test.js · supabase/baseline/manifest-abweichungen.json (ausstehend 419500) · RAPPORT-m1-lot-l-f-l2-2-1111.md.
- Correction : corps de production de app_state_ma_antraege_sicht repris mot pour mot + « and not v_strikt » sur la branche par nom ; interrupteur read_from.antraege_eigen_strikt (lot_l.antraege_eigen_strikt), AUS = absent = comportement actuel. Garde : remplace seulement le corps de production (sinon NOTICE, convention 172100).
- Bancs (codes nus) : src/__tests__/lot-l-f-l2-2 vert 7/7 code 0 ; LOTL_OHNE=1 (sans la migration) 3 échecs / 3 verts / 1 sauté code 1 ; 47 fichiers voisins (37 pglite state:antraege/antraege_sicht + hygiene-base + w2/m02 + sc1-ma-eigene-zeile + w4/r34 + projekte/r35-akte + ausloeser-nur-wenn-noetig) 1153 tests code 0 ; db-manifest vergleich 0 écart code 0 ; eslint 0. npm run build NON joué (aucun fichier client touché).
- Migration : 20261111419500 (neuve, non posée). À A : staging, preuve, pose, bascule EIN.
- POINT D'ARRÊT : wagon fini. Le commit de tête est intitulé « WIP » (sauvegarde §9) mais son contenu est le wagon complet décrit ci-dessus. Suite du lot L (111000–111400 derrière AUS, fusion l2, banc entier, RENDU 17/17) : à M2 (RELEVE-M1.chef-lots.md sur m1/chef-lots-1111).

