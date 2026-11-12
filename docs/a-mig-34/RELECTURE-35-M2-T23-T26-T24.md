# Relectures pour le 35, 10:33–10:42Z (A.mig, 10:42Z)

Base n28 (prod 33a + les 28 du 34). Pose avec ON_ERROR_STOP en une transaction, rejeu, diff du catalogue. Bancs : *.test.js modifiés par la branche, SANS banc navigateur (exclus), env -u VITE_SUPABASE_*.

| Version | Branche | md5 | Pose/rejeu | Bancs | Verdict |
|---|---|---|---|---|---|
| 431130 T14 v2 | m2/t14-union-t21-1112 @f304a672d3 | f73748ddaa287b2750f8a37c7282d5de | rc 0 / 0 | 69/69 | OUI |
| 431170 | m2/ext-402100-1112 | 241c404adb01605d00b1c296823c0b77 | rc 0 / 0 | 13/13 | OUI (après 402100) |
| 431150 | m2/reste-non-fait-1112 @40bd6fb115 | (voir branche) | rc 0 / 0 | 409/409 | OUI |
| 429860 | m2/zero-plansperre-reste-1111 @db5bffda98 | 2aa740bbfb7a520d1404b9cb6497d769 | rc 0 / 0 | 23/23 | OUI |
| 431140 p046 | m2/zero-fautes-app-2-1112 @535540c9ed | 077a41e143d90417efff56f1ff0718b2 | rc 0 / 0 | 1122/1123 | OUI sur la migration ; BRANCHE rouge T12 |
| 431160 b1 | m2/b1-eigen-viele-1112 | 4f66aa7743ad92cfef8d7e709799a2eb | rc 0 / 0 | 9/9 | OUI |
| 431180 | m2/antraege-eigene-1112 | 45d12fc2232adc2d13ecdcec5af1959e | rc 0 / 0 | 21/21 | OUI |
| 402160 T23 | a/t23-1112 | a579085fca5f2369286a45476c2c1ec9 | rc 0 / 0 | 56/56 | OUI |
| 402190 T26 | a/t26-1112 | 9d51efe28307b6a14bef9ac16fdb507a | rc 0 / 0 | 7/7 | OUI |
| 402170 T24 | a/t24-1112 | 2f45ca6314e766d975bb05c807071021 | rc 0 / 0 | 11/11 | OUI |

## Points lus
- **431130** : l'enveloppe plan_woche_schreiben garde l'ACL (authenticated, service_role), SECURITY DEFINER et search_path. _monat_vorher est réservée à service_role. AUS : l'appel passe tout droit.
- **431150** : spec state:fuelreq (wochenArchiv MA et masque Einsatzleitung) INERTE, car le client de prod n'écrit pas ce champ. tankbeleg_doppel_pruefen : 2 blocs seulement.
- **429860** : IMMUTABLE → STABLE. pg_depend = 0 : aucun index, contrainte, colonne générée ni policy.
- **431140** : planbar_medizinisch et dok_ablauf_ma_soll : diff limité aux lignes p046, sous verwaltung:pruefung_nach_aenderung = 'an'.
  - ROUGE DE BRANCHE : src/__tests__/m2-t12/t12-etat-cible-pglite.test.js. La clé verwaltung:pruefung_nach_aenderung manque dans docs/schalter/ETAT-CIBLE.json. Il faut l'y ajouter avant le montage.
- **431160** : table d'index dérivée (RLS, aucun droit). Deux déclencheurs AFTER sur app_state : trg_98_ma_zellen et trg_98_ma_zellen_weg.
  - Sous AUS, rien n'est écrit.
  - app_state_ma_wochen_kurz ne portait aucune greffe, donc rien n'est perdu.
  - Remplissage : manuel, après EIN (app_state_ma_zellen_nachfuellen, service_role).
- **431180** : app_state_spec_recht. L'ancienne condition est conservée ; la nouvelle (komm:antraege_ansicht = 'eigene') ne fait que réduire, sous son interrupteur. AUS = mot pour mot.
- **402160** : contrainte recréée avec admin_accounts et konfig. Fonction réservée à service_role. La purge des compteurs expirés existait déjà avant (lot L).
- **402190** : policy restrictive SELECT, sans effet tant que statistik:regeln_lesen ≠ 'ein'.
- **402170** : notification_upsert_gruppe réservée à service_role.

## c-eventlog du 35, cumul
Déclencheurs neufs sur app_state :
- trg_17_fuhrpark_protokoll_datum (T08) ;
- trg_15c_chat_nach_abschluss (T11) ;
- trg_00_pruefer_schreibsperre (T38) ;
- trg_15z_conf2_ad5_stellvertretend (conf2) ;
- trg_41b_ln_signatur_konto (T41) ;
- trg_98_ma_zellen et trg_98_ma_zellen_weg (431160).
Jusqu'à 82 → 89 si tout monte. À recompter selon les wagons.
