// ============================================================
//  Z1 / AUTO-LN (14.12.2026) — L'ACCÈS AU REGISTRE SERVEUR DU LN-AUTOPILOT (migration 20261214150000).
//  Chaque porte est jugée au serveur (les deux clés, le droit de l'appelant) ; ici, rien d'autre que l'appel.
// ============================================================
let sbLaden = null;
let ERSATZ = null;
/** Test seulement : un client RPC simulé ({ rpc(name, args) → { data, error } }). */
export function lnAutopilotRegisterSetzen(c) { ERSATZ = c || null; }
async function sb() {
  if (ERSATZ) return ERSATZ;
  if (!sbLaden) sbLaden = import("../../../supabase.js").then((m) => m.supabase, (e) => { sbLaden = null; throw e; });
  return sbLaden;
}
const pruefen = ({ data, error }) => { if (error) throw error; return data; };
const rpc = async (name, args) => pruefen(await (await sb()).rpc(name, args));

export const lnAutopilotRegister = Object.freeze({
  heute: () => rpc("ln_autopilot_heute", {}),
  vormerken: ({ art, schluessel, titel, grund, daten = {} }) =>
    rpc("ln_autopilot_vormerken", { p_art: art, p_schluessel: schluessel, p_titel: titel, p_grund: grund, p_daten: daten }),
  ausgefuehrt: (id, ergebnis = {}) => rpc("ln_autopilot_ausgefuehrt", { p_id: id, p_ergebnis: ergebnis }),
  entfallen: (id, grund) => rpc("ln_autopilot_entfallen", { p_id: id, p_grund: grund }),
  einspruch: (id, grund) => rpc("ln_autopilot_einspruch", { p_id: id, p_grund: grund }),
});
