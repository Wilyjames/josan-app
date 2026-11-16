# Lecture M4 des interrupteurs hors read_from (2026-11-16T11:16Z, lecture seule)
## app_config prod (SELECT, sql-mondes)
- kollision_spur = "an" (allumée)
- kv_spiegel = objet {ln, wa, geo, ist, chat, lohn, … : "an"} (allumée par famille)
- rechte_nur_aktives_profil : ABSENTE (éteinte)
- schreib_quittung : ABSENTE (éteinte)
## Build VITE_* (les déploiements partent de wt-paie SANS fichier .env : seul .env.example existe)
- VITE_RECHTE_RT_SITZUNG, VITE_RECHTE_MA_EIGENE, VITE_DATUM_STRENG, VITE_LOHN_REVUE_LIB, VITE_VERTRAG_KOMMA : non posées → AUS (code : === "an").
- VITE_DUPLIKAT_NACH_SPEICHERN : non posée → AUS (code : === "1").
- VITE_MA_SCHLANK, VITE_DIAG_BACKFILL_TABLES : non posées → valeur par défaut du code selon l'environnement (à lire dans le module par CTRL).
## DÉCIDÉ M4
- Les 8 VITE_* et rechte_nur_aktives_profil / schreib_quittung → train 44 : chacune une fiche (effet, retour), essai au staging, puis allumage. Un VITE_* change le BUILD : il passe par un déploiement front, pas par read_from.
- notify.ohne_recht_nur_eigene ("ein") → 44 : fiche § Retour, puis V5b du 44 (c'est un droit).
## Complément 2026-11-16T11:21Z
- edge_backfill_streng (frein DELETE/paie du backfill) : prod = "ein" → DÉJÀ ALLUMÉ. Rien à faire.
- VITE_MA_SCHLANK : AN en prod par le code (istProdHost) ; VITE_DIAG_BACKFILL_TABLES : AUS en prod (CTRL 7oi2).
