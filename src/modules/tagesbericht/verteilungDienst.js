// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » — LES TROIS APPELS (M10-A4, 04.12, lot T16 ; migration 20261204200500).
//   · lesen()        → netz_verteilung_lesen        : la liste fermée, l'état vivant, l'empreinte « stand », les versions
//   · uebernehmen()  → netz_verteilung_uebernehmen  : le SEUL geste qui écrit (Leitung, après simulation)
//   · zurueck()      → netz_verteilung_zurueck      : rend l'état d'avant d'une version
//  Aucun appel n'est fait par le jumeau lui-même : la carte n'appelle que sur un geste. Démo : rien n'est appelé.
// ============================================================
import { DEMO } from "../../lib/storage.js";
import { fehlerAus } from "./repository.js";
import { VERTEILUNG_TEXT as T } from "./zwillingVerteilung.js";

const LESEN_NICHT = "Der Vorschlag konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht übernommen — bitte erneut versuchen.";
export const VERTEILUNG_DEMO_TEXT = "Die Verteilung ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancVerteilungClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: VERTEILUNG_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    if (String(error.code) !== "55000") return f;
    const m = String(error.message || "");
    if (/durchspielen/i.test(m)) return { ...f, fehler: T.erst, simulation: true };
    if (/ausgeschaltet/i.test(m)) return { ...f, fehler: T.server_aus, serverAus: true };
    return f;
  }
  return data;
}

export const verteilungRepository = Object.freeze({
  /** → { an, heute, stand, liste: { schritte, aufgaben, vertretungen, abteilungen }, versionen } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_verteilung_lesen", {})); },
  /** Übernehmen : le choix (ids de la liste), le motif, l'empreinte lue, le résumé de la simulation, la confirmation « frei ». */
  uebernehmen({ auswahl, grund, stand, ergebnis, freiBestaetigt } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_verteilung_uebernehmen",
      { p_auswahl: Array.isArray(auswahl) ? auswahl : [], p_grund: grund || null, p_stand: stand || null, p_ergebnis: ergebnis || null,
        p_frei_bestaetigt: freiBestaetigt === true }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; l'état d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_verteilung_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
