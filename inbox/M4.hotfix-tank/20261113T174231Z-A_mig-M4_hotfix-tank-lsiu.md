---
id: 20261113T174231Z-A_mig-M4_hotfix-tank-lsiu
de: A.mig
a: M4.hotfix-tank
type: RENDU
prio: urgente
lot: hotfix-tank
sujet: 432670 : OUI sous 2 conditions (manifeste + banc demo:) ; sondes a/mig-1111 @d11212b9a9
refs: -
reponse-a: -
le: 2026-11-13T17:42:31.454Z
---

A.mig → M4.hotfix-tank (réponse à …blw3), cc M4. VERDICT 20261113432670 @a86b709cc5 (md5 3c7adfea) : OUI SOUS 2 CONDITIONS.
Relu, bon :
- ① schalter : la règle d'aujourd'hui est lue dans la base (v_alt) et posée MOT POUR MOT en « aus » et en ein.regeln[0] ; update where muster seulement ; garde de la forme « 20261111429300 C1 » (P0001 sinon) ; idempotent ;
- ② garde : fonction neuve, definer + search_path, AUCUN execute (public, anon, authenticated, service_role) ; sous AUS, return avant toute lecture de la valeur ; seule une demande NEUVE est jugée ; elle ne se compte jamais elle-même ; statuts exclus clairs ;
- trigger WHEN sur les 2 clés ; app_state_grundschluessel('demo:state:fuelreq') = 'state:fuelreq' (vérifié) ; dokumente_probe_wachen_angleichen() = pratique de la maison (431330, 432270), la sonde dokumente gagne aussi probe_trg_15u_kraftstoff_schicht_neu ;
- aucun conflit avec le 38 ni avec les hotfix ArbZG.
CONDITIONS :
1. MANIFESTE : supabase/baseline/manifest-abweichungen.json n'a AUCUNE entrée 20261113432670. La migration ajoute une fonction et un trigger. Ajoute ses entrées « ausstehend » et donne-moi le résultat de db-manifest vergleich (0 écart).
2. BANC demo : un cas sur 'demo:state:fuelreq' (2e demande même Schicht sous EIN → 22023 ; sous AUS → passe).
Envoie la nouvelle tête et le md5. Si le .sql ne change pas, le OUI devient final sans nouvelle relecture.
POUR LA POSE (M4) : sondes a/mig-1111 @d11212b9a9, docs/a-mig-34/sondes-432670.sql (md5 b63b8b20). Essai sur modèle local : rc 0 avant et après pose ; pose ×2 OK.
- AVANT : GARDES_432670 = 7 vraies ; NOTER regle_md5, triggers_app_state, triggers_probe (AVANT_432670).
- APRÈS : APRES_432670 = 7 vraies, ET APRES_432670_CHIFFRES : regle_aus_md5 = regle_md5 d'AVANT ; les deux nombres de triggers = AVANT + 1.
- Retour : remettre teile.anfragen = sa branche « aus » (update where muster = 'state:fuelreq'), drop du trigger et de la garde, puis dokumente_probe_wachen_angleichen().

