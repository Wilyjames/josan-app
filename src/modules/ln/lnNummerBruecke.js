// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE NUMÉRO DU LN BÜRO, CÔTÉ PDF ET PRÉPARATION (clé ln:projekt_buero_1203).
//  Format `<Lettre>-<AAAA>-<NNNN>` (ex. F-2026-0001), compteur par projet et par année, attribué AU SERVEUR à la
//  naissance du LN (jamais réutilisé) ; une version neuve le garde (`dok.lnNummer`, recopié par neueVersion).
//
//  LE PONT. Le tirage lui-même (RPC atomique ln_nummer_ziehen, migration, lettre du projet) est la moitié DB du lot
//  (m9/offenbach-of1-db-1203) : `lnNummerZuteilen(supabase, projektKey, jahr)` → { ok, n }, mis en forme par
//  `lnNummerFormat(projekt.ln_buchstabe, jahr, n)` et rangé dans `rec.lnNummer` (LN_NUMMER_FELD, lu par OF-2).
//  Sans lettre, sous AUS, ou sur un refus du serveur : AUCUN numéro inventé (la case reste vide, comme aujourd'hui).
// ============================================================
import { lnProjektBueroAn, istBueroProjekt } from "./projektBuero.js";
import { lnNummerZuteilen, lnNummerFormat, buchstabeGueltig, LN_BUCHSTABE_FELD } from "./lnNummer.js";
import { LN_NUMMER_MUSTER, lnNummerVon } from "./lnQr.js";
export { LN_NUMMER_MUSTER, lnNummerVon };

const txt = (v) => (v == null ? "" : String(v).trim());

/** Le tirage réel : la RPC du serveur (supabase chargé seulement à l'appel). */
async function serverZuteilen(projektKey, jahr) {
  const { supabase } = await import("../../supabase.js");
  if (!supabase) return { ok: false, grund: "kein_server" };
  return lnNummerZuteilen(supabase, projektKey, jahr);
}
let ZUTEILER = serverZuteilen;
/** Remplace le tirage `(projektKey, jahr) => Promise<{ ok, n }>` (bancs) ; null rend le tirage du serveur. */
export function lnNummerZuteilerSetzen(fn) { ZUTEILER = typeof fn === "function" ? fn : serverZuteilen; }

/** Le numéro à la NAISSANCE d'un LN Büro, « F-2026-0001 », ou null : AUS, projet non Büro, sans lettre valide,
 *  sans année, refus ou panne du serveur (rien d'inventé, aucun appel sans lettre). */
export async function lnNummerFuerGeburt({ projekt = null, jahr = null } = {}, { an = lnProjektBueroAn(), zuteilen = ZUTEILER } = {}) {
  if (!an || !istBueroProjekt(projekt) || typeof zuteilen !== "function") return null;
  const buchstabe = txt(projekt[LN_BUCHSTABE_FELD]);
  if (!buchstabe || !buchstabeGueltig(buchstabe, [], projekt.id).ok) return null;
  const j = Number(jahr);
  if (!Number.isInteger(j) || j < 2000 || j > 2999) return null;
  let r = null;
  try { r = await zuteilen(txt(projekt.id), j); } catch { return null; }
  return r && r.ok ? lnNummerFormat(buchstabe, j, r.n) : null;
}

/** L'année du Leistungszeitraum d'un brouillon (`zeitraum.von`), ou null. */
export function lnNummerJahr(entwurf) {
  const m = /^(\d{4})-/.exec(txt(entwurf && entwurf.zeitraum && entwurf.zeitraum.von));
  return m ? Number(m[1]) : null;
}
