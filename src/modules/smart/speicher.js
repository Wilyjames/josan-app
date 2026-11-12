// ============================================================
//  SMART v2 · LOT A — LE STOCKAGE DE L'APPAREIL, OU RIEN.
//  Même geste que l'assistant (`AssistentFrage.jsx`) : `localStorage` quand
//  le navigateur le donne, `null` sinon (banc, navigation privée, stockage
//  refusé). `null` fait rendre « pas lu » aux fonctions de `lib/smart`,
//  jamais un vide qui passerait pour un fait.
//
//  SMART CH3 · 12.11.2026 — interrupteur `read_from["smart.auftragsbuch_server"]`.
//  AUS (défaut) : le localStorage lui-même, au bit près comme avant.
//  EIN : le même localStorage, enveloppé par `kontoSpeicher`
//  (`auftragRepository.js`) — l'Auftragsbuch et les « Später » voyagent
//  avec le compte ; toute autre clef va droit à l'appareil.
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";
import { AUFTRAGSBUCH_SCHALTER, KONTO_EREIGNIS, kontoSpeicher } from "./auftragRepository.js";

function lokalSpeicher() {
  try {
    if (typeof globalThis === "undefined" || !globalThis.localStorage) return null;
    return globalThis.localStorage;
  } catch { return null; }
}

/** L'interrupteur, lu dans la carte d'équipe ; illisible = AUS. */
export function auftragsbuchServerAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[AUFTRAGSBUCH_SCHALTER] === "ein"; } catch { return false; }
}

let KONTO = null; let KONTO_LOKAL = null; let LETZTES_LADEN = 0;
const LADE_ABSTAND_MS = 60 * 1000;

async function rpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function kontoId() {
  const { supabase } = await import("../../supabase.js");
  const { data } = await supabase.auth.getSession();
  return (data && data.session && data.session.user && data.session.user.id) || null;
}
function melden() {
  try { if (typeof window !== "undefined" && typeof CustomEvent === "function") window.dispatchEvent(new CustomEvent(KONTO_EREIGNIS)); } catch { /* hors navigateur */ }
}

/** Pour le banc : remet l'enveloppe à zéro. */
export function _kontoSpeicherVergessen() { KONTO = null; KONTO_LOKAL = null; LETZTES_LADEN = 0; }

export function geraeteSpeicher({ karte = null, jetzt = Date.now() } = {}) {
  const lokal = lokalSpeicher();
  if (!lokal || !auftragsbuchServerAn(karte)) return lokal;
  if (!KONTO || KONTO_LOKAL !== lokal) { KONTO = kontoSpeicher({ lokal, rpc, konto: kontoId, melden }); KONTO_LOKAL = lokal; LETZTES_LADEN = 0; }
  if (jetzt - LETZTES_LADEN >= LADE_ABSTAND_MS) { LETZTES_LADEN = jetzt; const warBereit = KONTO.bereit; KONTO.laden().then(() => { if (!warBereit && KONTO && KONTO.bereit) melden(); }, () => {}); }
  return KONTO;
}
