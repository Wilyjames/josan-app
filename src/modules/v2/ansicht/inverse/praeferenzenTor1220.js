// ============================================================
//  V2 · ANSICHT · INVERSE · praeferenzenTor1220.js (compte 3, K-CONCEPT-FIN-C, lot 22, 20.12.2026) — la LECTURE des préférences
//  saisies (RPC v2_praeferenzen_lesen, BESOIN COORD2), pour concept:v2_praeferenzen_1220. Importée SEULEMENT par reelWelt.js ;
//  szenario/ reste pur. Appelée seulement clé AN, au calcul de l'écran (szenario/praeferenzen1220.js). Ne lève jamais.
//  Client absent, RPC absente (migration non posée), clé serveur AUS (55000), droit manquant : null → aucun effet.
// ============================================================
import { appSupabase } from "../../kern/appTor.js";
import { PRAEF_RPC } from "../../szenario/praeferenzen1220.js";

/** → les lignes { id, art, ressource_id, engagement_id, baustelle } ou null (non lues). */
export async function praeferenzenRpcLesen({ client = appSupabase } = {}) {
  try {
    const sb = typeof client === "function" ? client() : null;
    if (!sb || typeof sb.rpc !== "function") return null;
    const { data, error } = (await sb.rpc(PRAEF_RPC)) || {};
    return !error && Array.isArray(data) ? data : null;
  } catch { return null; }
}
