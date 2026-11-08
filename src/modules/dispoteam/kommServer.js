// ============================================================
//  08.11.2026 · KOMM-DESIGN-3 — les RPC Team de la Disposition POSÉES EN STAGING
//  (coord/hotfix-accueil 3b406fa50c) : l'épinglé (20261108240000) et les Termine
//  (20261108240400). Décision de A : option (a), on branche affichage ET gestes.
//
//  Lecture : rend `null` quand le serveur refuse ou que la migration manque —
//  l'écran n'affiche alors RIEN (pas de démo, pas de remplacement). Écriture :
//  lève, l'écran dit l'échec (« Nicht gespeichert »). Aucune écriture de secours.
//  Le monde « komm » (DEV, ?welt=komm) répond à la place du serveur.
// ============================================================
import { kommWelt } from "../../lib/demo/kommWelt.js";

/** Le fil « Ganzes Team » côté serveur (`_dispo_chat_faden_form`). */
export const FADEN_GRUPPE = "dispo:gruppe";

const rpc = async (name, args) => {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Team nicht erreichbar");
  return data;
};
const still = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { console.warn("[komm]", name, e); return null; }
};

// KOMM-DESIGN-6 · une RPC de B.k7-s pas encore posée (PGRST202 / 42883 « function … does not exist ») : repli SILENCIEUX, rien d'affiché.
const fehlt = (e) => /PGRST202|42883|does not exist|Could not find the function/i.test(String((e && (e.code || "")) + " " + ((e && e.message) || "")));
const leise = async (name, args) => {
  try { return await rpc(name, args); } catch (e) { if (!fehlt(e)) console.warn("[komm]", name, e); return null; }
};

export const kommServer = {
  /** API g (B.k7-s, 260960) : les statuts Dispo vivants [{ id, wer, status:{ text, emoji, bis } }] ; `null` hors Dispo ou tant que la RPC
   *  n'existe pas (l'écran garde alors le statut de l'annuaire). Monde komm : null (l'annuaire de la démo le porte). */
  statusLesen: () => (kommWelt() ? Promise.resolve(null) : leise("dispo_status_lesen", {})),
  /** API f (B.k7-s) : à l'ouverture d'un groupe Team, mes non-lus tombent à 0. `null` tant que la RPC n'existe pas. */
  gruppeGelesen: (gruppeId) => (kommWelt() ? Promise.resolve(new Date().toISOString()) : leise("team_gruppe_gelesen_setzen", { p_gruppe: gruppeId })),
  /** [{ quelle: 'gruppe'|'dm', id, am, von }] — les messages épinglés que je vois. */
  angeheftetLesen: () => { const kw = kommWelt(); return kw ? Promise.resolve(kw.angeheftet) : still("dispo_chat_angeheftet_lesen", {}); },
  /** Épingler / détacher : `quelle` 'gruppe' (Ganzes Team) ou 'dm'. Lève sur refus. */
  anheften: (quelle, id, an) => {
    const kw = kommWelt();
    if (kw) { kw.angeheftet = an ? [{ quelle, id, am: new Date().toISOString(), von: "Du" }, ...kw.angeheftet.filter((x) => x.id !== id)] : kw.angeheftet.filter((x) => x.id !== id); return Promise.resolve({ id }); }
    return rpc(quelle === "gruppe" ? "dispo_gruppe_anheften" : "dispo_nachricht_anheften", { p_id: id, p_an: !!an });
  },
  /** Les Termine d'un fil : [{ id, titel, beginn, ort, von_name, eigene, abgesagt, zusagen, meine, namen }]. */
  termineLesen: (faden) => { const kw = kommWelt(); return kw ? Promise.resolve(kw.termine[faden] || []) : still("dispo_chat_termine_lesen", { p_faden: faden }); },
  /** Zusagen (ja) / zurückziehen (nein). Lève sur refus. */
  terminZusagen: (id, ja) => {
    const kw = kommWelt();
    if (kw) { for (const l of Object.values(kw.termine)) for (const t of l) if (t.id === id && t.meine !== !!ja) { t.meine = !!ja; t.zusagen += ja ? 1 : -1; } return Promise.resolve(null); }
    return rpc("dispo_chat_termin_zusagen", { p_id: id, p_ja: !!ja });
  },
};

/** « Do., 14. Nov. · 07:00 Uhr · Halle 1 » et la pastille (NOV / 14) d'un Termin. */
export function terminAnzeige(t) {
  const d = new Date(String((t && t.beginn) || ""));
  if (Number.isNaN(d.getTime())) return null;
  const WT = ["So.", "Mo.", "Di.", "Mi.", "Do.", "Fr.", "Sa."];
  const MO = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."];
  const MK = ["JAN", "FEB", "MÄR", "APR", "MAI", "JUN", "JUL", "AUG", "SEP", "OKT", "NOV", "DEZ"];
  const hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  return {
    monat: MK[d.getMonth()], tag: String(d.getDate()),
    zeile: [WT[d.getDay()] + ", " + d.getDate() + ". " + MO[d.getMonth()], hm + " Uhr", t.ort || ""].filter(Boolean).join(" · "),
    zusagen: (Number(t.zusagen) || 0) + " " + ((Number(t.zusagen) || 0) === 1 ? "Zusage" : "Zusagen"),
  };
}

/** Pièce jointe dans un groupe : le serveur 240500 n'est pas livré (B.k7). Tant que c'est `false`, le bouton
 *  reste visible et dit « bald » — aucun envoi, aucun faux envoi. */
export const GRUPPE_ANHANG_SERVER = false;
