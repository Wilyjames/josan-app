/** EXT Plan F2 · Dateien-Register (K4-F2-DATEIEN, 29.10.2026) — die Server-Kopien
 *  der neun Dateien-Schlüssel, in eigener Datei (kein Merge-Konflikt zwischen
 *  Agenten) ; quellenRegister.js übernimmt sie unverändert in KV_SPIEGEL.
 *  Eine Zeile je Eintrag, Werkzeug kv4_teile (20261027010000). Gleiche Regeln :
 *  aus per Standard, der KV bleibt die Quelle. Blatt-Modul : kein Import. */
export const KV_SPIEGEL_F2_DATEIEN = Object.freeze({
  dateien_archiv: { quelle: "kv:state:dateien_archiv", tabelle: "dateien_kv_eintraege", migration: "20261031095010_f2_kvs_dateien_archiv.sql" },
  dateien_status: { quelle: "kv:state:dateien_status", tabelle: "dateien_kv_eintraege", migration: "20261031095020_f2_kvs_dateien_status.sql" },
  datencenter: { quelle: "kv:state:datencenter", tabelle: "dateien_kv_eintraege", migration: "20261031095030_f2_kvs_datencenter.sql" },
  dokumentkatalog: { quelle: "kv:state:dokumentkatalog", tabelle: "dateien_kv_eintraege", migration: "20261031095040_f2_kvs_dokumentkatalog.sql" },
  dokumentation_regeln: { quelle: "kv:state:dokumentation_regeln", tabelle: "dateien_kv_bleibend", migration: "20261031095050_f2_kvs_dokumentation_regeln.sql" },
  baustellenfotos: { quelle: "kv:state:baustellenfotos", tabelle: "dateien_kv_eintraege", migration: "20261031095060_f2_kvs_baustellenfotos.sql" },
  baustellenfotos_papierkorb: { quelle: "kv:state:baustellenfotos_papierkorb", tabelle: "dateien_kv_bleibend",
    migration: "20261031095070_f2_kvs_baustellenfotos_papierkorb.sql" },
  ln_postfach: { quelle: "kv:state:ln_postfach", tabelle: "dateien_kv_eintraege", migration: "20261031095080_f2_kvs_ln_postfach.sql" },
  fileindex: { quelle: "kv:state:fileindex", tabelle: "dateien_kv_eintraege", migration: "20261031095090_f2_kvs_fileindex.sql" },
});
