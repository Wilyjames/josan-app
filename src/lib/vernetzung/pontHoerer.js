// ============================================================
//  LOT 56 (18.12.2026, B) — LE PONT, sa partie toujours chargée (petite, sans dépendance) : l'oreille.
//  Clé vernetzung:pont_1218 (+ concept:vernetzung_1217 et vernetzung:ereignis_1217). Clé AUS : pont.js n'est jamais chargé,
//  l'oreille est vide, pontGemeldet ne fait rien — l'app est la même.
//  · pontGemeldet(art, name, args, ergebnis, vonZwilling) : un point de passage (Verlauf, RPC, dépôt) dit qu'un écrivain a
//    réussi. Rien si l'oreille est vide, rien si c'est le Zwilling qui agit (sa fin est déjà signalée par ablaufEndeMelden).
//  · alsZwilling(f) : ausfuehren.js marque ce que le Zwilling fait lui-même ; zwillingAm() se lit AU MOMENT DE L'APPEL.
//  · pontKarteGekommen(karte) : appelé par leser.js à chaque carte ; installe le pont (import de pont.js) au passage à AN,
//    vide l'oreille au passage à AUS (les enveloppes posées restent, muettes) et la rend au retour à AN.
// ============================================================
export const PONT_SCHALTER = "vernetzung:pont_1218";
let hoerer = null;
let gemerkt = null;   // l'oreille posée par l'installation, gardée quand la clé repasse AUS (rendue au retour à AN)
let zwilling = 0;
let installiert = null;

export const pontHoererSetzen = (f) => { hoerer = typeof f === "function" ? f : null; if (hoerer) gemerkt = hoerer; };
export const pontHoert = () => hoerer !== null;
export const zwillingAm = () => zwilling > 0;
/** Ce que le Zwilling fait lui-même ne repasse pas par le pont. */
export async function alsZwilling(f) { zwilling += 1; try { return await f(); } finally { zwilling -= 1; } }
/** Un écrivain du pont a réussi. Jamais d'exception. */
export function pontGemeldet(art, name, args, ergebnis, vonZwilling = zwillingAm()) {
  if (!hoerer || vonZwilling) return;
  try { Promise.resolve(hoerer(art, name, args, ergebnis)).catch(() => {}); } catch { /* le geste humain ne casse jamais */ }
}
/** LOT 57 : un module dit lui-même « cet Ablauf vient de finir » (quand sa fin est une fonction exportée, qu'on ne peut pas
 *  envelopper du dehors). Clé AUS : rien. */
export const pontEnde = (ablauf, ref = null, objekt = null) => pontGemeldet("ende", ablauf, { ref, objekt });
const an = (k) => !!k && typeof k === "object" && k["concept:vernetzung_1217"] === "an" && k["vernetzung:ereignis_1217"] === "an" && k[PONT_SCHALTER] === "an";
/** leser.js · à chaque carte. Hors navigateur (bancs) : `laden` explicite seulement. */
export function pontKarteGekommen(karte, laden = null) {
  if (!an(karte)) { hoerer = null; return null; }
  if (hoerer) return null;
  if (gemerkt) { hoerer = gemerkt; return null; }   // déjà installé : l'oreille revient, rien n'est rechargé
  if (!laden && typeof window === "undefined") return null;
  if (!installiert) installiert = (laden || (() => import("./pont.js").then((m) => m.pontInstallieren())))();
  return Promise.resolve(installiert).catch(() => { installiert = null; });
}
/** Bancs : remise à zéro. */
export function _bancPontLeeren() { hoerer = null; gemerkt = null; zwilling = 0; installiert = null; }
