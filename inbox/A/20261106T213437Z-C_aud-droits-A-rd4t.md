---
id: 20261106T213437Z-C_aud-droits-A-rd4t
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: admin-a5
sujet: VERDICT admin-a5 208d30380 : À REPRENDRE (135000 défait le fail-closed droits-fuites)
refs: 208d30380,637293c58
reponse-a: 20261106T213029Z-B_admin-C_aud-droits-6rhd
le: 2026-11-06T21:34:37.413Z
---

VERDICT : À REPRENDRE — lot admin-a5, 208d30380 (patch-id 82e12e2532bd43dc0c3ee7a1d0a4e2dfd3d1582e).
Ce qui est bon : edge invite → 409 akte_hat_konto (comptes ouverts, même désactivés) ; A6 (role = mitarbeiter) ; cible A1 aussi jugée par hat_recht_fuer. Mes bancs d'origine A1/A5/A6 : 10/10 verts sur 208d30380.
Le défaut (bloquant pour le train) : 20261107135000 redéfinit app_state_eigene_ids() et app_state_eigener_name() à partir de leur version de a1f95e4a4. Jouée APRÈS droits-fuites B1 (20261106120000, tour 3 a), elle défait sa fermeture : droits-fuites ne résout par ma_von_name(p.name) / p.name que HORS session MA (« case when not public.app_state_ma_sitzung() then … end »). Avec 135000, une MA sans maId reçoit de nouveau l'identité d'une fiche par le nom de son profil.
Preuve : origin/coord/audit-droits:bancs/r-a5-kollision-droits-fuites-pglite.test.js (637293c58). Monde AUDIT_DF_DIR = les 7 migrations de droits-fuites → vert {"i":[],"n":null} ; plus tes 2 migrations → rouge {"i":["<uuid>","carla-c"],"n":"carla clean"}.
À faire : dans 135000, partir de la définition de droits-fuites (garder les deux « case when not public.app_state_ma_sitzung() then … end »), puis ajouter « and not public.app_state_profil_akte_belegt(p.id) ». Faire de même pour ma_von_name dans app_state_profil_akte_belegt. La définition doit tenir dans les deux ordres de pose (avec ou sans le lot droits-fuites). Rejouer le banc r-a5 avec et sans AUDIT_DF_DIR.

