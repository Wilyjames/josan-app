// ============================================================
//  V2 · ANSCHLUSS · lesung.js (compte 3, K-R3 suite) — L'HEURE DE LA DERNIÈRE LECTURE RÉUSSIE, par champ du relais, et le
//  résultat du dernier essai. Voisin d'appStand.js (qui n'horodate que les NOUVELLES références) : une relecture qui rend
//  les mêmes données remet ici l'heure de lecture à jour (MAXALTER.md point 2).
//  Rempli par zusatz.js (ligne existante complétée) à la fin de chaque lecture dédiée ; lu par QuellenZeitVoll.jsx.
//  Clé concept:v2_quellen_zeit_voll_1219 AUS : `lesungMelden` ne fait RIEN (aucun état, rien d'affiché).
//  Réussie = au moins un champ lu (non null) ; échouée = rejet, ou aucun champ lu. Un champ non lu garde sa dernière heure.
//  PUR (aucun import hors du lot sauf la lecture des clés), aucune écriture, aucun réseau.
// ============================================================
import { quellenZeitVollAn } from "./quellenZeitVoll.js";

let ZEITEN = Object.freeze({});
let ERGEBNIS = null;   // { ok: bool, um: minute }
const uhr = () => Math.floor(Date.now() / 60000);

/** `teil` = le résultat de zusatzLesen (ou null : échec). Clé AUS → rien (false). */
export function lesungMelden(teil, { an = quellenZeitVollAn, jetzt = uhr } = {}) {
  try {
    if (!an()) return false;
    const t = jetzt();
    const gelesen = teil && typeof teil === "object" ? Object.keys(teil).filter((k) => teil[k] != null) : [];
    if (gelesen.length) ZEITEN = Object.freeze({ ...ZEITEN, ...Object.fromEntries(gelesen.map((k) => [k, t])) });
    ERGEBNIS = Object.freeze({ ok: gelesen.length > 0, um: t });
    return true;
  } catch { return false; }
}

/** { [feld]: minute } des dernières lectures réussies (même objet tant que rien ne change). */
export const lesungZeiten = () => ZEITEN;
/** Le dernier essai : { ok, um } ou null (aucun). */
export const lesungErgebnis = () => ERGEBNIS;

/** Par champ, l'heure la plus récente des deux (réception d'une référence, lecture réussie). */
export function zeitenVereinen(a = {}, b = {}) {
  const z = { ...(a || {}) };
  for (const [k, v] of Object.entries(b || {})) if (Number.isInteger(v) && (!Number.isInteger(z[k]) || v > z[k])) z[k] = v;
  return z;
}

/** Bancs seulement. */
export function _lesungLeeren() { ZEITEN = Object.freeze({}); ERGEBNIS = null; }
