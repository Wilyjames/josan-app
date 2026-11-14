// ============================================================
//  SMART · 12.11.2026 (train 36) — LE BOUTON « ASSISTENT KI ».
//
//  La direction allume ou éteint l'IA du Josan-Assistent elle-même, depuis
//  son écran, au lieu d'une ligne SQL. Le bouton change le réglage qui
//  existe déjà : `read_from["smart.kein_modell"]` (« ein » = aucun appel au
//  modèle, ki.js). Il ne l'écrit jamais directement : il passe par la RPC
//  `smart_ki_setzen` (migration 20261113432960), qui juge le droit et
//  journalise (event_log « smart.ki_schalter »).
//
//  INTERRUPTEUR `read_from["smart.ki_knopf"]` (AUS par défaut) : AUS →
//  aucun bouton, et le serveur refuse (42501) — l'écran au bit près comme
//  aujourd'hui. EIN → le bouton apparaît pour qui porte le droit réglable
//  `sonder.josan_ki` (standard : Administrator, Geschäftsführung).
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { rechtOderStandard } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";

export const KI_KNOPF = "smart.ki_knopf";
export const KEIN_MODELL = "smart.kein_modell";
export const KI_RECHT = "sonder.josan_ki";
// Train 37 (rollen-inventar-wache ①) : AUCUN nom de rôle ici. Le standard du
// droit vient du catalogue (rechteKatalog.js, standardRollen) ; la table
// role_permissions lue (posée par la migration, sous AUS) passe avant.

const karteVon = (karte) => {
  try { const k = karte || readFromKarte(); return k && typeof k === "object" ? k : {}; } catch { return {}; }
};

/** L'interrupteur de la fonction est-il sur « ein » ? Toute erreur = AUS. */
export const kiKnopfAn = (karte = null) => karteVon(karte)[KI_KNOPF] === "ein";
/** Ce profil porte-t-il le droit de basculer ? */
export const kiRecht = (drole) => rechtOderStandard(KI_RECHT, String(drole == null ? "" : drole).trim(), standardRollen(KI_RECHT) || []);
/** Le bouton se montre-t-il ? Interrupteur EIN ET droit. */
export const kiSchalterSichtbar = (drole, karte = null) => kiKnopfAn(karte) && kiRecht(drole);
/** L'IA est-elle allumée selon cette carte ? (« kein_modell » absent = an) */
export const kiIstAn = (karte = null) => karteVon(karte)[KEIN_MODELL] !== "ein";

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Bascule l'IA. Rend la carte read_from du serveur après le geste, ou
 *  `null` si le serveur a refusé ou n'a pas répondu (rien n'a changé). */
export async function kiSetzen(an, { rpc = echtesRpc } = {}) {
  try {
    const r = await rpc("smart_ki_setzen", { p_an: !!an });
    return r && typeof r === "object" && !Array.isArray(r) ? r : null;
  } catch { return null; }
}
