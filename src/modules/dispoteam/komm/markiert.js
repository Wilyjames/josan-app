// ============================================================
//  08.11.2026 · KOMM-DESIGN-9 — B5 « Markierte Nachrichten » sur le serveur de B.ks2 (20261108270200 / 270400,
//  contrat MARKIERT de _vertrag.js) : team_nachricht_markieren, team_nachricht_entmarkieren, team_markierte_lesen.
//  Gardes : sous Nur-Ansicht (nurLesen) RIEN n'est lu ni écrit (même garde que kommServer.nurAnsicht, que le banc mute).
//  Monde « komm » (DEV) : la liste du seed, en mémoire ; AUCUN appel serveur.
//  Lecture : null quand le serveur refuse ou manque (l'écran le dit) ; écriture : lève (l'écran dit l'échec).
// ============================================================
import { kommWelt } from "../../../lib/demo/kommWelt.js";
import { nurAnsicht } from "../kommServer.js";
import { GRUPPE_ID } from "../gruppe.js";

export const MARKIERT_QUELLEN = Object.freeze(["gruppe", "alle", "dispo_gruppe", "dm"]);

let klientP = null;   // un seul chargement du client, partagé par les RPC et la garde de session
const klient = () => (klientP || (klientP = import("../../../supabase.js").then((m) => m.supabase, (e) => { klientP = null; throw e; })));
const rpc = async (name, args) => {
  const supabase = await klient();
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw new Error(error.message || "Nicht gespeichert");
  return data;
};

let demo = null;   // la liste du monde komm, copiée une fois (les gestes de la séance y vivent)
const demoListe = (kw) => { if (!demo) demo = (kw.markierte || []).map((z) => ({ ...z })); return demo; };
/** Pour les bancs. */
export const _demoVergessen = () => { demo = null; };

const pruefen = (quelle, id) => {
  if (!MARKIERT_QUELLEN.includes(quelle)) throw new Error("Quelle unbekannt");
  if (!id || typeof id !== "string") throw new Error("Nachricht unbekannt");
};

export const markiertServer = {
  /** ZEILE[] ({ quelle, id, am, verfuegbar, nachricht: { wer, ts, text, ort } | null }), ou null. */
  lesen: async (o) => {
    if (nurAnsicht(o)) return null;
    const kw = kommWelt();
    if (kw) return demoListe(kw).map((z) => ({ ...z }));
    try { const r = await rpc("team_markierte_lesen", {}); return Array.isArray(r) ? r : null; } catch (e) { console.warn("[komm] markierte", e); return null; }
  },
  markieren: async (quelle, id, nachricht = null, o) => {
    if (nurAnsicht(o)) return null;
    pruefen(quelle, id);
    const kw = kommWelt();
    if (kw) {
      const l = demoListe(kw);
      if (!l.some((z) => z.quelle === quelle && z.id === id)) l.unshift({ quelle, id, am: new Date().toISOString(), verfuegbar: !!nachricht, nachricht });
      return { quelle, id, markiert: true, am: l[0].am };
    }
    return rpc("team_nachricht_markieren", { p_quelle: quelle, p_id: id });
  },
  entmarkieren: async (quelle, id, o) => {
    if (nurAnsicht(o)) return null;
    pruefen(quelle, id);
    const kw = kommWelt();
    if (kw) { demo = demoListe(kw).filter((z) => !(z.quelle === quelle && z.id === id)); return { quelle, id, markiert: false }; }
    return rpc("team_nachricht_entmarkieren", { p_quelle: quelle, p_id: id });
  },
};

const ORT = { alle: "Alle Mitarbeiter", dispo_gruppe: "Ganzes Team", dm: "Direktnachricht" };
/** Une ligne de la liste (sres de la palette) : « wer · Ort · Zeit » puis le texte ; un message retiré le dit. */
export function markiertZeile(z, zeit = (t) => t) {
  const n = z && z.nachricht;
  const ort = n && n.ort && n.ort.name ? n.ort.name : ORT[z && z.quelle] || "";
  return { key: (z && z.quelle) + ":" + (z && z.id), kopf: [n && n.wer, ort, n && n.ts ? zeit(n.ts) : ""].filter(Boolean).join(" · "),
    text: z && z.verfuegbar && n ? n.text || "" : "Nachricht nicht mehr verfügbar", weg: !(z && z.verfuegbar && n) };
}

