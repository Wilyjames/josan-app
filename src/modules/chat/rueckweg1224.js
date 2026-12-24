// ============================================================
//  RÜCKWEG IM TEAM-CHAT (JUMEAU-2, 24.12.2026, COORD : « écris le Rückgängig dans la porte de chaque geste »).
//  Migration 20261224014900 : `komm_mit_rueckweg` fait le geste par LA fonction de toujours et rend un numéro ; `komm_zurueck` le reprend,
//  une fois, par la même personne, et seulement si rien n'a bougé entre-temps. Pas de numéro (déjà fait, serveur sans la migration, monde
//  de démo) : le geste est fait par l'ancienne porte et l'app ne propose pas Rückgängig, plutôt que de le promettre.
// ============================================================
import { funktionFehlt } from "./bilderSchlank.js";
import { sagbar } from "../../lib/rueckBild1224.js";
import { kommWelt } from "../../lib/demo/kommWelt.js";

const rpcEcht = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error, status } = await supabase.rpc(name, args);
  if (error) throw Object.assign(new Error(error.message || "Nicht gespeichert"), { code: error.code || undefined, status });
  return data;
};
export const KOMM_ARTEN = Object.freeze(["alle_erledigt", "gruppe_erledigt", "schulung_archiviert", "umfrage_beendet", "gruppe_verlassen",
  "alle_geloescht", "alle_entfernt", "gruppe_nachricht_geloescht", "anforderung_zurueckgezogen"]);

export const kommRueckweg = Object.freeze({
  /** Fait le geste et rend le numéro du retour, ou null. `alt` = l'ancienne porte, si le serveur n'a pas encore la neuve. */
  async mit(art, objekt, alt, { text = null, rpc = rpcEcht } = {}) {
    if (!KOMM_ARTEN.includes(art)) throw new Error("Unbekannter Schritt");
    if (!objekt) throw new Error("Kennung fehlt");
    if (kommWelt()) { await alt(); return null; }
    try { return (await rpc("komm_mit_rueckweg", { p_art: art, p_objekt: String(objekt), p_text: text })) || null; }
    catch (e) { if (!funktionFehlt(e)) throw e; await alt(); return null; }
  },
  /** La Gruppe existe déjà : si la note échoue, elle reste, sans Rückgängig. */
  async gruppeAngelegt(gruppe, { rpc = rpcEcht } = {}) {
    if (!gruppe || kommWelt()) return null;
    try { return (await rpc("komm_gruppe_angelegt", { p_gruppe: gruppe })) || null; } catch { return null; }
  },
  async zurueck(nummer, { rpc = rpcEcht } = {}) {
    if (!nummer) throw sagbar("Dafür gibt es keinen Rückweg mehr.");
    try { await rpc("komm_zurueck", { p_id: nummer }); }
    catch (e) { if (e && e.code === "PT409") throw sagbar(e.message); throw e; }   // « Inzwischen geändert … » : la phrase du serveur, sans nom
  },
});
