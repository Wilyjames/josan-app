// ============================================================
//  C2-NICHT-GELESEN P3 (22.12.2026, compte 2) — clé fix:v2_vertretung_nicht_erlaubt_1221 (AUS par défaut).
//  Constat du recensement (NICHT-GELESEN-1221.md) : Einsatzleitung et Verwaltung voient « Vertretungsplan nicht gelesen »,
//  « Büro: Vertretungsplan nicht gelesen », « N Quellen nicht gelesen », alors que le serveur a RÉPONDU : la RPC
//  tagesbericht_vertretungsplan est réservée à la leitung (raise 42501 « Keine Berechtigung », migration 20261125200000).
//  La donnée existe, elle n'est pas pour ce profil : le mot juste est « nicht erlaubt », comme pour les autres sources.
//  Ici : la DERNIÈRE réponse du serveur (déposée par src/lib/v2Zufuhr.js#v2VertretungLaden, hors V2) :
//    · refus 42501                    → verweigert ;
//    · plan lu                         → pas verweigert ;
//    · toute autre panne (réseau, 22023, absent) → pas verweigert : « nicht gelesen » reste, jamais deviné « nicht erlaubt ».
//  Clé AUS : `vertretungVerweigert()` est toujours faux → chaque écran rend exactement ce qu'il rendait.
//  Feuille : aucune lecture, aucun stockage, aucune horloge ; seulement schalterKarte (la clé).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const VERTRETUNG_ERLAUBT_SCHALTER = "fix:v2_vertretung_nicht_erlaubt_1221";
export const VERTRETUNG_QUELLE = "Vertretungsplan";
export const NICHT_ERLAUBT = "nicht erlaubt";
/** Le motif du Büro quand le serveur a refusé (remplace « Vertretungsplan nicht gelesen »). */
export const VERTRETUNG_NICHT_ERLAUBT = "Vertretungsplan nicht erlaubt (nur für die Leitung)";
export const KEIN_RECHT_CODE = "42501";

export const vertretungErlaubtAn = () => { try { return schalterAn(VERTRETUNG_ERLAUBT_SCHALTER) === true; } catch { return false; } };

let VERWEIGERT = false;
const HOERER = new Set();

/** La réponse brute de vertretungRepository.planLesen (objet lu, ou { fehler, code }). Ne lève jamais. */
export function vertretungAntwortMerken(roh) {
  const neu = !!(roh && typeof roh === "object" && roh.fehler && String(roh.code == null ? "" : roh.code) === KEIN_RECHT_CODE);
  if (neu === VERWEIGERT) return;
  VERWEIGERT = neu;
  for (const f of [...HOERER]) { try { f(); } catch { /* un écran qui lève n'arrête pas les autres */ } }
}

/** Vrai seulement : clé AN ET la dernière réponse du serveur est un refus de droit. */
export const vertretungVerweigert = () => VERWEIGERT && vertretungErlaubtAn();

/** La source `name` est-elle refusée par le serveur pour ce profil ? (seul le Vertretungsplan l'est ici) */
export const quelleVerweigert = (name) => name === VERTRETUNG_QUELLE && vertretungVerweigert();

/** Le motif « non lu » du Büro (gesamtEcht.js GRUND.BUERO_NICHT_GELESEN), tel qu'il s'affiche : « Büro: <motif> ». */
export const BUERO_NICHT_GELESEN_TEXT = "Büro: Vertretungsplan nicht gelesen";
/** La ligne du Büro : telle quelle, sauf exactement « Büro: Vertretungsplan nicht gelesen » ET refus (clé AN) → « nicht erlaubt ». */
export const bueroTextFuer = (text) => (text === BUERO_NICHT_GELESEN_TEXT && vertretungVerweigert() ? `Büro: ${VERTRETUNG_NICHT_ERLAUBT}` : text);

/** Pour useSyncExternalStore : → désabonnement. */
export function vertretungHoeren(f) { if (typeof f !== "function") return () => {}; HOERER.add(f); return () => { HOERER.delete(f); }; }
export const vertretungStand = () => VERWEIGERT;

/** Bancs seulement. */
export function _vertretungLeeren() { VERWEIGERT = false; HOERER.clear(); }