/** La source d'un message, à sa FORME (contrats _vertrag.js) : fil Alle (team_alle_lesen : `seite`), groupe Team (GRUPPE_NACHRICHT :
 *  `am` + `bestaetigung`), Ganzes Team (gruppe.js : `gruppe` = GRUPPE_ID ; brut FADEN_NACHRICHT : `von` + `inhalt`), DM (state:dispomsgs : `from` + `to`). Termin, Umfrage
 *  ou forme inconnue : null (pas d'entrée « Markieren »). */
export function markiertQuelle(roh) {
  if (!roh || typeof roh !== "object" || !roh.id || typeof roh.id !== "string") return null;
  if ("seite" in roh) return "alle";
  if ("am" in roh && "bestaetigung" in roh) return "gruppe";
  if (roh.gruppe === GRUPPE_ID || ("von" in roh && "inhalt" in roh)) return "dispo_gruppe";   // Ganzes Team : remappé par gruppe.js
  if ("from" in roh && Array.isArray(roh.to)) return "dm";
  return null;
}
/** Ce que la liste montre d'un message qu'on vient de marquer (monde komm ; le serveur le relit lui-même). */
export function markiertNachricht(roh) {
  const i = roh && roh.inhalt;
  const text = (roh && (roh.text || (i && typeof i === "object" ? i.text : i))) || "";
  return { wer: (roh && (roh.wer || roh.fromName || roh.von_name)) || "", ts: (roh && (roh.ts || roh.am)) || "", text: String(text), ort: null };
}

// Les marques connues de CET écran (lues une fois, tenues à jour par les gestes) — pour dire « Markieren » ou « Markierung entfernen ».
let bekannt = null;
const schluessel = (q, id) => q + ":" + id;
// À la déconnexion (ou au changement de compte), l'état connu est oublié : le compte suivant relit le sien.
let wacheAn = false;
const wache = () => {
  if (wacheAn) return; wacheAn = true;
  klient().then((supabase) => {
    if (!supabase || !supabase.auth || typeof supabase.auth.onAuthStateChange !== "function") { wacheAn = false; return; }
    let konto;
    supabase.auth.onAuthStateChange((ereignis, s) => {
      const k = (s && s.user && s.user.id) || null;
      if (ereignis === "SIGNED_OUT" || k !== konto) bekannt = null;
      konto = k;
    });
  }, () => { wacheAn = false; });
};
export async function markiertBekannt(o) {
  if (nurAnsicht(o)) return new Set();
  wache();
  if (!bekannt) bekannt = markiertServer.lesen(o).then((l) => { if (!l) bekannt = null; return new Set((l || []).map((z) => schluessel(z.quelle, z.id))); }, () => { bekannt = null; return new Set(); });   // 11.11 (audit D11) : une lecture ratée n'est pas retenue pour la séance
  return bekannt;
}
/** Le geste (menu de la bulle ou liste) : écrit, puis tient l'état connu à jour — un seul chemin pour les deux. */
async function setzen(q, id, an, nachricht, o) {
  const r = an ? await markiertServer.markieren(q, id, nachricht, o) : await markiertServer.entmarkieren(q, id, o);
  const s = await markiertBekannt(o);
  if (an) s.add(schluessel(q, id)); else s.delete(schluessel(q, id));
  return r;
}
export async function markiertUmschalten(roh, an, o) {
  const q = markiertQuelle(roh);
  if (!q || nurAnsicht(o)) return null;
  return setzen(q, roh.id, an, an ? markiertNachricht(roh) : null, o);
}
/** « Entfernen » depuis la liste : même chemin que le menu (l'état connu suit). */
export async function markiertEntfernen(quelle, id, o) {
  if (nurAnsicht(o)) return null;
  return setzen(quelle, id, false, null, o);
}
export const _bekanntVergessen = () => { bekannt = null; };
