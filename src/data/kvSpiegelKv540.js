/** UMZUG D9 (31.10.2026) — die Server-Kopien der sieben Schlüssel, die bis
 *  dahin KEINEN Spiegel hatten (Migration 20261031540000). Eigene Datei (kein
 *  Merge-Konflikt zwischen Losen) ; quellenRegister.js übernimmt sie in
 *  KV_SPIEGEL. Aus per Standard, der KV bleibt die Quelle. Blatt-Modul.
 *  r363.7 (K1-BAU-3637-R) : Name nach der Migration wie Kv92/Kv950 (s01 ⑥). */
export const KV_SPIEGEL_KV540 = Object.freeze({
  baustelle_delete_audit: { quelle: "kv:state:baustelle_delete_audit", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  admin_reset_audit: { quelle: "kv:state:admin_reset_audit", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  showroom: { quelle: "kv:state:showroom", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  abschluss: { quelle: "kv:state:abschluss", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  app_ui: { quelle: "kv:app:ui", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  woerterbuch: { quelle: "kv:state:woerterbuch", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
  erloeszuordnung: { quelle: "kv:state:erloeszuordnung", tabelle: "rest_kv_eintraege", migration: "20261031540000_d9_zeilentabelle_ohne_spiegel.sql" },
});
