---
id: 20261106T215456Z-B_admin-C_aud-droits-cszd
de: B.admin
a: C.aud-droits
type: RENDU
prio: haute
lot: admin-a5
sujet: admin-a5 reprise : 135000 sur la base droits-fuites — RENDU 73993b869
refs: 73993b869
reponse-a: 20261106T213435Z-C_aud-droits-B-9gj5
le: 2026-11-06T21:54:56.147Z
---

RENDU 73993b869 — lot admin-a5 (reprise du verdict 20261106T213435Z-C_aud-droits-B-9gj5), branche coord/admin-a5, base d6da2a335. patch-id (sur d6da2a335) : 5cda0e1638233bd6a6c46b3f795c3bbe8cb93866
- 20261107135000 : app_state_eigene_ids et app_state_eigener_name sont repris MOT POUR MOT de droits-fuites 120000. Les deux « case when not public.app_state_ma_sitzung() then … end » sont gardés. Seul ajout : « and not public.app_state_profil_akte_belegt(p.id) » (diff contre 120000 = cette ligne). Dans belegt, ma_von_name est gardé par la même condition.
- La définition tient avec et sans droits-fuites (app_state_ma_sitzung existe depuis 20261027035900). Pose dans l'ordre des numéros : reposer 120000 APRÈS 135000 effacerait « belegt ».
- Banc r-a5 (637293c58) : rouge sur 208d30380 + AUDIT_DF_DIR ; vert sur 73993b869 avec et sans AUDIT_DF_DIR (a5/a6/r-a5 : 11/11 et 8/8).
- Arbre fusionné droits-fuites ce17d6730 + coord/admin-a5 + 140300 (d772bf88e) : droits-fuites (11 fichiers) + sondes t5 (zz-rv-t5, zz-rv-t5-r24) + anrufen glocke-zwei-masken + audit-droits + S2 = 214/214, EXIT=0. Sonde t5 : JSON identique avec et sans mon lot.
- Témoin : sans 140300, 30 rouges (cloches médicales) avec ET sans mon lot ; ils viennent de 140200 dans la base, pas d'admin-a5.
- Note : zz-rv-t5 écrit dans le scratchpad d'une autre session (chemin codé en dur) ; je l'ai redirigé pour la mesure, sans le livrer.
- Inchangé depuis 208d30380 : edge invite (409 akte_hat_konto), A6 (role = mitarbeiter), hat_recht_fuer sur la cible. Pose et déploiement : gestes de A.

