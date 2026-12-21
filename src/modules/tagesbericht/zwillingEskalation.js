// ============================================================
//  ZWILLING · « PALIERS D'ESCALADE RÉELS » (lot G2, M10 04.12) — la clé et le dépôt. Fichier NEUF (schalter.js n'est pas touché).
//  Clé CLIENT ET SERVEUR `zwilling:eskalation_1204` (read_from), en plus de `tagesbericht:netz` ; seule la valeur exacte « an »
//  allume. Elle vit DANS la carte « Einstellung testen » du lot R (clé zwilling:rejeu_reglage_1203, profil Leitung) et dans la
//  carte « Das Netz lernt » du lot L (zwilling:lernen_1203) : sans eux, rien ne se monte.
//  AUS : les cartes L et R sont celles d'hier à l'octet (un brouillon d'escalade du lot L reste une liste de noms, que le lot R
//  ramène au niveau du geste « erinnern »), rien n'est lu, rien n'est appelé.
//  Le dépôt : 3 RPC (20261204100050) — netz_eskalation_lesen (lire), netz_eskalation_anwenden (Übernehmen, versionné),
//  netz_eskalation_zurueck (Zurücksetzen, nouvelle version). Le serveur est la garde (55000 / 42501 / 22023 / PT409).
//  Fiche : docs/schalter/zwilling-eskalation-1204.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { fehlerAus } from "./repository.js"; import { vorabRpc, REGEL } from "../../lib/refusVorab1218.js";

export const ESKALATION_SCHALTER = "zwilling:eskalation_1204";
/** Vrai seulement si `tagesbericht:netz` ET `zwilling:eskalation_1204` disent « an » ; toute erreur = AUS. */
export function zwillingEskalationAn() {
  try { return tagesberichtNetzAn() && schalterAn(ESKALATION_SCHALTER) === true; } catch { return false; }
}

const LESEN_NICHT = "Die Eskalationsketten konnten nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";
export const KETTE_DEMO_TEXT = "Eskalationsketten sind in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancKetteClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: KETTE_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;   // le client de la maison (module déjà partagé : aucun fichier de plus)
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    // 55000 « sans simulation » ≠ 55000 « clé éteinte » : le message du serveur les distingue (22023 : fehlerAus garde le texte)
    return String(error.code) === "55000" && /Simulation/.test(String(error.message || "")) ? { ...f, simulation: true } : f;
  }
  return data;
}

export const ketteRepository = Object.freeze({
  /** → { standard, ketten: [{ ablauf_id, nr, kette, version }], schutz: { "ablauf#nr": classe | null }, liste, max_werktage, paliers } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => vorabRpc("netz_eskalation_lesen", REGEL.LEITUNG, () => s.rpc("netz_eskalation_lesen", {}))); },
  /** Übernehmen : le brouillon fermé { art, ablauf_id, nr, wert, quelle }, le motif, la version lue avant le rejeu, le résumé chiffré. */
  anwenden({ entwurf, grund, stand, ergebnis } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_eskalation_anwenden",
      { p_entwurf: entwurf || {}, p_grund: grund || null, p_stand: stand ?? null, p_ergebnis: ergebnis || null }));
  },
  /** Zurücksetzen d'une version (nouvelle version ; la chaîne d'avant revient). */
  zurueck({ version, grund } = {}) {
    return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_eskalation_zurueck", { p_version: version ?? null, p_grund: grund || null }));
  },
});
