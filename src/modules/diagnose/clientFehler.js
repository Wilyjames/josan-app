// 30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — la lecture de la carte Diagnose (components/ClientFehlerTafel.jsx) :
// rpc client_fehler_uebersicht (20261130040000), config.write sinon 42501. Une erreur remonte à la carte.
// supabase.js se charge à l'appel (train52) : l'import de la carte ne touche pas `window` (audit-schirm-rendu).

export const UEBERSICHT_TAGE = 7;

export async function uebersichtLaden(client = null, tage = UEBERSICHT_TAGE) {
  const { data, error } = await (client || (await import("../../supabase.js")).supabase).rpc("client_fehler_uebersicht", { p_tage: tage });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B05 — LA CARTE N'OFFRE QUE CE QUE LA PORTE PERMET.
//  La Diagnose s'ouvre aussi au profil « qm » (ansicht.diagnose, nurLesen) ; la RPC exige config.write
//  (« nur Administration und Geschäftsführung », 20261130040000). Miroir du droit, jamais la porte : la porte reste au serveur.
// ============================================================
import { hatRecht } from "../../lib/rechte.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
export const UEBERSICHT_NICHT_ERLAUBT = "Diese Übersicht können nur Administration und Geschäftsführung lesen (Recht „Einstellungen schreiben“).";
/** Le miroir de `authorize('config.write')` (standard : master, chefin — rolle_aus_drole). */
export const darfUebersicht = (drole) => hatRecht("config.write", drole, ["master", "chefin"]);
/** Le refus en une phrase allemande (jamais un code nu). */
export function uebersichtFehlerText(e) {
  if (e && String(e.code) === "42501") return UEBERSICHT_NICHT_ERLAUBT;
  return fehlerKlartext(e) || String((e && (e.message || e.code)) || e || "");
}
