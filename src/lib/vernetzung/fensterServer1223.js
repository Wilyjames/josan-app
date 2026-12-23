// ============================================================
//  C2-PLAFONDS lot 4 (23.12.2026, clé zwilling:fenster_server_1223) — des gestes qui ne vivaient que dans la fenêtre ouverte sont au serveur
//  (migration 20261223158400). L'app ne calcule plus rien : après un Ja, elle demande au serveur d'écrire. Il relit le fait sous verrou et
//  vérifie le droit de la session. Clé AUS : le serveur ne crée aucun ordre, donc rien ici n'est appelé.
// ============================================================
import { n3Emittieren, baustelleEreignis } from "../../modules/zwillingZustand/n3Emittenten1213.js";

let porte = null;
/** Bancs : une fausse porte (nom, arguments) → { data, error } ; null : la vraie. */
export function _bancPorteSetzen(f) { porte = f; }
async function rufe(name, args) {
  const r = porte ? await porte(name, args) : await (await import("../../supabase.js")).supabase.rpc(name, args);
  if (r.error) throw new Error(r.error.message || String(r.error));
  if (!r.data) throw new Error("Keine Antwort vom Server");
  return r.data;
}
/** L'ordre « faellig » de ce geste, avec ce brouillon exact : relu, écrit. Refus ou fait disparu : une erreur, jamais un « fait ». */
export const fensterSchritt = (geste, entwurf) => rufe("zwilling_fenster_schritt", { p_geste: geste, p_entwurf: entwurf });
/** Après le Ja : le serveur archive, puis l'app annonce chaque fin de Baustelle aux Abläufe, comme le bouton de la fiche. */
export async function baustellenArchivieren(entwurf) {
  const r = await fensterSchritt("st.baustelleArchiv", entwurf);
  for (const name of Array.isArray(r.baustellen) ? r.baustellen : []) n3Emittieren(baustelleEreignis(name));
  return r;
}
export async function fensterZurueck(auftrag) {
  if (!auftrag) throw new Error("Auftrag fehlt");
  return rufe("zwilling_fenster_zurueck", { p_auftrag: auftrag });
}
