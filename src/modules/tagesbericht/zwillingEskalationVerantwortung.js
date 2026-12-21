// ============================================================
//  ZWILLING · « VERANTWORTLICHE FUNKTION JE ABLAUF » (lot T17, M10-A13 04.12) — la clé et le dépôt. Fichier NEUF.
//  Clé CLIENT ET SERVEUR `zwilling:eskalation_verantwortung_1204` (read_from) ; elle ne vaut qu'AVEC `zwilling:eskalation_1204`
//  (lot G2) et `tagesbericht:netz`. Seule la valeur exacte « an » allume ; toute erreur = AUS.
//  AUS : la carte n'est pas montée, rien n'est lu, rien n'est appelé — le Cockpit d'hier à l'octet.
//  Le dépôt : 3 RPC (20261204201320) — netz_verantwortung_lesen, netz_verantwortung_anwenden (Übernehmen, versionné),
//  netz_verantwortung_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / 22023 / PT409).
//  Fiche : docs/schalter/zwilling-eskalation-verantwortung-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { zwillingEskalationAn } from "./zwillingEskalation.js";
import { fehlerAus } from "./repository.js";

export const VERANTWORTUNG_SCHALTER = "zwilling:eskalation_verantwortung_1204";
/** Vrai seulement si la clé du lot G2 (et tagesbericht:netz) ET `zwilling:eskalation_verantwortung_1204` disent « an ». */
export function zwillingVerantwortungAn() {
  try { return zwillingEskalationAn() && schalterAn(VERANTWORTUNG_SCHALTER) === true; } catch { return false; }
}

const LESEN_NICHT = "Die verantwortlichen Funktionen konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const VERANTWORTUNG_DEMO_TEXT = "Die verantwortliche Funktion ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancVerantwortungClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: VERANTWORTUNG_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;   // le client de la maison (module déjà partagé)
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    const m = String(error.message || "");
    // trois 55000 : sans simulation, moteur sans ses lignes, clé éteinte — le message du serveur les distingue
    if (String(error.code) === "55000" && /Simulation/.test(m)) return { ...f, simulation: true };
    if (String(error.code) === "55000" && /Motor/.test(m)) return { ...f, motor: true };
    return f;
  }
  return data;
}

export const verantwortungRepository = Object.freeze({
  /** → { motor, standard, ablaeufe: [{ ablauf_id, funktion_id, version, schutz, erlaubt[] }], liste } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_verantwortung_lesen", {})); },
  /** Übernehmen : { art: "eskalation_verantwortung", ablauf_id, funktion_id | null }, le motif, la version lue, le résumé du rejeu. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_verantwortung_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; la fonction d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_verantwortung_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
