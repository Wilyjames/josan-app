// ============================================================
//  T01 · ARBEITSUNFALL — LA PORTE CLIENT. Le serveur (20261113432240) porte tout :
//  le schalter, l'identité du déclarant (jamais l'id d'un autre), les champs
//  obligatoires, la lecture du Verbandbuch (lesen.verbandbuch). Ce fichier
//  appelle les RPC, puis sonne et trace — sans rien de médical (logic.js).
//  Cloche et Verlauf sont best-effort : la déclaration posée ne tombe jamais
//  parce qu'une cloche n'est pas partie.
// ============================================================
import { istNetzAusfall } from "../../lib/netzAusfall.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { notificationsRepository } from "../notifications/repository.js";
import { OHNE_NETZ_TEXT, unfallGlocken, unfallSpur } from "./logic.js";

// Le banc pose son client (aucune session Supabase dans vitest) ; en production : supabase.js.
let bancClient = null;
export function _bancClientSetzen(c) { bancClient = c || null; }

async function rpc(name, args) {
  const supabase = bancClient || (await import("../../supabase.js")).supabase;
  let res;
  try { res = await supabase.rpc(name, args); }
  catch (e) { if (istNetzAusfall(e)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true }); throw e; }
  const { data, error } = res || {};
  if (error) {
    if (istNetzAusfall(error)) throw Object.assign(new Error(OHNE_NETZ_TEXT), { ohneNetz: true, code: error.code || null });
    throw Object.assign(new Error(error.message || "Nicht gespeichert"), { code: error.code || null });
  }
  return data;
}

export const neueUnfallId = () => (typeof crypto !== "undefined" && crypto.randomUUID
  ? crypto.randomUUID()
  : "00000000-0000-4000-8000-" + Date.now().toString(16).padStart(12, "0").slice(-12));

export const arbeitsunfallRepository = Object.freeze({
  /** MA : déclarer. `f` = { id, am, baustelle, hergang, koerperteil, zeuge, ersteHilfe, arbeitsunfaehig, fotoDatei }. */
  async melden(f) {
    const r = await rpc("arbeitsunfall_melden", {
      p_id: f.id, p_unfall_am: new Date(f.am).toISOString(), p_baustelle: f.baustelle, p_hergang: f.hergang,
      p_koerperteil: f.koerperteil, p_zeuge: f.zeuge || null, p_erste_hilfe: f.ersteHilfe,
      p_arbeitsunfaehig: f.arbeitsunfaehig, p_foto_datei: f.fotoDatei || null });
    for (const n of unfallGlocken(r)) {
      try { await notificationsRepository.sende(n); } catch (e) { console.warn("[arbeitsunfall] Glocke", e); }
    }
    try { await ohneWarten(logEreignis(unfallSpur(r))); } catch (e) { console.warn("[arbeitsunfall] Verlauf", e); }
    return r;
  },
  /** MA : SES déclarations. */
  eigene: () => rpc("arbeitsunfaelle_eigene", {}).then((l) => (Array.isArray(l) ? l : [])),
  /** MA : la case « Arbeitsunfall » de la Krankmeldung → SA déclaration. */
  krankVerknuepfen: (id, antragId) => rpc("arbeitsunfall_krank_verknuepfen", { p_id: id, p_antrag: antragId }),
  /** Verwaltung, Lohn (lesen.verbandbuch) : le registre. */
  verbandbuch: () => rpc("verbandbuch_lesen", {}).then((l) => (Array.isArray(l) ? l : [])),
});
