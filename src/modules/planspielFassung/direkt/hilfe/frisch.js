// La lecture fraîche d'une clé (sortie de teile/graph.js le 24.12.2026 : graph et nachmessen s'importaient l'un l'autre).
/** Une clé de l'app → { da, wert } ; da = le serveur vient de répondre (une clé absente : da, wert null). Un repli de l'appareil : pas lu. */
export async function frisch(SG, key) {
  try { const r = await SG.sGetStand(key, null); return r.gefallen ? { da: false, wert: null } : { da: true, wert: r.wert ?? null } } catch { return { da: false, wert: null } }
}
