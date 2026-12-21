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
import { lnNummerZuteilen, lnNummerZuordnen, lnNummerFormat, buchstabeGueltig, LN_BUCHSTABE_FELD, LN_NUMMER_FELD } from "./lnNummer.js";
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
  const nummer = r && r.ok ? lnNummerFormat(buchstabe, j, r.n) : null;
  if (nummer) GEZOGEN.set(nummer, { projektKey: txt(projekt.id), jahr: j, n: r.n });   // 04.12 : pour l'inscription au journal après la naissance
  return nummer;
}

// 04.12 (M3, trous acceptés) : chaque tirage est journalisé au serveur ; après la naissance RÉUSSIE du LN, le pont
// inscrit le LN qui a reçu le numéro (ln_nummer_zuordnen). Une naissance ratée laisse le numéro « perdu » au journal.
const GEZOGEN = new Map();   // « F-2026-0001 » → { projektKey, jahr, n } (tirés dans cet onglet, pas encore inscrits)
async function serverZuordnen(projektKey, jahr, n, lnId) {
  const { supabase } = await import("../../supabase.js");
  if (!supabase) return { ok: false, grund: "kein_server" };
  return lnNummerZuordnen(supabase, projektKey, jahr, n, lnId);
}
let ZUORDNER = serverZuordnen;
/** Remplace l'inscription `(projektKey, jahr, n, lnId) => Promise<{ ok }>` (bancs) ; null rend celle du serveur. */
export function lnNummerZuordnerSetzen(fn) { ZUORDNER = typeof fn === "function" ? fn : serverZuordnen; }

/** Après la naissance réussie d'un LN : inscrit au journal le LN (dok.id) qui a reçu son numéro (dok.lnNummer), si
 *  ce numéro a été tiré par `lnNummerFuerGeburt`. Rend le résultat de l'inscription, ou null (rien à inscrire).
 *  Ne jette jamais ; un échec laisse le numéro « perdu » au journal (trous acceptés). */
export async function lnNummerNachGeburt(dok, { zuordnen = ZUORDNER } = {}) {
  const nummer = txt(dok && dok[LN_NUMMER_FELD]), id = txt(dok && dok.id);
  const t = nummer ? GEZOGEN.get(nummer) : null;
  if (!t || !id || typeof zuordnen !== "function") return null;
  GEZOGEN.delete(nummer);
  try { return (await zuordnen(t.projektKey, t.jahr, t.n, id)) || null; } catch { return null; }
}

/** L'année du Leistungszeitraum d'un brouillon (`zeitraum.von`), ou null. */
export function lnNummerJahr(entwurf) {
  const m = /^(\d{4})-/.exec(txt(entwurf && entwurf.zeitraum && entwurf.zeitraum.von));
  return m ? Number(m[1]) : null;
}
