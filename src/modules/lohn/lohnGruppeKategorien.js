// ============================================================
//  22.11.2026 · M3.w9, LOT PAIE — lohn:gruppe_maid_1122 : LES CATÉGORIES SUIVENT LA FICHE.
//  `kategorienAusDaten` (nachweis.js) lit les Anträge (Urlaub, Krank) et les jours travaillés (Urlaub « le travail
//  l'emporte », férié, week-end planifié) par NOM : deux homonymes recevaient les Anträge des deux.
//  Sous AN, et SEULEMENT si le nom de la fiche est porté par plusieurs fiches (`fichenMitNamen`) :
//   · un Antrag / Einsatz avec maId va à SA fiche (renommé au nom de la fiche s'il le faut), jamais à l'autre ;
//   · sans maId, il ne va à AUCUNE — il est signalé (`kategorienOffeneAntraege`), jamais deviné.
//  AUS, nom non partagé, `sd` absent, fiche sans id : le chemin d'aujourd'hui, octet pour octet.
//  Les Schulungen suivent déjà `mitarbeiterId` ; le Büro (`buero`) suit déjà `maId`.
//  Module à part : nachweis.js est cité par numéro de ligne, on n'y insère rien (banc sim5 ⑩).
// ============================================================
import { lohnGruppeMaIdAn, fichenMitNamen, trenntVonAusgetretenen } from "./lohnGruppeMaId.js";
import { gleicherName } from "../../lib/format.js";
import { abwesenheitInKraft } from "../abwesenheit/regeln.js";

const kqId = (x) => String((x && x.maId) || "").trim();   // la cellule : `maId` (W1, déjà `abMaId` si substitué)
const geteilt = (ma, sd) => !!(sd && ma && ma.id && lohnGruppeMaIdAn() && fichenMitNamen(sd, ma.name).length > 1);

/** Les sources de `kategorienAusDaten` pour CETTE fiche, ou `null` (AUS, nom non partagé…) : l'appelant garde les siennes. */
export function kategorienQuellenJeFiche({ ma, antraege, einsaetze, sd }) {
  const trennt = trenntVonAusgetretenen(sd, ma); if (trennt) return { antraege: (antraege || []).filter(trennt), einsaetze: (einsaetze || []).filter(trennt) };   // MA-2 24.12 : ein Ausgetretener mit gleichem Namen
  if (!geteilt(ma, sd)) return null;
  const meins = (x) => { if (!x) return x; const id = kqId(x); if (id) return id === ma.id ? (gleicherName(x.name, ma.name) ? x : { ...x, name: ma.name }) : null; return gleicherName(x.name, ma.name) ? null : x; };
  const sieb = (l) => (l || []).map(meins).filter((x) => x !== null);
  return { antraege: sieb(antraege), einsaetze: sieb(einsaetze) };
}

/** Un Antrag est-il celui de CETTE fiche ? AUS, nom non partagé, sans `sd` : `gleicherName`, aujourd'hui.
 *  AN et nom partagé : son maId, et rien sans maId. (Büro : le retrait Fixgehalt des jours non payés.) */
export function antragDerFiche(a, ma, sd) {
  if (!a || !ma) return false;
  if (!geteilt(ma, sd)) return gleicherName(a.name, ma.name);
  return kqId(a) === ma.id;
}

/** Les Anträge du mois que la clé AN ne range à AUCUNE fiche : sans maId, au nom partagé par plusieurs fiches.
 *  AUS (ou nom non partagé) → `[]`. Pour le signalement à l'écran ; jamais payés. */
export function kategorienOffeneAntraege({ monat, ma, antraege = [], sd = null }) {
  if (!geteilt(ma, sd)) return [];
  return (antraege || []).filter((a) => a && !kqId(a) && gleicherName(a.name, ma.name) && abwesenheitInKraft(a)
    && String(a.von || "").slice(0, 7) <= monat && String(a.bis || a.von || "").slice(0, 7) >= monat);
}
