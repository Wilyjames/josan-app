// ============================================================
//  14.11.2026 · Couloir LU (train 41, PLAN-1-PAIE) — les interrupteurs des
//  items Urlaub/Abwesenheit. Chaque comportement neuf est ÉTEINT derrière sa
//  clé `app_config.read_from` ; valeur « an » = allumé. Absent, autre valeur,
//  carte illisible : AUS — l'écran d'aujourd'hui, inchangé. Lu À CHAQUE appel
//  (la carte se relit sans redéploiement). Fiches : docs/schalter/<clé>.md.
//  Bancs : `luSchalterSetzen(clé, true|false)` force, `(clé, null)` rend la carte.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const LU_SCHALTER = Object.freeze({
  RESTURLAUB_SPALTE: "abwesenheit:resturlaub_spalte",   // P1 P40 · QCM ABW.1 colonne Resturlaub + ABW.3 Krank en jours calendaires
  KONTOJAHR_ANZEIGE: "urlaub:kontojahr_anzeige",        // P1 P38 · 18-K1 champ « Kontojahr » + date de déchéance ; 18-M5 « laut Register : n » à côté de « Genommen »
  UEBERTRAG_VERFALL_WAECHTER: "urlaub:uebertrag_verfall_waechter",   // P1 P39 · 18-K4 déchéance du report bookée sans écran ouvert (sentinelle de la coquille Dispo)
  JAHRESWECHSEL: "urlaub:jahreswechsel_18h",           // P1 P37 · 18-H1/H4 passage d'année (report = reste au 31.12, même sans poche) + QCM U2 (déchéance après avertissement, dès 2027) + bouton « pour tous »
  OP_ID_EINMAL: "urlaub:op_id_einmal",                  // P1 P43 · d3-19 l'opération du formulaire Urlaubskonto rejouée en retard ne s'applique pas deux fois
  OP_GEDAECHTNIS: "urlaub:op_gedaechtnis_1122",        // M3.w7 · 1008b : un envoi plus ancien que la mémoire (20 jetons) est refusé « veraltet », jamais ré-appliqué
  GESPRAECH_GLOCKE: "antraege:gespraech_glocke",        // P1 P39 · 02-M5 la cloche du « Gespräch » va à qui décide (Teamleiter, Chefin) ; AUS = repli Verwaltung (App.jsx l.19746, par les lignes)
  ZURUECK_EHRLICH: "abwesenheit:zurueck_ehrlich",     // P1 P58 · fn-retours : refus non nommé de zurueckziehen → antrag = la ligne lue, pas `neu`
  ZURUECK_FRISCH: "abwesenheit:zurueck_frisch",       // P3 P102 · refus non nommé de zurueckziehen → la porte RELIT après le refus : antrag/antraege = le magasin d'après, fehlt si la ligne a disparu
});

const forciert = new Map();

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function luAn(schluessel) {
  if (forciert.has(schluessel)) return forciert.get(schluessel);
  try { return schalterAn(schluessel) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function luSchalterSetzen(schluessel, an) {
  if (an == null) forciert.delete(schluessel); else forciert.set(schluessel, !!an);
}
/** Banc seulement : toutes les clés du couloir à la fois. */
export function luSchalterAlleSetzen(an) {
  for (const k of Object.values(LU_SCHALTER)) luSchalterSetzen(k, an);
}
