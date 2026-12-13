// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C l. 85 (concept § 5, geste G3) : « toute liste se range par heures en jeu ».
//  Les listes des modules, sous la clé zwilling:modul_verhalten_1213 (AUS : l'ordre d'hier, à l'octet).
//  Le tri n'est PAS recopié : nachEffektSortieren (conceptReste/effekt.js, celui du Kompass et du Radar) —
//  heures décroissantes, heures inconnues en dernier, l'ordre d'avant gardé à heures égales (stable).
//  Pur ; aucune lecture : les heures viennent de ce que la ligne porte déjà.
// ============================================================
import { nachEffektSortieren } from "../conceptReste/effekt.js";
import { planSchichten } from "../conceptReste/plan.js";
import { modulVerhaltenAn } from "./schalter.js";

const R1 = (x) => Math.round(x * 10) / 10;
const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

/** Heures nettes d'une liste d'Einsätze (weekEinsaetze : `net` en minutes) ; null si aucune n'est connue. */
export function einsatzStunden(einsaetze = []) {
  const m = (Array.isArray(einsaetze) ? einsaetze : []).map((e) => (e && Number.isFinite(+e.net) && e.net !== null && e.net !== "" ? +e.net : null)).filter((x) => x != null);
  return m.length ? R1(m.reduce((a, b) => a + b, 0) / 60) : null;
}

/** UnbestaetigtBoard : les heures en jeu d'une personne = ses Schichten encore sans réponse, à pendeln, changées ou refusées. */
export function ubStunden(z) {
  if (!z || typeof z !== "object") return null;
  return einsatzStunden([...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || []), ...(z.abgelehnt || [])]);
}

/** UnbestaetigtBoard : la liste des personnes par heures en jeu (clé allumée) ; à heures égales, l'ordre du risque. */
export function ubNachStunden(zeilen, an = undefined) {
  if (!ein(an) || !Array.isArray(zeilen)) return zeilen;
  return nachEffektSortieren(zeilen, ubStunden);
}

// ------------------------------------------------------------------------------------------------
//  Liste 2 : LnPostfach, « zu tun ». Un dossier porte ses Schichten (`sids`, même identifiant que la cellule du plan) ;
//  ses heures en jeu = la somme des heures planifiées de ces Schichten (planSchichten, le plan du Kompass). Un dossier
//  sans `sids` ou dont aucune Schicht n'est dans les semaines lues : heures inconnues, rangé après, dans l'ordre d'hier.
// ------------------------------------------------------------------------------------------------
const STUNDEN_JE_SID = new WeakMap();   // le plan n'est relu qu'une fois par tableau de semaines
function stundenJeSid(weeks) {
  if (!Array.isArray(weeks)) return null;
  if (STUNDEN_JE_SID.has(weeks)) return STUNDEN_JE_SID.get(weeks);
  const m = new Map();
  try { for (const s of planSchichten(weeks)) if (s && s.sid) m.set(s.sid, (m.get(s.sid) || 0) + (Number(s.stunden) || 0)); } catch { /* plan illisible : heures inconnues */ }
  STUNDEN_JE_SID.set(weeks, m);
  return m;
}

/** Les heures en jeu d'un dossier LN (null : inconnues). */
export function lnStunden(d, jeSid) {
  if (!d || !jeSid || !Array.isArray(d.sids)) return null;
  const h = [...new Set(d.sids.map((x) => String(x || "")).filter(Boolean))].map((sid) => (jeSid.has(sid) ? jeSid.get(sid) : null)).filter((x) => x != null);
  return h.length ? R1(h.reduce((a, b) => a + b, 0)) : null;
}

/** LnPostfach : « zu tun » par heures en jeu (clé allumée) ; à heures égales, la priorité d'hier. Plan non lu : la liste d'hier. */
export function lnNachStunden(liste, weeks, an = undefined) {
  if (!ein(an) || !Array.isArray(liste)) return liste;
  const jeSid = stundenJeSid(weeks);
  if (!jeSid) return liste;
  return nachEffektSortieren(liste, (d) => lnStunden(d, jeSid));
}
