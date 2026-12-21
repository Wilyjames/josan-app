// ============================================================
//  ZWILLING · « SCHWELLEN IN TAGEN UND PRIORITÄT EINES SIGNALS » (lot T6a, M10-A7 04.12) — la clé et le dépôt. Fichier NEUF.
//  Clé CLIENT ET SERVEUR `zwilling:signal_regler_1204` (read_from), en plus de `tagesbericht:netz`. La partie vit DANS la partie
//  « Schwelle eines Signals » du lot S (SignalSchwelleTeil.jsx), elle-même dans la carte « Einstellung testen » du lot R :
//  sans les lots R et S allumés, rien ne se monte.
//  AUS : la partie du lot S est celle d'hier à l'octet, rien n'est lu, rien n'est appelé.
//  Le dépôt : 4 RPC (20261204200700) — netz_signal_regler_lesen (catalogue, état, versions), netz_signal_regler_lage (les
//  faits pour le jumeau : des entiers, aucun nom), netz_signal_regler_anwenden (Übernehmen, versionné),
//  netz_signal_regler_zurueck (Zurücksetzen, version neuve). Le serveur est la garde (55000 / 42501 / PT409 / 22023).
//  Fiche : docs/schalter/zwilling-signal-regler-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const SIGNAL_REGLER_SCHALTER = "zwilling:signal_regler_1204";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:signal_regler_1204` disent « an » ; toute erreur = AUS. */
export function zwillingSignalReglerAn() {
  try { return tagesberichtNetzAn() && schalterAn(SIGNAL_REGLER_SCHALTER) === true; } catch { return false; }
}

const LESEN_NICHT = "Die Einstellungen der Signale konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const REGLER_DEMO_TEXT = "Schwellen in Tagen sind in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancReglerClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: REGLER_DEMO_TEXT, code: null };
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

export const reglerRepository = Object.freeze({
  /** → { katalog: [...], regler: [{ signal, tage, prioritaet, version }], liste: [Version] } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_signal_regler_lesen", {})); },
  /** Les faits pour le rejeu → { stichtag, signale: { <signal>: { gelesen, tage: [int], ausserhalb } } } | { fehler, code } */
  lage() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_signal_regler_lage", {})); },
  /** Übernehmen : le brouillon fermé { art, signal, tage, prioritaet, quelle }, le motif, la version lue avant le rejeu, le résumé chiffré. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_regler_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; l'état d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_signal_regler_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
