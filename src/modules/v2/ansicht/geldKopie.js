// ============================================================
//  V2 · ÉCRANS · geldKopie.js — RECETTE VISUELLE 19.12, décision (b) de la coordination : la règle Geld
//  (fix:v2_geld_sicht_1218, concept 16.5) vaut AUSSI pour la copie, même si les montants sont inventés.
//  Hors GELD_PROFILE (anschluss/sicht.js), le Vergleich et la Krise sur copie ne montrent aucun € : le montant devient
//  « Betrag nicht freigegeben » (jamais « nicht gemessen » : il est mesuré, il n'est pas montré).
//  Clé AUS ou profil Geld : l'entrée elle-même, même référence (à l'octet). PUR sauf la lecture de la clé et du profil
//  courant (injectables par `L`).
// ============================================================
import { aktuellerLeser, darfGeld, v2GeldSichtAn } from "../anschluss/sicht.js";

export const NICHT_FREIGEGEBEN = "Betrag nicht freigegeben";
const BETRAG = /[+−-]?\d[\d.,]*\s?(€|eur(?!\p{L}))/giu;

/** Les montants sont-ils cachés pour ce profil ? (clé AN et profil hors Geld ; sans profil : cachés). */
export function geldGesperrt(L) {
  if (!v2GeldSichtAn()) return false;
  try { return !darfGeld(L === undefined ? aktuellerLeser() : L); } catch { return true; }
}

const flach = (o) => o && typeof o === "object" && (Object.getPrototypeOf(o) === Object.prototype || Object.getPrototypeOf(o) === null);
/** Toutes les chaînes, sans montant (objets simples et tableaux seulement). */
export function ohneBetragTief(x) {
  if (typeof x === "string") return x.replace(BETRAG, NICHT_FREIGEGEBEN);
  if (Array.isArray(x)) return x.map(ohneBetragTief);
  if (flach(x)) return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ohneBetragTief(v)]));
  return x;
}

/** Une variante (vergleich.js varianteRechnen) sans montant : le Posten et le Gesamt mesurés disent « nicht freigegeben ». */
const variante = (v) => (!v ? v : {
  ...v,
  kosten: Array.isArray(v.kosten) ? v.kosten.map((k) => ({ ...k, betrag: k.betrag ? NICHT_FREIGEGEBEN : k.betrag })) : v.kosten,
  total: v.total && v.total.gemessen ? { ...v.total, text: NICHT_FREIGEGEBEN } : v.total,
});

/** Le Vergleich sur copie (vergleichRechnen) pour ce profil. */
export function vergleichKopie(r, L) {
  if (!r || !geldGesperrt(L)) return r;
  return ohneBetragTief({ ...r, varianten: (r.varianten || []).map(variante) });
}

/** La Krise sur copie (kriseBild) pour ce profil. */
export function kriseKopie(k, L) {
  if (!k || !geldGesperrt(L)) return k;
  return ohneBetragTief({ ...k, plan: variante(k.plan) });
}
