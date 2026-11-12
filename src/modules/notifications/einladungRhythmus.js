// ============================================================
//  LAUF 4 · rappels-push · P2 et RELANCE DE L'INVITE (06.11.2026 ; RAPPELS-PUSH/PLAN.md §4 quater)
//  LE RYTHME DES INVITES « Benachrichtigungen aktivieren », sur CET appareil.
//
//  Mesure du 06.11 : 2 Dispo sur 14 et 5 MA sur 81 abonnés ; l'invite du 03.11
//  se taisait 14 jours au premier « Später » et a produit 3 abonnements.
//   · RELANCE DÉGRESSIVE selon les PAS d'affilée : 1 et 2 → le lendemain
//     (jour de Berlin) ; 3 à 5 → 7 jours ; 6 et plus → 30 jours.
//     Un pas = un jour où l'invite s'est montrée OU a reçu « Später » (jamais
//     deux le même jour) : ignorée ou refusée, c'est au plus 7 invites en 30
//     jours (Relecture P2 n6, décision du coordinateur : plafond commun).
//     L'ancienne marque (un horodatage seul) vaut UN pas.
//   · REMISE À ZÉRO quand l'appareil est abonné.
//   · PLAFOND : UNE invite par jour, tous endroits confondus (invite de la Lage
//     ou de l'accueil MA, ligne « blockiert », carte QR). Le même endroit peut
//     se remontrer le jour même (rechargement), un autre attend le lendemain.
//   · D5 (ma-erreichbarkeit, le propriétaire 06.11 : « au plus une fois par jour ») :
//     une invite MONTRÉE se tait le reste du jour (einladungMerken = un pas).
//   · P2 : navigateur bloqué → une ligne, une fois tous les 14 jours.
//  Tout est local à l'appareil (localStorage) et ne jette jamais (fenêtre privée).
//
//  UNION AU TRAIN (ma-erreichbarkeit D5, dispoteam-modern « fenêtre Team ») :
//  voir RAPPELS-PUSH/PLAN.md §9 — leurs appels se branchent sur ces fonctions.
// ============================================================
import { berlinTag } from "../../lib/dates.js";

export const SPAETER_KEY = "josan.push.einladung.spaeter";       // horodatage du dernier « Später » (clé du 03.11)
export const SPAETER_N_KEY = "josan.push.einladung.spaeter_n";   // pas d'affilée (montrée ou « Später »)
export const TAG_KEY = "josan.push.einladung.tag";               // "YYYY-MM-DD|<endroit>" : qui a pris le jour
export const VERWEIGERT_KEY = "josan.push.einladung.verweigert"; // dernière ligne « blockiert »
export const VERWEIGERT_TAGE = 14;

const lesen = (k) => { try { return window.localStorage.getItem(k); } catch { return null; } };
const schreiben = (k, v) => { try { window.localStorage.setItem(k, String(v)); } catch { /* privates Fenster */ } };
const loeschen = (k) => { try { window.localStorage.removeItem(k); } catch { /* privates Fenster */ } };
const tagVon = (ms) => berlinTag(new Date(ms));

/** Pause après n pas d'affilée : 1 = jusqu'au lendemain (Berlin), sinon en jours. */
export function pauseNach(n) {
  if (n >= 6) return 30;
  if (n >= 3) return 7;
  return 1;
}

/** true, si l'invite doit encore se taire sur cet appareil. */
export function einladungRuht(jetzt = Date.now()) {
  const t = Number(lesen(SPAETER_KEY) || 0);
  if (!(t > 0)) return false;
  const n = Math.max(1, Number(lesen(SPAETER_N_KEY) || 0) || 1);
  const p = pauseNach(n);
  if (p === 1) return tagVon(t) === tagVon(jetzt);
  return jetzt - t < p * 864e5;
}

/** Un pas : l'invite s'est montrée ou a reçu « Später ». Un seul par jour (Berlin). */
export function schrittMerken(jetzt = Date.now()) {
  const t = Number(lesen(SPAETER_KEY) || 0);
  if (t > 0 && tagVon(t) === tagVon(jetzt)) return;                 // déjà un pas aujourd'hui
  const n = Number(lesen(SPAETER_N_KEY) || 0) || (t > 0 ? 1 : 0);    // ancienne marque = un pas
  schreiben(SPAETER_N_KEY, n + 1);
  schreiben(SPAETER_KEY, jetzt);
}
/** « Später » : le pas du jour (s'il n'est pas déjà compté par l'affichage). */
export function spaeterMerken(jetzt = Date.now()) { schrittMerken(jetzt); }
/** D5 : l'invite s'est montrée — elle se tait le reste du jour (Berlin), et c'est un pas. */
export function einladungMerken(jetzt = Date.now()) { schrittMerken(jetzt); }

/** Abonné : le compteur repart de zéro. */
export function zuruecksetzen() {
  loeschen(SPAETER_N_KEY);
  loeschen(SPAETER_KEY);
}

/** Le jour est-il libre pour cet endroit (personne d'autre ne l'a pris aujourd'hui) ? */
export function tagFrei(wer, jetzt = Date.now()) {
  const v = String(lesen(TAG_KEY) || "");
  if (!v) return true;
  const i = v.indexOf("|");
  const tag = i < 0 ? v : v.slice(0, i);
  const von = i < 0 ? "" : v.slice(i + 1);
  return tag !== tagVon(jetzt) || von === wer;
}

/** Cet endroit prend le jour (appelé quand il se montre). */
export function tagBelegen(wer, jetzt = Date.now()) {
  schreiben(TAG_KEY, tagVon(jetzt) + "|" + wer);
}

export function verweigertRuht(jetzt = Date.now()) {
  const t = Number(lesen(VERWEIGERT_KEY) || 0);
  return t > 0 && jetzt - t < VERWEIGERT_TAGE * 864e5;
}
export function verweigertMerken(jetzt = Date.now()) { schreiben(VERWEIGERT_KEY, jetzt); }
