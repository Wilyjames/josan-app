// ============================================================
//  23.12.2026 — « Plansperre: aus / ein » : le geste. Il passe par la RPC
//  `plansperre_haupt_setzen` (migration 20261223152000), qui juge le droit
//  `sonder.dokumentregel`, journalise et remet planbar à jour. Rien n'est
//  écrit d'ici. Fiche : docs/schalter/plansperre-haupt-1223.md.
// ============================================================
import { plansperreHauptMerken } from "./plansperreHaupt1223.js";

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

export const HAUPT_FEHLER = Object.freeze({
  recht: "Nicht geändert — dafür fehlt das Recht „Sperrregel für Nachweise ändern“.",
  fehlt: "Nicht geändert — der Server kennt diesen Schalter noch nicht.",
  netz: "Nicht geändert — der Server hat nicht geantwortet.",
});

/** Rend `{ ok: true, an }`, ou `{ ok: false, grund }` (une clé de HAUPT_FEHLER) : alors rien n'a changé. */
export async function plansperreHauptSetzen(an, { rpc = echtesRpc } = {}) {
  try {
    const r = await rpc("plansperre_haupt_setzen", { p_an: !!an });
    if (!r || typeof r !== "object" || typeof r.an !== "boolean") return { ok: false, grund: "netz" };
    plansperreHauptMerken(r.an);
    return { ok: true, an: r.an };
  } catch (e) {
    const c = String((e && e.code) || "");
    return { ok: false, grund: c === "42501" ? "recht" : c === "PGRST202" || c === "42883" ? "fehlt" : "netz" };
  }
}
