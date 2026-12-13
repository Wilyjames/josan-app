// ============================================================
//  Z1 · ÉTAPE 1 — LIRE LE CATALOGUE DU SERVEUR (zwilling_katalog_stand) ET LE GARDER À JOUR.
//
//  Le crochet est appelé par la coque de la Dispo (via useTagesberichtSchalter) : AUS, il ne lit rien et ne repeint rien
//  (l'état reste null, la file d'hier). AN : une lecture au montage, puis toutes les cinq minutes et à chaque retour sur
//  l'onglet ; un changement fait sur l'écran de réglage s'applique tout de suite (verteilungNeuLesen).
//  Lecture tombée : l'état garde la dernière lecture réussie ; sans aucune, il reste null (rien n'est inventé).
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { verteilungAn, verteilungStandSetzen, verteilungAbonnieren, verteilungVersion } from "./stand.js";
import { zwillingEchtzeit } from "../zwillingZustand/echtzeit.js"; import { zustandAn } from "../zwillingZustand/zustand.js";   // HF1 ligne 11

export const NEU_LESEN_MS = 5 * 60 * 1000;

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

/** Une lecture : pose l'état et le rend ; null si la clé est éteinte ou si le serveur n'a pas répondu. */
export async function verteilungLesen({ rpc = echtesRpc, an = verteilungAn } = {}) {
  if (!an()) return null;
  let d;
  try { d = await rpc("zwilling_katalog_stand", {}); } catch { return null; }
  if (!d || !Array.isArray(d.zeilen)) return null;
  const stand = { zeilen: d.zeilen, vertreten: Array.isArray(d.vertreten) ? d.vertreten : [], gelesenAm: d.gelesen_am || null };
  verteilungStandSetzen(stand);
  return stand;
}

let laufend = null;
/** Relire tout de suite (après un réglage) ; deux appels en même temps n'en font qu'un. */
export function verteilungNeuLesen(opt) {
  if (!laufend) laufend = verteilungLesen(opt).finally(() => { laufend = null; });
  return laufend;
}

/** Le crochet de la coque : rend la version de l'état (la coque se repeint quand le catalogue arrive). */
export function useZwillingVerteilung() {
  const an = verteilungAn();
  useEffect(() => {
    if (!an) return undefined;
    let aus = false;
    const lies = () => { if (!aus) verteilungNeuLesen(); };
    lies();
    const t = setInterval(lies, NEU_LESEN_MS);
    const echt = zwillingEchtzeit(lies, { an: zustandAn });   // HF1 ligne 11 : le catalogue relu au signal du serveur (clé zwilling:ein_zustand_1213)
    const sicht = () => { if (typeof document !== "undefined" && document.visibilityState === "visible") lies(); };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", sicht);
    return () => { aus = true; clearInterval(t); echt(); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", sicht); };
  }, [an]);
  return useSyncExternalStore(verteilungAbonnieren, verteilungVersion, verteilungVersion);
}

// ------------------------------------------------------------
//  L'ÉCRAN DE RÉGLAGE ET « MEINE ABLÄUFE » — les portes serveur, chacune rend { …données } ou { fehler, code }.
//  Le texte montré à l'utilisateur vient de REFUS (allemand, sans mot technique) ; jamais le message brut du serveur.
// ------------------------------------------------------------
export const REFUS = Object.freeze({
  "55000": "Die Verteilung nach Katalog ist gerade ausgeschaltet.",
  "42501": "Nur die Geschäftsführung oder der Administrator kann die Verteilung ändern.",
  "22023": "Diese Angabe ist nicht gültig — bitte die Auswahl prüfen.",
});
export const REFUS_SONST = "Nicht gespeichert — bitte erneut versuchen.";
export const refusText = (r) => REFUS[String((r && r.code) || "")] || REFUS_SONST;

async function tor(name, args, rpc = echtesRpc) {
  try { return await rpc(name, args); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}
const istFehler = (r) => !r || r.fehler === true;

/** Tout le catalogue, les Vertretungen, le rattachement, les derniers changements. */
export async function katalogLesen({ rpc } = {}) {
  const r = await tor("zwilling_katalog_lesen", {}, rpc);
  return istFehler(r) || !Array.isArray(r.zeilen) ? { fehler: true, code: (r && r.code) || "" } : r;
}

async function verlaufSchreiben(aktion, ref, vorher, nachher, grund) {
  try {
    const { logEreignis, verlaufAkteur } = await import("../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion, akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref, vorher, nachher, grund });
  } catch { /* le journal du serveur (zwilling_katalog_verlauf) garde la trace ; le Verlauf de l'app est un double */ }
}

/** Régler les profils d'une ligne ; écrit au Verlauf, relit l'état de la file. */
export async function zeileSetzen({ id, profile, grund = "" }, { rpc } = {}) {
  const r = await tor("zwilling_katalog_setzen", { p_id: id, p_profile: profile, p_grund: grund || null }, rpc);
  if (istFehler(r)) return { fehler: true, code: (r && r.code) || "" };
  await verlaufSchreiben("zwilling_katalog_zeile", id, { profile: r.vorher }, { profile: r.v, herkunft: r.herkunft }, grund || null);
  verteilungNeuLesen();
  return r;
}

/** Régler la Vertretung d'un profil (null : aucune) ; écrit au Verlauf, relit l'état de la file. */
export async function vertretungSetzen({ profil, vertretung }, { rpc } = {}) {
  const r = await tor("zwilling_vertretung_setzen", { p_profil: profil, p_vertretung: vertretung || null }, rpc);
  if (istFehler(r)) return { fehler: true, code: (r && r.code) || "" };
  await verlaufSchreiben("zwilling_vertretung", profil, { vertretung: r.vorher }, { vertretung: r.vertretung }, null);
  verteilungNeuLesen();
  return r;
}

/** Les étapes ouvertes des Abläufe dont la ligne du catalogue nomme un de mes profils (titres seulement). */
export async function meineAblaeufeLesen({ rpc, an = verteilungAn } = {}) {
  if (!an()) return null;
  const r = await tor("zwilling_meine_ablaeufe", {}, rpc);
  if (istFehler(r) || r.gelesen !== true || !Array.isArray(r.schritte)) return { fehler: true };
  return r;
}
