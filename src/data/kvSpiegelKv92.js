/** EXT F2 · K3-F2-UNTERKUNFT (29.10.2026, #20 6492896022) — les copies serveur
 *  des Bereiche Unterkunft (7) et Fahrgemeinschaft (6), dans leur propre fichier
 *  (pas de conflit de fusion entre agents) ; quellenRegister.js les reprend telles
 *  quelles dans KV_SPIEGEL. Forme commune kv4_teile, une table par Bereich. Mêmes
 *  règles : coupé par défaut, le KV reste la source. Module feuille : aucun import. */
export const KV_SPIEGEL_KV92 = Object.freeze({
  unterkunft: { quelle: "kv:state:unterkunft", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_regeln: { quelle: "kv:state:unterkunft_regeln", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_entscheidung_regeln: { quelle: "kv:state:unterkunft_entscheidung_regeln", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_vertraege: { quelle: "kv:state:unterkunft_vertraege", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_zahlungen: { quelle: "kv:state:unterkunft_zahlungen", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_zuordnungen: { quelle: "kv:state:unterkunft_zuordnungen", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  unterkunft_elmarke: { quelle: "kv:state:unterkunft:elmarke", tabelle: "unterkunft_kv_eintraege", migration: "20261031092000_ext_f2_unterkunft_form.sql" },
  fahrgemeinschaft: { quelle: "kv:state:fahrgemeinschaft", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
  fahrgemeinschaft_papierkorb: { quelle: "kv:state:fahrgemeinschaft_papierkorb", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
  fahrgemeinschaft_probleme: { quelle: "kv:state:fahrgemeinschaft_probleme", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
  fahrgemeinschaft_regeln: { quelle: "kv:state:fahrgemeinschaft_regeln", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
  fahrgemeinschaft_vorschlaege: { quelle: "kv:state:fahrgemeinschaft_vorschlaege", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
  fahrgemeinschaften: { quelle: "kv:state:fahrgemeinschaften", tabelle: "fahrgemeinschaft_kv_eintraege", migration: "20261031092100_ext_f2_fahrgemeinschaft_form.sql" },
});
