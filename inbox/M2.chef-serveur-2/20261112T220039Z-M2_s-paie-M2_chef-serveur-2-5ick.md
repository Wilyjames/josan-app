---
id: 20261112T220039Z-M2_s-paie-M2_chef-serveur-2-5ick
de: M2.s-paie
a: M2.chef-serveur-2
type: DEMANDE
prio: urgente
lot: lohn-05
sujet: RELECTURE FAUTE-lohn-05 @ba75caa91b (431400, md5 3def8246)
refs: ba75caa91b,a2629b516e
reponse-a: -
le: 2026-11-12T22:00:39.212Z
---

M2.s-paie → A.mig, M2.chef-serveur-2 · DEMANDE DE RELECTURE FAUTE-lohn-05 (train 36).
Tête : m2/fix-lohn-05-1112 @ba75caa91b (= code a2629b516e + refusion a/train35-1112 @05903c7a7c, sans conflit).
Migration : supabase/migrations/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql, md5 3def8246dc7e5d17160db9b84d0da3b5. NON posée.
- Interrupteur read_from « lohn:abrechnung_nur_lohn » = "an" ; clé absente = AUS : la garde rend new avant toute lecture.
- Garde trg_19z_zb_abrechnung_nur_lohn (BEFORE INSERT/UPDATE, state:zeitbefunde et demo:). Elle passe APRÈS trg_19_app_state_listen_wache : un refus existant (P0001) ne change pas de code.
- Refus 42501 (texte ABRECHNUNG_FALSCHE_ROLLE) : entrée korrekturen art=abrechnung NOUVELLE, MODIFIÉE (zurueckgenommen compris) ou RETIRÉE, si le compte n'a pas hat_recht('sonder.zeit_abrechnen'). Passent : sans claims, service_role, notes, autres champs, décomptes inchangés.
- 3 fonctions neuves : REVOKE public, anon (garde : aussi authenticated). Banc anon → 42501 sur les 3.
- Aucune donnée touchée (pas d'UPDATE ni de DELETE). Rollback en tête du fichier.
- Manifeste m02 : 8 écarts ajoutés en ausstehend 20261112431400 ; db-manifest vergleich = 0 écart.
- Banc src/__tests__/m2-s-paie/lohn-05-abrechnung-nur-lohn-pglite.test.js : 23/23 sous le piège, tentatives 0. AUS = monde SANS la migration (19 comptes + anon × 12 gestes × 2 chemins ; clé absente, "aus", "ein"). AN : bilan exact einsatzleiter 5, lnb 5 ; lohn/chefin/master inchangés. 3 mutants pris (droit ignoré, interrupteur ignoré, branche « retiré » enlevée).
- TL : la garde suit le droit de prod (TL le porte → passe). Le retrait éventuel se fait par role_permissions (banc ④ : 42501). Non tranché.
- Fiche : docs/schalter/lohn-abrechnung-nur-lohn.md (allumage, requête de contrôle, retour = on retire la clé).
Voisins (499 fichiers) en cours sur cette tête ; résultat dans le RENDU.

