// ============================================================
//  ZWILLING NACH PLANSPIEL 1223 · Z5-SERVER — la porte des quatre écrans : UNE lecture par écran (migrations 20261223200000 à 204000).
//   schirmLesen("mein") · ("steuerung", { p_teile }) · ("entscheidungen", { p_id, p_vor, p_anzahl }) · ("ablaeufe", { p_id })
//   → { teile, nichtGelesen: [{ teil, weil }], ich, tag, gelesenAm } ; toute la lecture tombée : { fehler: true, code, weil }.
//   ("lage") : fakten, konto, direkt ; ce que la nouvelle Lage attend pour s'afficher (20261223212000)
//  Une partie qui manque vaut null, avec son motif : « kein_recht », « aus », « fehler ». Jamais un faux 0. Rien n'est écrit.
//  Après l'affichage de « mein » : spiegelnDanach(), sans l'attendre ; ce que le miroir change sonne sur le canal « zwilling ».
// ============================================================
const SCHIRME = Object.freeze({ mein: "zwilling_schirm_mein_lesen", steuerung: "zwilling_schirm_steuerung_lesen", entscheidungen: "zwilling_schirm_entscheidungen_lesen", ablaeufe: "zwilling_schirm_ablaeufe_lesen", lage: "zwilling_schirm_lage_lesen" });
/** Le deuxième niveau de la Steuerung, à demander par son nom : schirmLesen("steuerung", { p_teile: ["ziele"] }). */
export const STEUERUNG_SPAETER = Object.freeze(["ziele", "kette", "netz_heute", "schutz", "eskalation"]);
export const WEIL_TEXT = Object.freeze({ kein_recht: "für dein Profil nicht sichtbar", aus: "in der App ausgeschaltet", fehler: "nicht gelesen" });
const weilVon = (code) => (code === "42501" ? "kein_recht" : code === "55000" ? "aus" : "fehler");

async function echt(name, args) { const { supabase } = await import("../../../supabase.js"); return supabase.rpc(name, args); }

export async function schirmLesen(schirm, args = {}, rpc = echt) {
  const name = SCHIRME[schirm]; if (!name) throw new Error("Unbekannte Seite: " + schirm);
  let r; try { r = await rpc(name, args); } catch (error) { r = { error }; }
  const { data, error } = r || {};
  if (error || !data || data.form !== 1 || !data.teile) { const code = String((error && error.code) || ""); return { fehler: true, code, weil: weilVon(code) }; }
  return { teile: data.teile, nichtGelesen: (data.nicht_gelesen || []).map(({ teil, weil }) => ({ teil, weil })), ich: data.ich, tag: data.tag, gelesenAm: data.gelesen_am };
}
/** Le miroir de la file, après l'affichage ; son échec ne change rien à l'écran. → true s'il a tourné. */
export async function spiegelnDanach(rpc = echt) { try { const r = await rpc("zwilling_mein_zwilling_spiegeln", {}); return !(r && r.error); } catch { return false; } }
