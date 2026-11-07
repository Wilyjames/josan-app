# ct25.json — contrôle en lecture seule du train 25 (k3/deploy-t25 d04b54d73)

Format : `{clé: un SELECT unique}`, 20 clés, comptes seulement. Aucune donnée personnelle,
aucune clé non exécutable (pas de `00_lisez_moi`, pas de `namens_schluessel` ni `kv_ts`).
ct24b.json n'étant pas dans le dépôt, le format suivi est celui de controles-t24.json (13/13 passé).

## Attendu en prod (tout autre chiffre = écart)

| clé | attendu |
|---|---|
| `01_registre_17` | presentes 17, manquantes 0 |
| `m_<migration>` · `fonctions_presentes` | = `fonctions_attendues` |
| `m_<migration>` · `fonctions_conformes_corps_secdef_config` | = `fonctions_attendues` (md5(prosrc) = corps du fichier, prosecdef et proconfig attendus) |
| `m_<migration>` · `trigger_*` | 1 (présent, non désactivé, branché sur la bonne fonction et la bonne table) |
| `m_<migration>` · données (eigen_spec, lesematrix, tabellen_klassen, table/RLS konto_geloescht) | 1 (`classes_dispo_gruppe_3` : 3) |
| `m_20261107155000…` · `feldprojektion_vertragverlauf` | 1 si la forme `app:stammdaten` avait un `vertrag` (la migration ne pose `vertragVerlauf` que dans ce cas ; 0 = à regarder, pas forcément une faute) |
| `90_anon_execute` | fonctions_touchees 17, anon_execute_ouvert 0, public_execute_ouvert 0 |
| `91_detail_par_fonction` | non_conformes 0, total 17 |

Attendus par fonction (prosecdef / proconfig) :
push_faellige_beanspruchen, push_erreichbarkeit : definer / `search_path=""` ;
konto_geloescht_trg, app_state_ist_reine_verschiebung, lohndroits_kraftstoff_konto_garde,
app_state_vorschuss_garde, lohnmonat_geschlossen, lohndroits_lohnabzug_monat_garde,
app_state_datei_urteil, dokumente_ablauf_pruefen : definer / `search_path=public, pg_temp` ;
app_state_ma_tag_kopie_eigen, app_state_ma_plan_sicht, monatsabschluss_ohne_personen,
monatsabschluesse_ohne_personen_trg : invoker / `search_path=public, pg_temp` ;
app_state_ma_ich_streng, app_state_ma_sakrakanal_sicht, app_state_ma_lnanfragen_sicht :
invoker / proconfig null.

Si `fonctions_conformes…` < attendues alors que `fonctions_presentes` = attendues : une autre
version du corps est en place (rejouée par-dessus, ou migration posée avant une retouche du fichier).

## Essai (PGlite, schéma minimal, les 17 fichiers tels quels)

- monde vide : 0 partout, non_conformes 17/17 ;
- après les 17 migrations : 17/17, tout conforme, anon 0, public 0 ;
- monde faussé (EXECUTE rendu à anon sur push_erreichbarkeit, garde vorschuss remplacée
  invoker sans config) : anon_execute_ouvert 1, conformes 0 pour 152800, non_conformes 1.

Rejouer : `node essai.mjs <dossier des 17 .sql> ct25.json` (depuis le dépôt, pour `@electric-sql/pglite`).
Régénérer : `python3 gen.py <dossier des 17 .sql> ct25.json fonctions.json`.
