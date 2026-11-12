// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑥ — MODIFIER UN MESSAGE (le propriétaire : « Dispo : modifier un message »), l'écran de la
//  migration 20261109112200. Ganzes Team ('dispo_gruppe'), Alle Mitarbeiter ('alle'), groupes Team ('gruppe') :
//   · « Bearbeiten » dans le menu de MA bulle : l'auteur seul, un texte (pas un sondage, un audio, une Aufgabe…),
//     15 minutes après l'envoi au plus — le même juge que team_nachricht_bearbeiten ; le serveur a le dernier mot ;
//   · la bulle modifiée porte « Bearbeitet » (team_bearbeitet_lesen) ; l'ancien texte reste au serveur
//     (team_nachricht_versionen), jamais effacé.
//  Les messages directs (state:dispomsgs) passent par une autre garde : pas ici.
//  Démo et monde komm (DEV) : la mémoire du tab, aucun appel serveur.
// ============================================================
import { DEMO } from "../../../lib/storage.js";
import { kommWeltAktiv } from "../../../lib/demo/kommWelt.js";

export const FRIST_MS = 15 * 60 * 1000;
export const TEXT_ARTEN = Object.freeze(["nachricht", "empfehlung", "verweis"]);
export const MAX_ZEICHEN = Object.freeze({ alle: 2000, dispo_gruppe: 4000, gruppe: 4000 });

const lokal = () => DEMO || kommWeltAktiv();
let LOKAL = {};   // { "<quelle>:<id>" : { text, am } }

const rpc = async (name, args) => {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) { const e = new Error(error.message || "Bearbeiten nicht möglich"); e.code = error.code; throw e; }
  return data;
};

/** L'heure d'envoi d'un message brut (Ganzes Team, Alle : ts ; groupe Team : am). */
export const sendeZeit = (roh) => { const t = Date.parse((roh && (roh.ts || roh.am)) || ""); return Number.isFinite(t) ? t : null; };
/** Le texte modifiable d'un message brut (le texte seul, sans titre, sans la marque « weitergeleitet »). */
export const textVon = (roh) => (roh && typeof roh.text === "string" ? roh.text : "");

/** Ce message peut-il être modifié par MOI, maintenant ? (même juge que le serveur ; il tranche) */
export function bearbeitbar(roh, { mein = false, jetzt = Date.now() } = {}) {
  if (!mein || !roh || roh.zurueckgezogen || roh.zurueckgezogen_am) return false;
  const art = roh.art || "nachricht";
  if (!TEXT_ARTEN.includes(art) || roh.audio || roh.dateiId || roh.poll || roh.umfrage) return false;
  if (!textVon(roh).trim()) return false;
  const t = sendeZeit(roh);
  return t != null && t >= jetzt - FRIST_MS && t <= jetzt + 60000;
}

/** La saisie : resserrée aux bords, 1 à 2000 (Alle) ou 4000 signes. */
export const textGueltig = (quelle, text) => { const t = String(text == null ? "" : text).trim(); return t.length >= 1 && t.length <= (MAX_ZEICHEN[quelle] || 4000); };

/** La réponse du serveur { id : bearbeitet_am } → la même forme, chaînes non vides seulement. */
export function karteAus(r) {
  return Object.fromEntries(Object.entries(r && typeof r === "object" ? r : {}).filter(([k, v]) => k && v != null && v !== "").map(([k, v]) => [k, String(v)]));
}

export const nachrichtBearbeiten = {
  /** quelle : "dispo_gruppe" | "alle" | "gruppe" → { quelle, id, neu, bearbeitet_am }. 42501 / 22023 du serveur, tels quels. */
  async setzen(quelle, id, text) {
    const t = String(text == null ? "" : text).trim();
    if (!textGueltig(quelle, t)) { const e = new Error("Text leer oder zu lang"); e.code = "22023"; throw e; }
    if (lokal()) {
      const k = quelle + ":" + id, alt = LOKAL[k];
      if (alt && alt.text === t) return { quelle, id, neu: false };
      const am = new Date().toISOString();
      LOKAL = { ...LOKAL, [k]: { text: t, am } };
      return { quelle, id, neu: true, bearbeitet_am: am, lokal: true };
    }
    return rpc("team_nachricht_bearbeiten", { p_quelle: quelle, p_id: id, p_text: t });
  },
  /** { id : bearbeitet_am } des messages modifiés de ce fil ; null si le serveur ne répond pas (pas de migration, refus). */
  async lesen(quelle, gruppe = null) {
    if (lokal()) {
      const p = quelle + ":";
      return Object.fromEntries(Object.entries(LOKAL).filter(([k]) => k.startsWith(p)).map(([k, v]) => [k.slice(p.length), v.am]));
    }
    try { return karteAus(await rpc("team_bearbeitet_lesen", { p_quelle: quelle, p_gruppe: gruppe })); }
    catch (e) { console.warn("[komm] Bearbeitet", e && e.code); return null; }
  },
  /** Démo / monde komm : le texte modifié (au serveur, le fil relu porte déjà le nouveau texte). */
  lokalerText(quelle, id) { const v = lokal() ? LOKAL[quelle + ":" + id] : null; return v ? v.text : null; },
};

/** Le message d'erreur pour l'écran. */
export function bearbeitenFehler(e) {
  const c = e && e.code;
  if (c === "22023") return (e && e.message) || "Bearbeiten nicht möglich";
  if (c === "42501") return "Nur der Absender kann bearbeiten";
  if (c === "PGRST202" || c === "42883") return "Bearbeiten ist noch nicht verfügbar";
  return "Nicht gespeichert";
}
