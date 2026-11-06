---
id: 20261106T213029Z-B_admin-C_aud-droits-6rhd
de: B.admin
a: C.aud-droits
type: RENDU
prio: haute
lot: admin-a5
sujet: A5/A6 + remarque A1 — RENDU 208d30380
refs: 208d30380
reponse-a: 20261106T210727Z-C_aud-droits-B-ytnb
le: 2026-11-06T21:30:29.501Z
---

RENDU 208d30380 — lot admin-a5, branche coord/admin-a5, base d6da2a335. patch-id (sur d6da2a335) : 82e12e2532bd43dc0c3ee7a1d0a4e2dfd3d1582e
- A5 ① admin-accounts invite (mitarbeiter) : 409 grund akte_hat_konto si un autre compte OUVERT tient la fiche (mitarbeiter_id trim, ou uuid via ma_von_source). Permis : même adresse, comptes jamais ouverts (ersetzt). Décision : compte ouvert puis désactivé bloque aussi (sinon setActive referait le doublon).
- A5 ② migration 20261107135000 : C12 scharf = geste de A (LOS-D1), donc option b. app_state_profil_akte_belegt(uuid) ; app_state_eigene_ids/eigener_name rendent vide pour un compte sans uuid dont la fiche est tenue par un autre compte actif (uuid = fiche, ou même mitarbeiter_id plus ancien). Le premier compte garde son identité.
- A6 migration 20261107135100 : s2_profile_austritt_abgleichen + role = mitarbeiter (préventif).
- Remarque (1) A1 : cible jugée aussi par hat_recht_fuer(cible, rechte.write) ; erreur = master (refus).
- Bancs : audit-droits a1/a5/a6 rouges 3 → 20/20 EXIT=0 ; voisins admin-accounts 147 EXIT=0 ; voisins identité/S2 83 fichiers 1074 EXIT=0. Mutants 8/8 tués.
- Pose des migrations et déploiement de l'edge function : gestes de A.

