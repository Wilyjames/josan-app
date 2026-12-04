// ============================================================
//  ZWILLING · « FUNKTION EINSTELLEN » (lot T7, M10-A8 04.12) — la clé et le dépôt. Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `zwilling:funktion_regler_1204` (read_from, seul « an » allume), en plus de `tagesbericht:netz`, de la
//  carte « Was wäre, wenn? » (zwilling:was_waere_1203, profil Leitung) et du droit de la Steuerung.
//  AUS : la carte n'existe pas, rien n'est lu, rien n'est appelé — le Cockpit d'hier à l'octet.
//  Le dépôt : 3 RPC (20261204200900) — netz_funktion_last_lesen (lire), netz_funktion_last_anwenden (Übernehmen, versionné),
//  netz_funktion_last_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / PT409 / 22023).
//  LE JUMEAU N'ÉCRIT RIEN : seuls ces deux gestes de la Leitung écrivent, et seulement la « Höchstlast pro Tag » d'une fonction.
//  Fiche : docs/schalter/zwilling-funktion-regler-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn, wasWaereDarf } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const FUNKTION_REGLER_SCHALTER = "zwilling:funktion_regler_1204";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:funktion_regler_1204` disent « an » ; toute erreur = AUS. */
export function funktionReglerAn() {
  try { return tagesberichtNetzAn() && schalterAn(FUNKTION_REGLER_SCHALTER) === true; } catch { return false; }
}
/** La carte se monte-t-elle ? La clé, la carte « Was wäre » (clé + Leitung : `an.wasWaere`), le droit de la Steuerung, le rôle. */
export function funktionReglerHier(an, drole) {
  try { return !!an && an.wasWaere === true && an.steuerung === true && funktionReglerAn() && wasWaereDarf(drole); } catch { return false; }
}

const LESEN_NICHT = "Die Höchstlast konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const FUNKTION_REGLER_DEMO_TEXT = "Die Höchstlast einer Funktion ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancFunktionReglerClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: FUNKTION_REGLER_DEMO_TEXT, code: null };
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

export const funktionLastRepository = Object.freeze({
  /** → { max_wert, last: [{ funktion, wert, version }], liste: [Version] } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_funktion_last_lesen", {})); },
  /** Übernehmen : le brouillon fermé { art, funktion, wert }, le motif, la version lue avant la simulation, le résumé chiffré. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_funktion_last_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; la Höchstlast d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_funktion_last_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
