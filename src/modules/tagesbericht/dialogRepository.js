// ============================================================
//  TAGESBERICHT · B · DIALOG — LA PORTE CLIENT DU DIALOGUE (étape B, clé tagesbericht:dialog,
//  20261125220000_tagesbericht_dialog.sql, contrat §2 quater). Fichier à part de repository.js (Stufe A, liste fermée
//  des RPC au banc repository.test.js) ; mêmes règles : la forme du serveur ou `{ fehler, code }`, jamais une exception ;
//  en démo, demo.js (section B) répond aux mêmes formes, avec les mêmes messages.
// ============================================================
import { demoAktiv, fehlerAus, demoStoerungAntwort } from "./repository.js";
import { demoDialog, demoStoerung } from "./demo.js";
import { rpcPanne } from "../../lib/netzAusfall.js";
import { gleicheMarke } from "../../lib/gleicheMarke.js";

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancDialogClientSetzen(c) { bancClient = c || null; }
async function aufruf(generisch, rufen) {
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) {
    return fehlerAus(e, generisch);
  }
  const { data, error } = res || {};
  if (rpcPanne(res)) return fehlerAus(new TypeError("Failed to fetch"), generisch);   // Z3 24.12 : serveur en panne, rien n'est jugé (comme repository.js)
  if (error) return fehlerAus(error, generisch);
  return data;
}
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn());
// ============================================================
//  B · DIALOG (étape B, clé tagesbericht:dialog — 20261125220000_tagesbericht_dialog.sql, contrat §2 quater).
//  Mêmes règles de porte que le reste du fichier : la forme du serveur, ou `{ fehler, code }` (jamais une exception) ;
//  en démo, demo.js (section B) répond aux mêmes formes, avec les mêmes messages.
//  Chaque écriture porte une `clientId` (rejeu sûr : la même kennung du même auteur rend la même ligne).
//  JAMAIS par les messages directs de Team Dispo (`state:dispomsgs`) : aucun import de dispoteam/ ici, sauf la
//  liste des comptes (lecture seule) pour choisir le collègue d'une Weitergabe.
// ============================================================

const DIALOG_NICHT = "Rückmeldungen konnten nicht geladen werden.";
const DIALOG_GESPEICHERT_NICHT = "Nicht gesendet — bitte erneut versuchen.";
let dialogZaehler = 0;
/** Une kennung neuve pour une écriture du dialogue (8–80 caractères [A-Za-z0-9_:.-]). */
export function dialogKennung(praefix = "tb") {
  dialogZaehler += 1;
  let zufall;
  try { zufall = globalThis.crypto && typeof globalThis.crypto.randomUUID === "function" ? globalThis.crypto.randomUUID() : ""; } catch { zufall = ""; }
  if (!zufall) zufall = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  return `${String(praefix).replace(/[^A-Za-z0-9_]/g, "") || "tb"}-${zufall}-${dialogZaehler}`.slice(0, 80);
}

// Z3 24.12 : un deuxième appui après une réponse perdue reprend la marque du premier (lib/gleicheMarke.js) ; `clientId` donnée : elle, telle quelle.
const unbeantwortet = (r) => !!(r && r.fehler && (r.ohneNetz || r.serverPanne));
const einmal = Object.fromEntries(["rm", "gf", "wg"].map((art) => [art, gleicheMarke({ neueMarke: () => dialogKennung(art), ohneAntwort: unbeantwortet })]));
const mitMarke = (art, clientId, inhalt, senden) => (clientId ? senden(clientId) : einmal[art](inhalt, senden));

