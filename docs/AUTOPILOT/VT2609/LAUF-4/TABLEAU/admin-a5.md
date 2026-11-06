# admin-a5 — A5 (invite sur fiche ouverte), A6 (austritt), remarque (1) A1

- Base : d6da2a335 (admin-a1 ACCEPTÉ). Fichiers : supabase/functions/admin-accounts/index.ts ; migrations 20261107135000 (A5 ②), 20261107135100 (A6).
- A5 ① invite (role mitarbeiter) : 409 « akte_hat_konto » si un autre compte OUVERT porte la fiche (mitarbeiter_id ou uuid ma_von_source). Permis : même adresse, comptes jamais ouverts (ersetzt). Décision : un compte ouvert puis désactivé bloque aussi (réactiver par setActive).
- A5 ② : C12 scharf reste un geste de A (LOS-D1). Choix : app_state_eigene_ids / app_state_eigener_name ne résolvent plus un compte sans uuid quand la fiche est tenue par un autre compte actif (uuid, ou même mitarbeiter_id plus ancien). Le premier compte garde son identité.
- A6 : s2_profile_austritt_abgleichen + « role = mitarbeiter » (préventif, mesure prod demandée à A par C).
- Remarque (1) A1 : cible jugée aussi par hat_recht_fuer(cible, rechte.write) ; erreur = master (refus).
- Bancs : audit-droits 20/20 ; voisins admin-accounts 14 fichiers/147 ; voisins identité/S2 83 fichiers/1074 ; mutants 8/8.
- Déploiement de l'edge function et pose des migrations : gestes de A.

- Reprise (verdict 20261106T213435Z, À REPRENDRE) : 135000 part des définitions de droits-fuites B1 120000 (gardes app_state_ma_sitzung gardées, aussi pour ma_von_name dans belegt) + seulement « and not app_state_profil_akte_belegt ». Banc r-a5 vert avec et sans AUDIT_DF_DIR (rouge sur 208d30380 + DF). Arbre droits-fuites ce17d6730 + lot + 140300 d772bf88e : droits-fuites 11 + sondes t5 + glocke + audit-droits + S2 = 214/214 ; t5 identique avec/sans lot.

- ACCEPTÉ (C.aud-droits 20261106T220819Z, C.rel-df 20261106T220024Z) sur 73993b869.
- Rebase train 23 : branche neuve coord/admin-a5-t23 depuis dcccbfb32 (cherry-pick des 5 commits, sans conflit). patch-id a1 + a5 identique sur les deux bases. Bancs : audit-droits 21, voisins admin-accounts 150, identité/S2 1101, gardes droits-fuites (arbre fusionné + 140300) 214 — tous EXIT=0.

État 2026-11-06 : RENDU delta t23 chez A.rel-droits (C en pause).
