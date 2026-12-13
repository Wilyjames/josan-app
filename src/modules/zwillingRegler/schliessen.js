// ============================================================
//  Z1 (13.12.2026) — LE DROIT DE FERMER SUIT LE CATALOGUE (clé zwilling:schliessen_katalog_1213 ; dépend de l'étape 1,
//  zwilling:katalog_verteilung_1213). Réponse M3 point 7 : peut « Erledigt » = porteur actuel (règle d'hier, inchangée) OU
//  profil que la ligne du catalogue du modèle nomme OU sa Vertretung du jour. Le serveur juge (zwilling_darf_schliessen) ;
//  paie et geld restent au porteur. AUS : schliessenKatalogAn() faux — aucun appel, la règle d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { verteilungAn } from "./stand.js";

export const SCHLIESSEN_SCHALTER = "zwilling:schliessen_katalog_1213";

export function schliessenKatalogAn() {
  try { return verteilungAn() && schalterAn(SCHLIESSEN_SCHALTER) === true; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Le serveur dit-il que je peux fermer l'étape nr de cet Ablauf par le catalogue ? Toute erreur = non (règle d'hier). */
export async function katalogDarfSchliessen(ketteId, nr, { rpc = echtesRpc, an = schliessenKatalogAn } = {}) {
  if (!an()) return { darf: false };
  try {
    const r = await rpc("zwilling_darf_schliessen", { p_kette_id: String(ketteId || ""), p_nr: Number(nr) || null });
    return r && r.darf === true ? { darf: true, via: r.via, profil: r.profil } : { darf: false, grund: (r && r.grund) || "" };
  } catch { return { darf: false, grund: "nicht_gelesen" }; }
}
