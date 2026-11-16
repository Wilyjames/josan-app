// ============================================================
//  09.11.2026 · KOMM-12 · lot ③ — archiver une conversation de Team POUR MOI SEUL (Dispo).
//  Serveur : 20261109112000 (team_chat_archiv_setzen / team_chat_archiv_lesen). Démo : le stockage local de la démo.
//  Rien n'est effacé : archiver range la ligne dans « Archiviert », désarchiver la remet dans la liste.
//  Tant que la migration n'est pas posée, la lecture rend null (la liste ne change pas) et l'écriture échoue proprement.
// ============================================================
import { DEMO, sGet, sSet } from "../../../lib/storage.js";

const DEMO_KEY = "demo:team-chat-archiv";
const GUELTIG = /^(?:alle|team|brett|(?:dm|g|bs|ma):\S{1,200})$/;
/** Le même contrôle que team_chat_zeile_gueltig (serveur). Les lignes que l'archive personnelle ne concerne pas
 *  (Archiv Showroom, déjà en lecture seule) sont refusées ici, avant tout appel. */
export const archivierbar = (zeile) => typeof zeile === "string" && zeile.length <= 220 && GUELTIG.test(zeile);

const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Archiv nicht erreichbar"); e.code = error.code; throw e; }
  return data;
};

const demo = {
  async lesen() { const d = await sGet(DEMO_KEY, []); return Array.isArray(d) ? d : []; },
  async setzen(zeile, an) {
    const d = await demo.lesen(); const ohne = d.filter((z) => z !== zeile);
    await sSet(DEMO_KEY, an ? [zeile, ...ohne] : ohne);
    return { zeile, archiviert: !!an };
  },
};
const server = {
  lesen: () => rpc("team_chat_archiv_lesen", {}),
  setzen: (zeile, an) => rpc("team_chat_archiv_setzen", { p_zeile: zeile, p_archiviert: !!an }),
};
const weg = () => (DEMO ? demo : server);

export const chatArchiv = {
  /** Set des identifiants archivés par moi — ou null si le serveur ne répond pas (migration absente). */
  async lesen() {
    try { const r = await weg().lesen(); return new Set(Array.isArray(r) ? r.filter((z) => typeof z === "string") : []); }
    catch (e) { console.warn("[komm] Archiv lesen", e); return null; }
  },
  async setzen(zeile, an) {
    if (!archivierbar(zeile)) throw new Error("Dieser Chat kann nicht archiviert werden");
    return weg().setzen(zeile, !!an);
  },
};
export { demo as _archivDemo, server as _archivRpc };
