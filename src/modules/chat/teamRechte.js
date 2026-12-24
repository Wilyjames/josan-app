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
// ① vit dans einreichenZiel.js (fichier PUR, sans appel serveur, importé aussi par l'écran
// T2-a — MJ-D1, décision B) : UNE seule table, ré-exportée ici sans changer une valeur.
import { kommWelt } from "../../lib/demo/kommWelt.js"; import { rpcFehler } from "../../lib/netzAusfall.js"; import { eingangMeldenOderWarten, eingangPorteSetzen } from "./eingangWarten.js";
export { TEAM_DISPOSITION, EINREICHEN_ZIEL, einreichenAbteilung, einreichenAbteilungLabel } from "./einreichenZiel.js";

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
  const r = await supabase.rpc(name, args);
  if (r.error) throw rpcFehler(r, "Team nicht erreichbar");
  return r.data;
};
const still = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { console.warn("[team]", name, e); return null; }
};

// MA-2 (23.12.2026) : « Tag nachmelden » und « Reklamieren » haben kein Ziel in team_einreichen_ziel — der Server antwortete jedes Mal
// 400 « Unbekannte Art », obwohl die Meldung gespeichert war (sie steht unter Stunden › Meine Meldungen, die Glocke geht wie bisher).
eingangPorteSetzen((id, art, ref) => rpc("team_eingang_melden", { p_id: id, p_art: art, p_ref: ref }));
const OHNE_EINGANG = new Set(["nachmeldung", "reklamation"]);
export const teamServer = {
  /** T2-b : { konv, bauleitung: [{ name, drole }] } d'un fil b_<woche>_b<block>, ou null. */
  fadenRunde: (konvId) => still("team_faden_runde", { p_konv: konvId }),
  /** T2-f (MA) : { id, neu, abteilung, bestaetigt_am } — l'Empfangsbestätigung. Lève sur refus. */
  eingangMelden: (id, art, ref = null) => OHNE_EINGANG.has(art) ? Promise.resolve(null) : eingangMeldenOderWarten(id, art, ref),   // MA-3 24.12 : sans réseau, l'avis attend et part seul
  /** T2-f : Dispo = tous les Eingänge ; MA = les siens (« Gesendet ») ; sinon null. */
  eingaengeLesen: (seit = null) => { const kw = kommWelt(); return kw ? Promise.resolve(kw.eingaenge) : still("team_eingaenge_lesen", { p_seit: seit }); },   // 08.11 KOMM-DESIGN-3 (DEV)
  /** T2-i : { nachrichten, zaehler: { dispo, baustelle } }, ou null (pas membre). */
  alleLesen: (seit = null) => { const kw = kommWelt(); return kw ? Promise.resolve({ ...kw.alle, nachrichten: (kw.alle.nachrichten || []).map((n) => ({ ...n })) }) : rpc("team_alle_lesen", { p_seit: seit }); },   // rev-chat F20-H1 (11.11) : LÈVE sur panne (null reste « pas membre ») — tous les appelants ont leur rejet · KOMM-DESIGN-10 : une copie (une lecture marquée se voit)   // 08.11 KOMM-DESIGN-2 : monde « komm » (DEV)
  /** T2-i : { id, neu }. Lève sur refus. */
  alleSenden: (id, text) => rpc("team_alle_senden", { p_id: id, p_text: text }),
  /** 09.11 KOMM-12 · lot ② (20261109111000) : répondre à un message précis — seul l'id du cité part, le serveur bâtit la citation. Lève sur refus. */
  alleZitatSenden: (id, text, zitat) => rpc("team_alle_zitat_senden", { p_id: id, p_inhalt: { text }, p_zitat: zitat }),
  /** { id : citation } du fil Alle ; null si la RPC manque ou refuse (les messages s'affichent alors sans citation). */
  alleZitate: () => (kommWelt() ? Promise.resolve(null) : still("team_alle_zitate", { p_seit: null })),
  alleGelesen: (ids) => { const kw = kommWelt(); if (kw) { for (const n of kw.alle.nachrichten || []) if (ids.includes(n.id)) n.gelesen = true; return Promise.resolve(null); } return still("team_alle_gelesen_setzen", { p_ids: ids }); },   // KOMM-DESIGN-10 · E15 : monde « komm » (DEV)
  alleZurueckziehen: (id) => rpc("team_alle_zurueckziehen", { p_id: id }),   // rev-chat : LÈVE sur échec (true/false = fait / déjà fait) — l'échec se dit (Alle, KommTeam « Nicht gelöscht »)
  /** P3 P101 part 1 (14.11.2026, migration 433745) : la DIRECTION retire un message abusif —
   *  masquage marqué (état + auteur + heure, journal team.alle.entfernt), JAMAIS un DELETE.
   *  Rend true (retiré maintenant) ou false (id inconnue, ou déjà retiré par la direction).
   *  LÈVE en gardant le CODE du serveur : sans lui, 42501 (droit ou interrupteur) et 22023
   *  (motif trop long) se confondraient avec une panne de réseau — voir
   *  chat/alleEntfernen.js#entfernenFehlerText. */
  alleEntfernen: async (id, grund = null) => {
    const { supabase } = await import("../../supabase.js");
    const { data, error } = await supabase.rpc("team_alle_entfernen", { p_id: id, p_grund: grund });
    if (error) { const e = new Error(error.message || "Team nicht erreichbar"); e.code = error.code; throw e; }
    return data === true;
  },
};
