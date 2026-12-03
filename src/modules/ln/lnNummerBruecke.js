// ============================================================
//  OF-1 · OFFENBACH (M9, 03.12) — LE NUMÉRO DU LN BÜRO, CÔTÉ PDF ET PRÉPARATION (clé ln:projekt_buero_1203).
//  Format `<Lettre>-<AAAA>-<NNNN>` (ex. F-2026-0001), compteur par projet et par année, attribué AU SERVEUR à la
//  naissance du LN (jamais réutilisé) ; une version neuve le garde (`dok.lnNummer`, recopié par neueVersion).
//
//  LE PONT. L'attribution elle-même (RPC atomique, migration, lettre du projet) est la moitié DB du lot, livrée sur
//  m9/offenbach-of1-db-1203 dans `src/modules/ln/lnNummer.js` (lnNummerZuteilen(supabase, projektKey, jahr)).
//  Ce fichier ne la réécrit pas : il reçoit l'attributeur (`lnNummerZuteilerSetzen`) — tant qu'aucun n'est posé,
//  AUCUN numéro n'est inventé (la case reste vide, comme aujourd'hui).
// ============================================================
import { lnProjektBueroAn, istBueroProjekt } from "./projektBuero.js";
import { LN_NUMMER_MUSTER, lnNummerVon } from "./lnQr.js";
export { LN_NUMMER_MUSTER, lnNummerVon };

const txt = (v) => (v == null ? "" : String(v).trim());

let ZUTEILER = null;
/** Pose l'attributeur `(projektKey, jahr) => Promise<string | { nummer }>` ; null le retire. */
export function lnNummerZuteilerSetzen(fn) { ZUTEILER = typeof fn === "function" ? fn : null; }


/** L'attribution à la NAISSANCE d'un LN Büro : AUS, projet non Büro, sans année ou sans attributeur → null.
 *  Une réponse au mauvais format → null (rien d'inventé). */
export async function lnNummerFuerGeburt({ projekt = null, jahr = null } = {}, { an = lnProjektBueroAn(), zuteilen = ZUTEILER } = {}) {
  if (!an || !istBueroProjekt(projekt) || typeof zuteilen !== "function") return null;
  const j = Number(jahr);
  if (!Number.isInteger(j) || j < 2000 || j > 2999) return null;
  const r = await zuteilen(txt(projekt.id), j);
  const n = txt(typeof r === "string" ? r : r && (r.nummer || r.lnNummer));
  return LN_NUMMER_MUSTER.test(n) ? n : null;
}

/** L'année du Leistungszeitraum d'un brouillon (`zeitraum.von`), ou null. */
export function lnNummerJahr(entwurf) {
  const m = /^(\d{4})-/.exec(txt(entwurf && entwurf.zeitraum && entwurf.zeitraum.von));
  return m ? Number(m[1]) : null;
}
