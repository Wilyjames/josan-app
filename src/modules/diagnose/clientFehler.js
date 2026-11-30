// 30.11.2026 · CLIENT-FEHLER-ZÄHLER (M3) — la lecture de la carte Diagnose (components/ClientFehlerTafel.jsx) :
// rpc client_fehler_uebersicht (20261130040000), config.write sinon 42501. Une erreur remonte à la carte.
// supabase.js se charge à l'appel (train52) : l'import de la carte ne touche pas `window` (audit-schirm-rendu).

export const UEBERSICHT_TAGE = 7;

export async function uebersichtLaden(client = null, tage = UEBERSICHT_TAGE) {
  const { data, error } = await (client || (await import("../../supabase.js")).supabase).rpc("client_fehler_uebersicht", { p_tage: tage });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}
