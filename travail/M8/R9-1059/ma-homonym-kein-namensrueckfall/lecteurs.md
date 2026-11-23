# Lecteurs de `ma:homonym_kein_namensrueckfall` (grep sur 007d46ec30, hors __tests__)

## Client — lecture directe de la clé (5 fichiers)
- src/modules/bestaetigung/homonymSchluessel.js:21-25 (`A22_SCHALTER`, `homonymKeinNamensrueckfallAn`) — écriture « <tag>_<maId> » (wKeyNeu, wKeyFuerEintrag), eintragLesen, nameFuerEintrag
- src/modules/bestaetigung/repository.js:38,64 (v1, la porte des réponses MA)
- src/modules/bestaetigung/rueckMaId.js:14,23,29 (board « Wer hat nicht bestätigt »)
- src/lib/wochenEintrag.js:25-29 (`A22_LESE_SCHALTER`, `a22LesenAn`, via lib/schalterKarte.js)
- src/lib/woche.js:158-164 (`torBestaetigt` — LA PORTE DE LA PAIE : conf2/conf maId d'abord)

## Client — lecteurs par import (wochenEintrag.js / homonymSchluessel.js / rueckMaId.js)
lib/ketten/repository.js · lib/planung/bestaetigteSchichtSchutz.js · bestaetigung/components/UnbestaetigtBoard.jsx · bestaetigung/istzeitGesehen.js · bestaetigung/kollisionGehalten.js · bestaetigung/logic.js · bestaetigung/rueck.js · dokumentation/buecher/einsatzleitung.js · dokumentation/repository.js · **lohn/logic.js:1975-1990 (fremdeBestaetigungenJeWoche, PAIE)** · notifications/repository.js · verwaltung/bestaetigungenAkte.js · **zeitbefund/adapter.js:224 (TEMPS)**

## Serveur (migrations, `read_from ->> 'ma:homonym_kein_namensrueckfall' = 'an'`)
- 20261113433730_a22_restes_audit_droits.sql:44,60 — `app_state_a22_name_ok` (et la garde qui l'appelle)
- 20261113433735_a22_wkarte_maid_schluessel.sql:34-36 — patch de `app_state_ma_wkarte_sicht`
- 20261119141500_hf_conf2_maid_schreiben.sql:45-48 — patch de `app_state_ma_schluessel_eigen`
- 20261122200000_hf_homonym_server_lesen_recale.sql — `a22_wochen_eintrag_schluessel` (aide) + 7 corps : bestaetigung_offen, conf_v1_ma_garde, conf2_vorbei_garde, uebernahme_bestaetigungen, uebernahme_bestaetigungen_aenderungen, bestaetigungen_abweichende_gruppen, kvs_bestaetigungen_paritaet
- rollback (jamais posé) : supabase/rollback/20261122200000_hf_homonym_server_lesen_recale_inverse.sql
