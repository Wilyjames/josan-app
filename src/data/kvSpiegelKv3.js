/** Plan KV, Stufe C du DB-Agent (branche fix/w2-kv3b, 27.10.2026) — ses copies
 *  serveur, dans leur propre fichier (pas de conflit de fusion entre agents) ;
 *  quellenRegister.js les reprend telles quelles dans KV_SPIEGEL. Mêmes règles :
 *  coupé par défaut, le KV reste la source. Module feuille : aucun import. */
export const KV_SPIEGEL_KV3 = Object.freeze({
  unterkunft_entscheidungen: { quelle: "kv:state:unterkunft_entscheidungen", tabelle: "unterkunft_entscheidungen + unterkunft_kandidaten",
    migration: "20261027000200_kvs_unterkunft_entscheidungen.sql" },
  material: { quelle: "kv:state:material (inventar)", tabelle: "material_inventar",
    migration: "20261027000300_kvs_material_inventar.sql" },
});
