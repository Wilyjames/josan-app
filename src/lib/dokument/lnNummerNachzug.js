// ============================================================
//  M3 · AUDIT LN C1 (08.12.2026) — LE NUMÉRO D'UN LN BÜRO NÉ SANS NUMÉRO.
//  Le numéro (« F-2026-0001 ») ne se tirait qu'à la NAISSANCE (ablage.js#nachfuehren, `lnNummerHolen`). Un LN Büro
//  né sans lui (lettre posée après, serveur en panne, appareil hors ligne) n'en recevait JAMAIS : sous
//  ln:mail_nummer_pflicht_1204 (AN en prod), toute la période de son projet restait bloquée à l'envoi.
//  Ici : la seule règle du rattrapage, la même pour la porte `nachfuehren` (passage du plan, version neuve) et pour
//  le bouton « Nummer ziehen » du LN-Postfach (porte `lnNummerNachziehen`).
//    · un LN qui porte déjà un numéro valide n'en tire jamais un second (lnNummerNoetig) ;
//    · seul un LN rattaché à un projet Büro (`lnProjekt`) tire ;
//    · un LN archivé ou refusé ne tire pas ;
//    · le tirage est celui du serveur (le `holen` de l'appelant : lnNummerBruecke.js#lnNummerFuerGeburt) ; rien n'est
//      inventé, un refus ou une panne laisse la case vide (null).
//  Pur, sauf l'appel `holen` passé par l'appelant.
// ============================================================
import { lnNummerNoetig, LN_NUMMER_FELD } from "../../modules/ln/lnNummerKern.js";

const txt = (v) => (v == null ? "" : String(v).trim());
const GESCHLOSSEN = new Set(["archiviert", "abgelehnt"]);

/** Le LN doit-il (et peut-il) encore tirer son numéro ? */
export function lnNummerNachzugNoetig(dok) {
  return !!(dok && typeof dok === "object" && txt(dok.lnProjekt) && txt(dok.vorlage).startsWith("LNW-")
    && !GESCHLOSSEN.has(txt(dok.zustand)) && lnNummerNoetig(dok));
}

/** Tire le numéro et rend la fiche qui le porte, ou null (rien à faire, refus, panne). Ne jette jamais. */
export async function lnNummerNachzug(dok, holen) {
  if (typeof holen !== "function" || !lnNummerNachzugNoetig(dok)) return null;
  let n = "";
  try { n = txt(await holen(dok)); } catch { return null; }
  if (!n) return null;
  const mit = { ...dok, [LN_NUMMER_FELD]: n };
  return lnNummerNoetig(mit) ? null : mit;   // un numéro hors forme n'est pas un numéro
}
