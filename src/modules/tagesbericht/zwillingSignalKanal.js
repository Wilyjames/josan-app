// ============================================================
//  ZWILLING · « KANAL UND RUHEZEITEN » (M10-A14, 04.12, lot t6b) — la clé et le dépôt. Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `netz:signal_kanal_1204` (read_from, le même nom des deux côtés), en plus de `tagesbericht:netz` ; la
//  carte n'existe que pour le profil Leitung (le même juge que la carte « Einstellung testen » : rejeuReglageDarf ; au serveur :
//  tagesbericht_ablauf_konto() = 'leitung').
//  AUS : rien n'est monté, rien n'est lu, rien n'est appelé — le Cockpit d'hier à l'octet (banc netz-signal-kanal-1204-aus).
//  Le dépôt : 3 RPC (20261204200800) — netz_signal_kanal_lesen (lire), netz_signal_kanal_anwenden (Übernehmen, versionné),
//  netz_signal_kanal_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / PT409 / 22023).
//  Fiche : docs/schalter/netz-signal-kanal-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const SIGNAL_KANAL_SCHALTER = "netz:signal_kanal_1204";
/** Vrai seulement si `tagesbericht:netz` ET `netz:signal_kanal_1204` disent « an » ; toute erreur = AUS. */
export function signalKanalAn() {
  try { return tagesberichtNetzAn() && schalterAn(SIGNAL_KANAL_SCHALTER) === true; } catch { return false; }
}

const LESEN_NICHT = "Kanal und Ruhezeiten konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const KANAL_DEMO_TEXT = "Kanal und Ruhezeiten sind in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancKanalClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: KANAL_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    // trois 55000 : clé éteinte, « sans simulation », « Sammelmeldung nicht bereit » — le message du serveur les distingue
    const m = String(error.message || "");
    if (String(error.code) === "55000" && /Simulation/.test(m)) return { ...f, simulation: true };
    if (String(error.code) === "55000" && /Sammelmeldung/.test(m)) return { ...f, nichtBereit: true };
    return f;
  }
  return data;
}

export const kanalRepository = Object.freeze({
  /** → { kanaele: [{ signal, kanal, ruhe, ruhe_von, ruhe_bis, version }], liste: [Version], digest: { stunde, bereit, offen }, grenzen } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_signal_kanal_lesen", {})); },
  /** Übernehmen : le brouillon fermé { art, signal, kanal, ruhe, ruhe_von, ruhe_bis }, le motif, la version lue, le résumé chiffré. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_kanal_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; le réglage d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_kanal_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
