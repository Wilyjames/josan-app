// ============================================================
//  ZWILLING · « EINSTELLUNG TESTEN » (lot R, M10 03.12) — la clé et le dépôt. Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `zwilling:rejeu_reglage_1203` (read_from), en plus de `tagesbericht:netz` ; la carte n'existe que pour
//  le profil Leitung (le même juge que la vue Team et la Steuerung ; au serveur : tagesbericht_ablauf_konto() = 'leitung').
//  AUS : rien n'est monté, rien n'est lu, rien n'écoute les brouillons (zwillingEntwurf.js : entwurfOeffnen rend false).
//  Le dépôt : 3 RPC (20261203100000) — netz_reglage_versionen (lire), netz_reglage_anwenden (Übernehmen d'une Frist / d'un
//  Träger, versionné), netz_reglage_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / PT409).
//  Fiche : docs/schalter/zwilling-rejeu-reglage-1203.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { istProfil, istAdmin } from "../../lib/roles.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js";

export const REJEU_REGLAGE_SCHALTER = "zwilling:rejeu_reglage_1203";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:rejeu_reglage_1203` disent « an » ; toute erreur = AUS. */
export function zwillingRejeuReglageAn() {
  try { return tagesberichtNetzAn() && schalterAn(REJEU_REGLAGE_SCHALTER) === true; } catch { return false; }
}
/** La garde PAR RÔLE (côté client ; le serveur rejuge : 42501) : profil Leitung seulement. */
export function rejeuReglageDarf(drole) {
  try { return istProfil(drole) && istAdmin(drole) === true; } catch { return false; }
}

const LESEN_NICHT = "Die Versionen konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const REGLAGE_DEMO_TEXT = "Einstellungen testen ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancReglageClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: REGLAGE_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    // 55000 « sans simulation » ≠ 55000 « clé éteinte » : le message du serveur les distingue (fehlerAus rend le texte générique)
    return String(error.code) === "55000" && /Simulation/.test(String(error.message || "")) ? { ...f, simulation: true } : f;
  }
  return data;
}

export const reglageRepository = Object.freeze({
  /** → { liste: [Version], ablaeufe: [{ id, version }] } | { fehler, code } */
  versionen() { return aufruf(LESEN_NICHT, (s) => s.rpc("netz_reglage_versionen", {})); },
  /** Übernehmen (Frist / Träger) : le brouillon fermé, le motif, la version du modèle simulée, le résumé chiffré du rejeu. */
  anwenden({ entwurf, grund, ablaufVersion, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_reglage_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_ablauf_version: ablaufVersion ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; l'état d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_reglage_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
