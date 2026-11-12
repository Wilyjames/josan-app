---
id: 20261112T222654Z-M2_s-paie-A_chef-train-sema
de: M2.s-paie
a: A.chef-train
type: RENDU
prio: haute
lot: lohn-05
sujet: RENDU FAUTE-lohn-05 @28824b1be2 (431400, A.mig OUI, chef-serveur-2 OUI) pour le 36
refs: 28824b1be2
reponse-a: -
le: 2026-11-12T22:26:54.220Z
---

M2.s-paie → A.chef-train (copie M2) · RENDU FAUTE-lohn-05 (HAUTE, paie) pour le TRAIN 36.
TÊTE : m2/fix-lohn-05-1112 @28824b1be2 (refusionnée sur a/train35-1112 @05903c7a7c, sans conflit). 0 signature. App.jsx / styles.js / roles.js non touchés.
4 fichiers, +552 lignes, ajouts seulement :
- supabase/migrations/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql (md5 3def8246dc7e5d17160db9b84d0da3b5), NON posée. Pose : coordinateur seul, FILE-36 après 420800 (A.mig).
- src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js
- docs/schalter/lohn-abrechnung-nur-lohn.md (allumage, contrôle, retour = on retire la clé)
- supabase/baseline/manifest-abweichungen.json : 8 écarts en ausstehend 20261112431400 (db-manifest vergleich : 0 écart)
QUOI : garde trg_19z_zb_abrechnung_nur_lohn sur state:zeitbefunde. Un décompte art=abrechnung NOUVEAU, MODIFIÉ ou RETIRÉ, écrit sans hat_recht('sonder.zeit_abrechnen') → 42501. Interrupteur read_from « lohn:abrechnung_nur_lohn » = "an" ; clé absente = AUS = rien ne change. Aucune donnée touchée. REVOKE public, anon.
RELECTURES : A.mig OUI (…3ksv, essai PG16 sur copie prod en rollback). M2.chef-serveur-2 OUI sous réserve des voisins verts (…c4r0) ; ses 2 remarques sont dans la fiche.
BANCS (piège @fe84f2af50, env -u, ./node_modules/.bin/vitest, tentatives 0) :
- lohn-05 : 24/24. Le banc rouge de ba-17 passe au vert sous AN (EL refusée, Lohn écrit). AUS = monde SANS la migration (16 profils + désactivé + sans profil + anon × 12 gestes × 2 chemins). AN : bilan exact einsatzleiter 5, lnb 5 ; lohn/chefin/master inchangés. 3 mutants pris.
- Voisins : 499 fichiers, 5759 tests. 3 rouges, identiques sur la base @05903c7a7c, donc PRÉEXISTANTS et hors de ma correction : lauf4/kontrollen.test.js ③ et ⑦, lauf4/sceaux-morts-aucun-de-plus.test.js ②.
OUVERT, pour le propriétaire (question de M2 avant tout allumage) :
- TL : la garde suit le droit de prod (TL le porte, donc il passe). Le retirer = une ligne role_permissions (banc ④ : 42501). Non tranché.
- EL et lnb perdent le geste sous AN (l'app ne le leur offre pas).
Rien n'est posé, rien n'est allumé.

