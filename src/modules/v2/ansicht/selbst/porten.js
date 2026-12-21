// ============================================================
//  V2-SELBST · porten.js — BRIQUE PURE (aucun import) : la seule porte nouvelle, v2_selbst_faelle(p_tage) (migrations
//  20261218150000 / 160000, LECTURE seule, Geschäftsführung seule côté serveur). Le client serveur est INJECTÉ (`rpc`) par
//  l'écran (SelbstFaelle.jsx), jamais importé ici : aucune chaîne d'import de v2 n'atteint supabase.js ni la paie
//  (banc v2/__tests__/keine-paie). Les gestes restent ceux d'aujourd'hui (selbstPorten : lesen, setzen).
//  Sans `rpc`, fonction absente (42883 / PGRST202) ou refus : { fehler, fehlt } → l'écran dit « nicht gemessen ».
// ============================================================
const FEHLT = new Set(["42883", "PGRST202"]);

export function faellePorten(rpc = null) {
  return {
    faelle: async (tage = 1) => {
      if (typeof rpc !== "function") return { fehler: true, code: "", fehlt: false };
      try { const d = await rpc("v2_selbst_faelle", { p_tage: tage }); return d == null ? { fehler: true, code: "" } : d; }
      catch (e) { const code = String((e && e.code) || ""); return { fehler: true, code, fehlt: FEHLT.has(code) }; }
    },
  };
}
