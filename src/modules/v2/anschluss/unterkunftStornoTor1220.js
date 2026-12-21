// ============================================================
//  V2 · ANSCHLUSS · unterkunftStornoTor1220.js (compte 3, K-CONCEPT-FIN-C, lot 11, 20.12.2026) — la LECTURE des frais
//  d'annulation saisis (RPC v2_unterkunft_storno_rest_lesen, BESOIN COORD2), pour concept:v2_unterkunft_storno_1220.
//  Importée SEULEMENT par signaleTor.js (hors du noyau pur anschluss/index.js : banc vertretung-porte-1219 ①). Appelée
//  seulement clé AN, au montage de « Meine Signale » (propagation/unterkunftStorno1220.js). Ne lève jamais.
//  Client absent, RPC absente (migration non posée), clé serveur AUS (55000), droit manquant : null → « Preis nicht festgelegt ».
// ============================================================
import { appSupabase } from "../kern/appTor.js";
import { REST_RPC } from "../propagation/unterkunftStorno1220.js";

/** → les lignes { vertrag_id, betrag_cent, erfasst_am } ou null (non lues). */
export async function stornoRestLesen({ client = appSupabase } = {}) {
  try {
    const sb = typeof client === "function" ? client() : null;
    if (!sb || typeof sb.rpc !== "function") return null;
    const { data, error } = (await sb.rpc(REST_RPC)) || {};
    return !error && Array.isArray(data) ? data : null;
  } catch { return null; }
}
