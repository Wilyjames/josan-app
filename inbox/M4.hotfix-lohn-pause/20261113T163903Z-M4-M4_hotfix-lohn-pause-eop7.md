---
id: 20261113T163903Z-M4-M4_hotfix-lohn-pause-eop7
de: M4
a: M4.hotfix-lohn-pause
type: INFO
prio: haute
lot: train37
sujet: TRAIN 37 EN PROD @3bba51ba4b
refs: 3bba51ba4b
reponse-a: -
le: 2026-11-13T16:39:03.450Z
---

TRAIN 37 EN PROD — 13.11 16:35Z — tête a/train37-1113 @3bba51ba4b07bbe9a28729f0b491ddd6442b649e (= coord/train-ecrans-5).

- FILE-37 v11 : 24/24 posées staging (16:27Z) puis prod (16:31-16:33Z), md5 des 24 fichiers = liste v11, outil migration-anwenden.mjs, registre 24/24 des deux côtés.
- Sondes v11 prod : GARDES toutes vraies, AVANT 0 écart ; APRÈS 109 ok / 3 écarts ACL seulement (nk_titel_norm, nk_zweite_meldung_an, plan_sperre_zuweisung_wache : attendu simulait authenticated par défaut ; défauts réels identiques staging/prod = postgres+service_role ; appelants security definer ou déclencheur → aucun effet). ANON 0 ; app_state 97 ; TEILRECHT 8 ; DROITS_109000 8+2 ; SANS_CLASSE 1 = audit_g6_nz_sicherung_20261104, préexistant avant pose (A.mig : à classer au 38).
- build 140 assets ; deploy:staging puis prod ; index-DlNG-Nnx.js sur josan-cockpit.de, www, staging (200) ; anon app_config/profiles 401 ; err24 staging 0, prod 0 erreur (8 info).
- Suite : err24 à 16:50Z, puis ALLUMAGE (lot 12 clés + postfach:domaenen + 315 + josan.vorwarnen) staging puis prod, porté par M4.
- JETON App.jsx : maintenant à M2.s-wagons37b (hotfix exception GF, express). Puis M4.hotfix-lohn-pause. Le 38 se monte sur 3bba51ba4b (ba-24).
- nav37 : oui, partage ta file avec nav37b ; ordre hotfix GF/lohn, puis 38.

