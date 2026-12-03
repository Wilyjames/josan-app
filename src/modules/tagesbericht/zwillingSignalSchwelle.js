// ============================================================
//  ZWILLING · « SCHWELLE EINES SIGNALS » (lot S, M10 04.12) — la clé et le dépôt. Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `zwilling:signal_schwelle_1204` (read_from), en plus de `tagesbericht:netz` ; la partie vit DANS la carte
//  « Einstellung testen » du lot R (clé zwilling:rejeu_reglage_1203, profil Leitung) : sans le lot R, rien ne se monte.
//  AUS : la carte du lot R est celle d'hier à l'octet (le choix « Schwelle eines Signals » n'existe pas ; un brouillon
//  signal_schwelle y montre le « nicht verfügbar » d'hier), rien n'est lu, rien n'est appelé.
//  Le dépôt : 3 RPC (20261204100000) — netz_signal_schwellen_lesen (lire), netz_signal_schwelle_anwenden (Übernehmen,
//  versionné), netz_signal_schwelle_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / PT409).
//  Fiche : docs/schalter/zwilling-signal-schwelle-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const SIGNAL_SCHWELLE_SCHALTER = "zwilling:signal_schwelle_1204";
/** Le choix ajouté à « Was ändern? » de la carte du lot R (sous la clé AN seulement). */
export const SCHWELLE_ART = Object.freeze({ id: "signal_schwelle", text: "Schwelle eines Signals" });
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:signal_schwelle_1204` disent « an » ; toute erreur = AUS. */
export function zwillingSignalSchwelleAn() {
  try { return tagesberichtNetzAn() && schalterAn(SIGNAL_SCHWELLE_SCHALTER) === true; } catch { return false; }
}

const LESEN_NICHT = "Die Schwellen konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const SCHWELLE_DEMO_TEXT = "Schwellen für Signale sind in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancSchwelleClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: SCHWELLE_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    // 55000 « sans simulation » ≠ 55000 « clé éteinte » : le message du serveur les distingue
    return String(error.code) === "55000" && /Simulation/.test(String(error.message || "")) ? { ...f, simulation: true } : f;
  }
  return data;
}

export const schwelleRepository = Object.freeze({
  /** → { schwellen: [{ signal, stunden, version }], liste: [Version], max_stunden } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_signal_schwellen_lesen", {})); },
  /** Übernehmen : le brouillon fermé { art, signal, wert, quelle }, le motif, la version lue avant le rejeu, le résumé chiffré. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_schwelle_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; la Schwelle d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_schwelle_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
