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
// 23.12.2026 · P7-LOHN — lohn:buero_kondition_monat_1223 (AUS par défaut ; ne vaut qu'avec L04 allumé). Corriger la condition d'un mois
// PASSÉ écrasait celle, plus tardive, déjà posée ; et le calendrier, le Stundenkonto, le Nachweis et le formulaire lisaient la condition
// COURANTE au lieu de celle du mois affiché, quand la paie Büro, elle, prenait celle du mois. Fiche docs/schalter/lohn-buero-kondition-monat-1223.md
export const BUERO_KONDITION_MONAT_SCHALTER = "lohn:buero_kondition_monat_1223";
export const konditionMonatAn = () => { try { return konditionDatiertAn() && bwSchalterAn(BUERO_KONDITION_MONAT_SCHALTER) === true; } catch { return false; } };
/** Les conditions en vigueur au mois `monat`, pour les écrans. AUS : les courantes, comme hier. */
export const konfigImMonat = (konfig, monat) => (konditionMonatAn() ? konfigAm(konfig, monat) : konfig || {});
/** Ce qui s'écrit quand on pose `patch` à partir du mois `m` : `{ neu, stand }` — la condition posée, et la valeur à garder au magasin.
 *  AN et une condition plus tardive existe : `neu` part de celle du mois `m`, prend sa place dans l'histoire, la plus tardive reste courante. */
export function konditionStand(vorher, patch, stempel, m) {
  if (konditionMonatAn() && vorher && vorher.abMonat && vorher.abMonat > m) {
    const basis = { ...(bueroKonditionAm(vorher, m) || {}) }; delete basis.frueher;
    const neu = { ...basis, ...patch, ...stempel, abMonat: m }; delete neu.entfernt;
    const frueher = [...(Array.isArray(vorher.frueher) ? vorher.frueher : []).filter((f) => f && String(f.abMonat || "") !== m), neu]
      .sort((a, b) => String(a.abMonat || "").localeCompare(String(b.abMonat || "")));
    return { neu, stand: { ...vorher, frueher } };
  }
  const neu = { ...(vorher || {}), ...patch, ...stempel }; delete neu.entfernt;
  if (konditionDatiertAn()) konditionDatieren(vorher, neu, m);   // L04 (AN) : la condition prend effet au mois `m`, la précédente reste pour les mois d'avant
  return { neu, stand: neu };
}
/** Retirer la condition À PARTIR du mois `m` (AN) : les mois d'avant gardent la leur (et leurs retraits passés), ensuite plus de Fixgehalt ni de Soll. `null` = rien ne
 *  valait avant, ou clé AUS : la clé entière s'en va, comme hier. */
export function konditionOhneAb(vorher, m, stempel) {
  if (!konditionMonatAn() || !vorher) return null;
  const { frueher = [], ...jetzt } = vorher;
  const davor = [...(Array.isArray(frueher) ? frueher : []), jetzt].filter((f) => f && String(f.abMonat || "") < m);
  if (!davor.some((f) => !f.entfernt)) return null;
  return { modus: "stunden", fixgehalt: null, stundenTag: null, stundenWoche: null, stundenMonat: null, notiz: "", ...stempel, entfernt: true, abMonat: m, frueher: davor };
}
/** L05 : une date Büro est un jour réel du calendrier, écrit AAAA-MM-JJ. */
export function bueroEchtesDatum(d) {
  const t = String(d == null ? "" : d).trim(); if (!/^\d{4}-\d{2}-\d{2}$/.test(t)) return false;
  const [y, mo, da] = t.split("-").map(Number); const x = new Date(Date.UTC(y, mo - 1, da));
  return x.getUTCFullYear() === y && x.getUTCMonth() === mo - 1 && x.getUTCDate() === da;
}
