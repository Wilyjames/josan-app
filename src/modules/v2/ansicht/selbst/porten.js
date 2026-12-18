// ============================================================
//  V2-SELBST · porten.js — la seule porte nouvelle : v2_selbst_faelle(p_tage) (migration 20261218150000, LECTURE seule,
//  Geschäftsführung seule côté serveur). Les gestes restent ceux d'aujourd'hui (selbstPorten : lesen, setzen, heute).
//  Fonction absente (migration non posée, 42883 / PGRST202) ou refus : { fehler, fehlt } → l'écran dit « nicht gemessen ».
// ============================================================
async function echtesRpc(name, args) {
  const { supabase } = await import("../../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

const FEHLT = new Set(["42883", "PGRST202"]);

export function faellePorten(rpc = echtesRpc) {
  return {
    faelle: async (tage = 1) => {
      try { const d = await rpc("v2_selbst_faelle", { p_tage: tage }); return d == null ? { fehler: true, code: "" } : d; }
      catch (e) { const code = String((e && e.code) || ""); return { fehler: true, code, fehlt: FEHLT.has(code) }; }
    },
  };
}
