// 24.12.2026 (Z5-SERVER, tranché par COORD2) — LES ADRESSES PASSENT PAR NOTRE SERVEUR. Clé `fix:adressen_server_1224` (AUS : le navigateur
// demande lui-même aux services de cartes, comme hier). AN : la même question part à la fonction Edge « adressen », qui garde chaque réponse,
// « introuvable » compris ; aucune adresse ne quitte plus l'appareil vers un service étranger. Fonction muette : « la carte ne répond pas »,
// jamais un retour au chemin direct. Fiche : docs/schalter/fix-adressen-server-1224.md.
import { readFromKarte } from "./schalterKarte.js";

export const ADRESSEN_SERVER_SCHALTER = "fix:adressen_server_1224";
export const adressenServerAn = () => { try { return readFromKarte()[ADRESSEN_SERVER_SCHALTER] === "an"; } catch { return false; } };

let ruf = null;
/** Bancs : `(url) => Promise<{ data, error }>` ; null = la vraie fonction. */
export function _kartenRufSetzen(f) { ruf = typeof f === "function" ? f : null; }
const echt = async (url) => { const { supabase } = await import("../supabase.js"); return supabase.functions.invoke("adressen", { body: { url } }); };

/** Comme `fetch(url)` pour geo.js : { status, ok, json() }. Lève sans réseau, comme fetch. */
export async function kartenFrage(url) {
  const { data, error } = await (ruf || echt)(url);
  const http = error && error.context && Number(error.context.status);
  if (error && !http) throw error;
  const status = error ? http : Number(data && data.status) || 502;
  return { status, ok: status >= 200 && status < 300, json: async () => data.daten };
}
