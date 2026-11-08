# Lot E4 (rouges serveur) — Business-Audit 05.11.2026 · ce que la coordination applique

Rien de ce dossier n'a été joué sur staging ni sur prod.

## Migrations (supabase/migrations, dans l'ordre)

| Fichier | Constat | Effet | Banc |
|---|---|---|---|
| 20261105030000_audit_e4_datei_meta_index.sql | AUD-BACK-G6-020 | `app_state_datei_meta` en plpgsql : une lecture par clé (`s.key = v_k`, index), la policy ne juge que les lignes demandées | audit-e4/e4-datei-meta-index |
| 20261105030100_audit_e4_verlauf_am_begrenzt.sql | NEU-SRV-01 | `am` ≤ now() + 5 min dans `verlauf_anhaengen`, `eventlog_kv_eintrag`, `verlauf_uebernahme_aus_kv` (+ `ts_client`) | audit-e4/e4-verlauf-am-begrenzt |
| 20261105030200_audit_e4_dokumente_ausloeser_nur_wert.sql | AUD-BACK-G6-019 | 4 déclencheurs de app_state en `UPDATE OF value` (+ constructeur de trg_95) | audit-e4/e4-dokument-setzen-messung |
| 20261105030300_audit_e4_g6_036_app_config_weissliste.sql | AUD-BACK-G6-036 (décidé OUI 05.11) | app_config : MA et comptes sans profil Dispo ne lisent que read_from, kv_spiegel, kollision_spur, schreib_quittung | audit-e4/e4-rechte-realtime |
| 20261105030400_audit_e4_g6_022_realtime_publikation.sql | AUD-BACK-G6-022 (décidé OUI 05.11) | 11 tables hors de supabase_realtime ; client : branche tabellen_rt retirée de src/supabase.js | audit-e4/e4-rechte-realtime, perf-0311 |

`supabase/baseline/manifest-abweichungen.json` : entrées « ausstehend » des cinq.

## Script d'opération (staging ; refuse ailleurs si une ligne n'est pas de la campagne)

`1-verlauf-zukunft-trocken.sql` (lecture seule) → `1-verlauf-zukunft-ausfuehren.sql` → retour `1-verlauf-zukunft-rollback.sql`.
APRÈS la migration 030100. Archive (quelle_key `verlauf` → `verlauf_zukunft_archiv`, ligne entière sauvegardée dans
`audit_e4_verlauf_zukunft`), ne supprime rien. Attendu staging : 302 lignes, prod : 0 (« nichts zu tun »).

## Anciennes propositions (supabase/vorschlaege — gardées comme renvoi, NE PLUS jouer)

- `20261105030300_audit_e4_g6_036_app_config_weissliste.sql` → migration 20261105030300.
- `20261104030500_audit_g6_realtime_ohne_tabellen_rt.sql` → migration 20261105030400.
