// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE NUMÉRO DE LN PAR LETTRE DE PROJET : « <Lettre>-<AAAA>-<NNNN> » (F-2026-0001).
//  Clé `ln:projekt_buero_1203` (AUS) : sous AUS, `lnNummerZuteilen` n'appelle rien et rend { ok:false, grund:"aus" } ;
//  le serveur (ln_nummer_ziehen, 20261203004300) répond de toute façon 55000.
//
//  CONTRAT POUR L'APPELANT (préparation du LN, PDF) :
//   · le numéro est tiré UNE fois, à la préparation du LN :
//       const r = await lnNummerZuteilen(supabase, projekt.id, jahr);
//       if (r.ok) rec.lnNummer = lnNummerFormat(projekt.ln_buchstabe, jahr, r.n);
//     et il est stocké SUR LE LN, dans le champ `lnNummer` (chaîne « F-2026-0001 ») ;
//   · une NOUVELLE VERSION du LN GARDE son numéro : `lnNummerUebernehmen(neu, alt)` recopie `alt.lnNummer` ; on ne
//     tire jamais un second numéro pour le même LN (`lnNummerNoetig(rec)` = false dès qu'il en porte un) ;
//   · l'objet du mail (OF-2) : `lnMailBetreff(rec.lnNummer)` → « [LN F-2026-0001] ».
//  Le compteur est par projet et par année, ne descend jamais, sans doublon sous concurrence (serveur).
//
//  PUR (hors `lnNummerZuteilen`, qui ne fait que l'appel RPC) : ni React, ni horloge, ni stockage.
//  Les fonctions pures vivent dans ./lnNummerKern.js (zéro import, chargeable par Deno) et sont réexportées ici.
// ============================================================
import { lnProjektBueroAn } from "./projektBuero.js";
import { LN_NUMMER_RPC } from "./lnNummerKern.js";

export {
  LN_BUCHSTABE_FELD, LN_NUMMER_FELD, LN_PROJEKT_FELD, LN_SCHICHT_FELD, LN_NUMMER_RPC, lnNummerFormat, lnNummerParse, buchstabeVorschlag, buchstabeGueltig,
  lnMailBetreff, lnNummerNoetig, lnNummerUebernehmen,
} from "./lnNummerKern.js";

/** Tire le numéro suivant (entier) du projet pour l'année, par la RPC ln_nummer_ziehen.
 *  { ok: true, n } ; { ok: false, grund: "aus" } sans appel sous AUS ; { ok: false, grund: "fehler", code, message }
 *  si le serveur refuse (55000 clé, 42501 droit, 22023 forme, P0002 pas de projet Büro à lettre) ou si le réseau tombe.
 *  Ne jette jamais. */
export async function lnNummerZuteilen(supabase, projektKey, jahr, { an = lnProjektBueroAn() } = {}) {
  if (!an) return { ok: false, grund: "aus" };
  try {
    const { data, error } = await supabase.rpc(LN_NUMMER_RPC, { p_projekt_key: String(projektKey || ""), p_jahr: Number(jahr) });
    if (error) return { ok: false, grund: "fehler", code: error.code || null, message: String(error.message || "") };
    const n = Number(data);
    return Number.isInteger(n) && n > 0 ? { ok: true, n } : { ok: false, grund: "fehler", code: null, message: "Antwort ungültig" };
  } catch (e) {
    return { ok: false, grund: "fehler", code: (e && e.code) || null, message: String((e && e.message) || e) };
  }
}

/** La RPC qui inscrit au journal le LN ayant reçu un numéro (20261204000100). */
export const LN_NUMMER_ZUORDNEN_RPC = "ln_nummer_zuordnen";

/** Après la naissance RÉUSSIE d'un LN qui a tiré un numéro : inscrit (projet, année, n) → lnId au journal
 *  (ln_nummer_zuordnen). Trous acceptés (décision M3 04.12) : un numéro jamais inscrit reste « perdu » au journal.
 *  { ok: true } ; { ok: false, grund: "aus" } sans appel sous AUS ; { ok: false, grund: "form" } sans appel si une
 *  pièce manque ; { ok: false, grund: "fehler", code, message } (55000, 42501, 22023, P0002, 23505 autre LN, réseau).
 *  Ne jette jamais. */
export async function lnNummerZuordnen(supabase, projektKey, jahr, n, lnId, { an = lnProjektBueroAn() } = {}) {
  if (!an) return { ok: false, grund: "aus" };
  const p = String(projektKey || "").trim(), id = String(lnId || "").trim(), j = Number(jahr), k = Number(n);
  if (!p || !id || !Number.isInteger(j) || !Number.isInteger(k) || k < 1) return { ok: false, grund: "form" };
  try {
    if (!supabase || typeof supabase.rpc !== "function") return { ok: false, grund: "fehler", code: null, message: "kein Server" };
    const { data, error } = await supabase.rpc(LN_NUMMER_ZUORDNEN_RPC, { p_projekt_key: p, p_jahr: j, p_n: k, p_ln_id: id });
    if (error) return { ok: false, grund: "fehler", code: error.code || null, message: String(error.message || "") };
    return data === true ? { ok: true } : { ok: false, grund: "fehler", code: null, message: "Antwort ungültig" };
  } catch (e) {
    return { ok: false, grund: "fehler", code: (e && e.code) || null, message: String((e && e.message) || e) };
  }
}
