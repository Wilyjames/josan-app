// ============================================================
//  07.11.2026 · TEAM-CHAT PHASE 2 — T2-b / T2-f / T2-i (B.t2droits).
//
//  Le MIROIR client des droits posés au serveur, et les appels dont l'écran
//  (B.dispo, T2-a / T2-e) a besoin. Aucun écran ici, aucune règle nouvelle :
//  le serveur juge (migrations 20261108202000, 202100, 202200) ; ce fichier
//  dit la même chose pour que l'écran ne promette pas autre chose.
//
//  ① EINREICHEN_ZIEL — routage v16 (TEAM-CHAT-ECARTS.md §6.7) : la demande
//     part vers CETTE Abteilung. Ids = CHAT_ABTEILUNGEN (logic.js:555) ou
//     « disposition » (le fil Disposition, D3). Urlaub/Krank → Verwaltung :
//     elle REÇOIT ; la décision reste ENTSCHEID_RECHT (D10).
//     Miroir de public.team_einreichen_ziel — banc t2b.
//  ② BAULEITUNG_DROLES — la Bauleitung d'un fil de Baustelle : les profils
//     qui écrivent au fil de chantier, plus la Teamleitung — exactement
//     dispoChatRollen() aux droits standard (logic.js:506). Aucun rôle neuf.
//     Miroir de public.team_bauleitung_rollen — banc t2b.
// ============================================================
import { CHAT_ABTEILUNGEN } from "./logic.js";

export const TEAM_DISPOSITION = "disposition";

export const EINREICHEN_ZIEL = Object.freeze({
  urlaub: "verwaltung",
  krank: "verwaltung",
  gespraech: "verwaltung",
  sonstiges: "verwaltung",
  vorschuss: "lohn",
  material: "material",
  problem: TEAM_DISPOSITION,
  schicht_tausch: TEAM_DISPOSITION,
  ln: "ln",
  tankbeleg: "kraftstoff",
});

/** L'Abteilung qui reçoit une demande « Einreichen », ou null (art inconnue). */
export function einreichenAbteilung(art) {
  const a = String(art || "").trim();
  return Object.prototype.hasOwnProperty.call(EINREICHEN_ZIEL, a) ? EINREICHEN_ZIEL[a] : null;
}

/** Libellé de l'Abteilung cible (celui des chats, même nom que CHAT_ABTEILUNGEN). */
export function einreichenAbteilungLabel(art) {
  const id = einreichenAbteilung(art);
  if (!id) return "";
  if (id === TEAM_DISPOSITION) return "Disposition";
  const a = CHAT_ABTEILUNGEN.find((x) => x.id === id);
  return a ? a.label : "";
}

// T2-f — le libellé d'un Eingang. « abwesend » : ce que le serveur rend à un profil Dispo
// qui ne lit pas la santé (VERDICT C.aud-droits q3e2) ; jamais le motif.
export const EINGANG_ART_LABEL = Object.freeze({
  urlaub: "Urlaub beantragt", krank: "Krank gemeldet", abwesend: "Abwesenheit gemeldet",
  gespraech: "Gespräch gewünscht", sonstiges: "Sonstiges", vorschuss: "Vorschuss beantragt",
  material: "Material angefragt", problem: "Problem gemeldet", schicht_tausch: "Schicht-Tausch gewünscht",
  ln: "Leistungsnachweis eingereicht", tankbeleg: "Tankbeleg eingereicht",
});
export const eingangArtLabel = (art) => EINGANG_ART_LABEL[String(art || "").trim()] || "Eingang";

export const BAULEITUNG_DROLES = Object.freeze(["chefin", "einsatzleiter", "master", "material", "teamleiter"]);

// ------------------------------------------------------------
//  Les appels serveur (RPC). Chacun rend null quand le serveur refuse de
//  répondre (pas membre, pas participant) ou quand la migration manque :
//  l'écran n'affiche alors rien, il ne devine pas.
// ------------------------------------------------------------
const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Team nicht erreichbar");
  return data;
};
const still = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { console.warn("[team]", name, e); return null; }
};

export const teamServer = {
  /** T2-b : { konv, bauleitung: [{ name, drole }] } d'un fil b_<woche>_b<block>, ou null. */
  fadenRunde: (konvId) => still("team_faden_runde", { p_konv: konvId }),
  /** T2-f (MA) : { id, neu, abteilung, bestaetigt_am } — l'Empfangsbestätigung. Lève sur refus. */
  eingangMelden: (id, art, ref = null) => rpc("team_eingang_melden", { p_id: id, p_art: art, p_ref: ref }),
  /** T2-f : Dispo = tous les Eingänge ; MA = les siens (« Gesendet ») ; sinon null. */
  eingaengeLesen: (seit = null) => still("team_eingaenge_lesen", { p_seit: seit }),
  /** T2-i : { nachrichten, zaehler: { dispo, baustelle } }, ou null (pas membre). */
  alleLesen: (seit = null) => still("team_alle_lesen", { p_seit: seit }),
  /** T2-i : { id, neu }. Lève sur refus. */
  alleSenden: (id, text) => rpc("team_alle_senden", { p_id: id, p_text: text }),
  alleGelesen: (ids) => still("team_alle_gelesen_setzen", { p_ids: ids }),
  alleZurueckziehen: (id) => still("team_alle_zurueckziehen", { p_id: id }),
};