export const dialogRepository = Object.freeze({
  /** Le dialogue d'un rapport (≤ 62 jours) : le sien (`profil` null), ou celui d'un autre (leitung). → Dialog */
  lesen({ profil = null, von, bis } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().lesen({ profil, von, bis }));
    return aufruf(DIALOG_NICHT, (supabase) => supabase.rpc("tagesbericht_dialog_lesen", { p_profil: profil || null, p_von: von, p_bis: bis }));
  },
  /** Écrire dans un fil : la GF dans le rapport d'un autre (Rückmeldung ; `erledigt` clôt le point du fil), la personne
   *  dans le sien (`art` "antwort" | "stellungnahme"). → Nachricht */
  schreiben({ profil = null, datum, thema = null, text, zitat = null, art = null, clientId = null, erledigt = false } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().schreiben({ profil, datum, thema, text, zitat, art, clientId: clientId || dialogKennung("rm"), erledigt }), { schreibt: true });
    return mitMarke("rm", clientId, [profil, datum, thema, text, zitat, art, !!erledigt], (marke) => aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_rueckmeldung_schreiben", {
      p_profil: profil || null, p_datum: datum, p_thema: thema || null, p_text: text, p_zitat_feld: zitat || null, p_art: art || null,
      p_client_id: marke, p_erledigt: !!erledigt })));
  },
  /** Corriger SON message (15 minutes). → Nachricht */
  korrigieren({ id, text } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().korrigieren({ id, text }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_rueckmeldung_korrigieren", { p_id: id, p_text: text }));
  },
  /** Retirer SON message (jamais effacé). → Nachricht */
  zuruecknehmen({ id } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().zuruecknehmen({ id }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_rueckmeldung_zuruecknehmen", { p_id: id }));
  },
  /** Le fil d'un jour est lu (l'Admin sur le rapport d'un autre : rien n'est écrit). → { gemerkt } */
  gelesen({ profil = null, datum } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().gelesen({ profil, datum }));
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_faden_gelesen", { p_profil: profil || null, p_datum: datum }));
  },
  /** « Braucht GF » sur SON jour (`thema` null) ou une tâche. → { id, datum, thema_id, dringend, status } */
  punktSetzen({ datum, thema = null, dringend = false, text = null, clientId = null } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().punktSetzen({ datum, thema, dringend, text, clientId: clientId || dialogKennung("gf") }), { schreibt: true });
    return mitMarke("gf", clientId, [datum, thema, !!dringend, text], (marke) => aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_gf_punkt_setzen", {
      p_datum: datum, p_thema: thema || null, p_dringend: !!dringend, p_text: text || null, p_client_id: marke })));
  },
  /** Retirer SON point, tant qu'il est ouvert. */
  punktZurueckziehen({ id } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().punktZurueckziehen({ id }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_gf_punkt_zurueckziehen", { p_id: id }));
  },
  /** La GF clôt un point sans réponse (avec réponse : schreiben({ …, erledigt: true })). */
  punktErledigen({ id, ohneAntwort = true } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().punktErledigen({ id, ohneAntwort }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_gf_punkt_erledigen", { p_id: id, p_ohne_antwort: !!ohneAntwort }));
  },
  /** Les points ouverts (leitung). → { heute, darf_schliessen, punkte:[…] } */
  punkteOffen() {
    if (demoAktiv()) return demo(() => demoDialog().punkteOffen());
    return aufruf(DIALOG_NICHT, (supabase) => supabase.rpc("tagesbericht_gf_punkte_offen", {}));
  },
  /** Offrir une tâche pour un jour à un collègue. → { id, status } */
  weitergabeAnbieten({ thema, datum, an, notiz = null, clientId = null } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().weitergabeAnbieten({ thema, datum, an, notiz, clientId: clientId || dialogKennung("wg") }), { schreibt: true });
    return mitMarke("wg", clientId, [thema, datum, an, notiz], (marke) => aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_weitergabe_anbieten", {
      p_thema: thema, p_datum: datum, p_an: an, p_notiz: notiz || null, p_client_id: marke })));
  },
  /** Le collègue accepte (`ja` true) ou refuse. → { id, status } */
  weitergabeEntscheiden({ id, ja } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().weitergabeEntscheiden({ id, ja }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_weitergabe_entscheiden", { p_id: id, p_ja: ja }));
  },
  /** Le donneur retire son offre ouverte. → { id, status } */
  weitergabeZurueckziehen({ id } = {}) {
    if (demoAktiv()) return demo(() => demoDialog().weitergabeZurueckziehen({ id }), { schreibt: true });
    return aufruf(DIALOG_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_weitergabe_zurueckziehen", { p_id: id }));
  },
  /** Les collègues proposés (comptes bureau actifs, sans soi) : [{ id, email, name }] (liste existante dispo_team_konten,
   *  lecture seule). Sans liste lisible : []. Le serveur juge de toute façon (compte bureau actif). */
  async kollegen({ ich = null } = {}) {
    if (demoAktiv()) return demoDialog().kollegen();
    try {
      const { dispoKontenLesen } = await import("../dispoteam/kontenLeser.js");
      const r = await dispoKontenLesen();
      return (r && Array.isArray(r.konten) ? r.konten : []).filter((k) => k && k.id && k.aktiv !== false && k.id !== ich)
        .map((k) => ({ id: k.id, email: k.email || "", name: "" }));
    } catch { return []; }
  },
});
