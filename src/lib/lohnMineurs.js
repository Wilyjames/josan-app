// ============================================================
//  13.11.2026 · D1 LOHN-MINEURS (train 39, reprise du lot accepté 14af4c53c,
//  coord/lohn-mineurs, 07.11). Chaque correctif de paie du lot est ÉTEINT
//  derrière sa clé `app_config.read_from` ; valeur « an » = allumé. Absent,
//  autre valeur, carte illisible : AUS — la paie d'aujourd'hui, au caractère
//  près. Lu À CHAQUE CALCUL (carte relue toutes les 5 min), pas de variable de
//  build. Fiches : docs/schalter/lohn-<clé>.md. Bascule : A seul, après preuve.
//  Bancs : `lohnMineurSetzen(clé, true|false)` force, `(clé, null)` rend la carte.
//  Lecture paresseuse (fonction) : sûre pendant un import circulaire.
// ============================================================
import { schalterAn } from "./schalterKarte.js";   // 14.11 (M4 03:33Z pt 3) : src/lib reste pur — la carte entre par le lecteur que l'app pose (backendFlag → schalterLeserSetzen, T40), jamais par un import de backendFlag

export const LOHN_MINEURS = Object.freeze({
  WARTEZEIT_KRANK: "lohn:wartezeit_krank_baustelle",   // EFZG § 3 Abs. 3 aussi pour le Krank du chantier
  BUERO_FIXGEHALT: "lohn:buero_fixgehalt_unbezahlt",   // m2/m3/m12 + C.aud n°4/n°5 (Feiertag dans un Unbezahlt)
  UEZ_JE_TAG: "lohn:uez_je_tag",                       // m6 + C.aud n°2 · ÜZ 25 % par jour civil
  GRUNDLOHN_JE_SATZ: "lohn:grundlohn_je_satz",         // m11 + C.aud n°1 · une ligne Grundlohn par taux
  VERTRAG_VERLAUF: "lohn:vertrag_verlauf_nachtrag",    // vertragVerlauf reconstruit du journal
  GLOCKEN_NUR_LOHN: "lohn:glocken_nur_lohn",           // m8 · cloches de paie au seul profil Lohn (+ master)
  PRUEF_MINEURS: "lohn:pruefassistent_mineurs",        // S3 chevauchement signalé au Prüfassistent
});

const forciert = new Map();   // clé → true/false, posé par un banc

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function lohnMineurAn(schluessel) {
  if (forciert.has(schluessel)) return forciert.get(schluessel);
  try { return schalterAn(schluessel) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function lohnMineurSetzen(schluessel, an) {
  if (an == null) forciert.delete(schluessel); else forciert.set(schluessel, !!an);
}
/** Banc seulement : toutes les clés du lot à la fois. */
export function lohnMineureAlleSetzen(an) {
  for (const k of Object.values(LOHN_MINEURS)) lohnMineurSetzen(k, an);
}
