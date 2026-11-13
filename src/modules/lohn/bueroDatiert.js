// ============================================================
//  12.11.2026 · M1.ba-03 / M1.ba-03b — les gardes datées du Büro, hors de buero.js : ce fichier-là est CITÉ PAR
//  NUMÉRO DE LIGNE (registre du Gate Sweep, src/__tests__/lauf4/banc-doublon.test.js ; sim5-verlauf-spanne-appelants)
//  et ne doit pas bouger d'une ligne.
//
//  L04 (audit M2 lohn.md, MAJEURE) — interrupteur AUS `lohn:buero_kondition_datiert`.
//  Une Kondition Büro posée « ab 2026-11 » s'appliquait à TOUT mois, octobre encore ouvert compris (160 € → 3 000 €),
//  contre bueroPersonal.js:218 (« ab dem ersten offenen Lohnmonat »). AN : la condition porte `abMonat` ; la
//  précédente est gardée dans `frueher` (avec son `abMonat`) ; le calcul d'un mois lit celle qui vaut CE mois
//  (`bueroKonditionAm`). Les écrans, qui montrent la condition courante, ne changent pas. Fiche docs/schalter/lohn-ba03-l04.md.
//
//  L05 (audit M2 lohn.md, MINEURE) — une date Büro est un jour réel du calendrier (« 2026-02-31 », « 2026-13-05 » refusés).
// ============================================================
import { schalterAn as bwSchalterAn } from "../../data/backendFlag.js";

export const BUERO_KONDITION_DATIERT_SCHALTER = "lohn:buero_kondition_datiert";
export const konditionDatiertAn = () => { try { return bwSchalterAn(BUERO_KONDITION_DATIERT_SCHALTER) === true; } catch { return false; } };
/** La condition Büro en vigueur au mois `monat` (AAAA-MM) ; `null` si aucune ne valait encore. Sans `abMonat`
 *  (condition d'avant l'interrupteur) : la condition vaut pour tout mois, comme aujourd'hui. */
export function bueroKonditionAm(k, monat) {
  const m = String(monat || "").slice(0, 7);
  if (!k || !k.abMonat || !m || m >= k.abMonat) return k || null;
  const alt = (Array.isArray(k.frueher) ? k.frueher : []).filter((f) => f && (!f.abMonat || f.abMonat <= m))
    .sort((a, b) => String(a.abMonat || "").localeCompare(String(b.abMonat || "")));
  return alt.length ? alt[alt.length - 1] : null;
}
export const konfigAm = (konfig, monat) => (konditionDatiertAn() ? Object.fromEntries(Object.entries(konfig || {}).map(([id, k]) => [id, bueroKonditionAm(k, monat)]).filter(([, k]) => k)) : konfig);
/** L04 (AN) : `neu` prend effet au mois `m` ; la condition précédente reste pour les mois d'avant. Modifie `neu`. */
export function konditionDatieren(vorher, neu, m) {
  const { frueher: f0 = [], ...vorherOhne } = vorher || {};
  const frueher = (Array.isArray(f0) ? f0 : []).filter((f) => f && String(f.abMonat || "") < m);
  if (vorher && String(vorher.abMonat || "") < m) frueher.push(vorherOhne);
  neu.abMonat = m; if (frueher.length) neu.frueher = frueher; else delete neu.frueher;
  return neu;
}
/** L05 : une date Büro est un jour réel du calendrier, écrit AAAA-MM-JJ. */
export function bueroEchtesDatum(d) {
  const t = String(d == null ? "" : d).trim(); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, mo, da] = t.split("-").map(Number); const x = new Date(Date.UTC(y, mo - 1, da));
  return x.getUTCFullYear() === y && x.getUTCMonth() === mo - 1 && x.getUTCDate() === da;
}
