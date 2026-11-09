// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — la sourdine d'une conversation privée de la Dispo, branchée dans Team.
//  Serveur déjà en prod (20261108240100) : dispo_dm_stumm_setzen(p_partner uuid, p_stumm) / dispo_dm_stumm_lesen().
//  La cloche est retenue côté serveur (trigger trg_05_dispo_dm_stumm) ; ici : l'interrupteur et l'icône.
// ============================================================
import { DEMO, sGet, sSet } from "../../../lib/storage.js";

const DEMO_KEY = "demo:dispo-dm-stumm";
const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Stummschaltung nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};
const demo = {
  async lesen() { const d = await sGet(DEMO_KEY, []); return (Array.isArray(d) ? d : []).map((partner) => ({ partner, stumm: true })); },
  async setzen(partner, an) { const d = (await sGet(DEMO_KEY, [])) || []; const ohne = d.filter((p) => p !== partner); await sSet(DEMO_KEY, an ? [...ohne, partner] : ohne); return { partner, stumm: !!an }; },
};
const server = {
  lesen: () => rpc("dispo_dm_stumm_lesen", {}),
  setzen: (partner, an) => rpc("dispo_dm_stumm_setzen", { p_partner: partner, p_stumm: !!an }),
};
const weg = () => (DEMO ? demo : server);

export const dmStumm = {
  /** Set des partenaires (uuid de profil) que j'ai rendus muets — ou null si le serveur ne répond pas. */
  async lesen() {
    try { const r = await weg().lesen(); return new Set((Array.isArray(r) ? r : []).filter((x) => x && x.stumm && x.partner).map((x) => String(x.partner))); }
    catch (e) { console.warn("[komm] Stumm lesen", e); return null; }
  },
  async setzen(partner, an) {
    if (!partner) throw new Error("Kontakt ohne Konto");
    return weg().setzen(String(partner), !!an);
  },
};
export { demo as _stummDemo, server as _stummRpc };
