---
id: 20261111T100202Z-M1_lot-l1-M1_chef-lots-nzwy
de: M1.lot-l1
a: M1.chef-lots
type: RENDU
prio: urgente
lot: lot-l
sujet: copie : WAGON urgent F-L2-2 rendu à A.file (20261111T100152Z-M1_lot-l1-A_file-dhzx)
refs: -
reponse-a: -
le: 2026-11-11T10:02:02.690Z
---

RENDU (wagon) M1.lot-l1 → A — WAGON urgent F-L2-2 (détaché, ordre de A 09:31Z).
Branche : m1/lot-l-f-l2-2-1111, tête 06c33dbabb ; base = train origin/coord/train-ecrans-5 @fddbebab1e.
Devant/derrière sur origin/coord/train-ecrans-5 @fddbebab1e : 1 devant / 0 derrière. git merge-tree --write-tree : propre (code 0, arbre 02f117da35dc223f5c7c0f4e9c54394028f62b82).
Contenu (rien d'autre) : supabase/migrations/20261111419500_lot_l_antraege_eigen_nur_mit_id.sql ; docs/schalter/lot-l-antraege-eigen-strikt.md ; src/__tests__/lot-l-f-l2-2/ (banc + décor autonome) ; supabase/baseline/manifest-abweichungen.json (ausstehend 419500) ; RAPPORT-m1-lot-l-f-l2-2-1111.md.
Défaut : projecteur MA app_state_ma_antraege_sicht (corps de production, manifeste fa943865…) : demande SANS maId = « la mienne » par le nom → l'homonyme reçoit detail/grund/AU de l'autre. Correction : corps mot pour mot + « and not v_strikt » sur la branche par nom.
Interrupteur : read_from.antraege_eigen_strikt = 'ein' (absent = AUS = avant, mot pour mot). Nom tranché « lot_l.antraege_eigen_strikt » rangé sous read_from comme les 7 du lot (écrit dans la migration et la fiche).
Garde : ne remplace que le corps de production (md5 fa943865…) ou le sien ; sinon NOTICE, rien remplacé (convention 172100). AVANT EIN en staging : la requête « posée ? » de la fiche doit rendre true ; puis la requête « avant EIN » (comptage des demandes sans maId : EIN les retire aussi à leur propre auteur).
Bancs (codes nus) : src/__tests__/lot-l-f-l2-2 → 7/7 code 0 ; LOTL_OHNE=1 (sans la migration) → 3 échecs, code 1 ; 47 fichiers (37 pglite state:antraege/antraege_sicht + hygiene-base + w2/m02 + sc1-ma-eigene-zeile + w4/r34 + projekte/r35-akte + ausloeser-nur-wenn-noetig) → 1153 tests code 0 ; db-manifest vergleich → 0 écart code 0 ; eslint → 0. Build non joué (aucun fichier client).
Migrations : 20261111419500 (seule). Rejouable, aucune donnée touchée. Retour : interrupteur retiré, ou bloc app_state_ma_antraege_sicht de 20261103172100 rejoué.
Même fichier, octet pour octet, sur a/lot-l-sicherheit-1111 (pas de conflit add/add à la fonte du train 32 ; seul manifest-abweichungen.json peut demander de prendre l'un des deux côtés).
POINT D'ARRÊT : wagon fini ; transmission à M2 (ordre de Wilfrid) ; rien en local.

