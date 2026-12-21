// 30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — la lecture de la carte Diagnose (components/ClientFehlerTafel.jsx) :
// rpc client_fehler_uebersicht (20261130040000), config.write sinon 42501. Une erreur remonte à la carte.
// supabase.js se charge à l'appel (train52) : l'import de la carte ne touche pas `window` (audit-schirm-rendu).

export const UEBERSICHT_TAGE = 7;

export async function uebersichtLaden(client = null, tage = UEBERSICHT_TAGE) {
  const { data, error } = await (client || (await import("../../supabase.js")).supabase).rpc("client_fehler_uebersicht", { p_tage: tage });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}

// N1 (13.12.2026, lot réseau) : le dernier message (nettoyé) de chaque refus — rpc client_fehler_meldungen
// (20261213600400, même droit config.write). TOLÉRANT : serveur sans la fonction, ou toute erreur → aucun message
// (la carte montre les nombres comme avant ; l'erreur de droit, elle, vient déjà de client_fehler_uebersicht).
export async function meldungenLaden(client = null, tage = UEBERSICHT_TAGE) {
  try {
    const { data, error } = await (client || (await import("../../supabase.js")).supabase).rpc("client_fehler_meldungen", { p_tage: tage });
    return !error && Array.isArray(data) ? data : [];
  } catch { return []; }
}
/** Les lignes du compteur, chacune avec son message quand il y en a un (même jour, même cible, même SQLSTATE). */
export function mitMeldung(zeilen, meldungen) {
  const karte = new Map((Array.isArray(meldungen) ? meldungen : []).filter((m) => m && m.meldung)
    .map((m) => [`${m.tag}|${m.ziel}|${m.sqlstate}`, m.meldung]));
  return (Array.isArray(zeilen) ? zeilen : []).map((z) => {
    const m = karte.get(`${z.tag}|${z.ziel}|${z.sqlstate}`);
    return m ? { ...z, meldung: m } : z;
  });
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
