// ============================================================
//  fix:v2_lage_schnell2_1220 (AUS par défaut) — n°130, 2e lot : couper la cascade de recalculs de la Lage.
//  App.jsx (épinglé) reconstruit `lage` à CHAQUE rendu (lageFuer(…, { jetzt: new Date() … })) : `lage.kompass` et
//  `lage.regelkreisLesen` sont des objets neufs à chaque fois, même quand leur contenu n'a pas changé. Les useMemo des
//  enfants (ProfilZieleVoll, ZwillingAccueil…) les ont en dépendances et recalculent tout, ~60 fois au chargement.
//  AN : useStabil rend l'objet PRÉCÉDENT tant que le nouveau lui est égal en profondeur (fonctions, Map, Set et objets
//  non simples comparés par identité ; au-delà d'un budget de nœuds : « différent », donc jamais de faux « égal »).
//  Mêmes valeurs → mêmes rendus : seul le nombre de recalculs baisse. AUS : la valeur reçue, telle quelle.
// ============================================================
import { useRef } from "react";
import { schalterAn } from "../../lib/schalterKarte.js";

export const LAGE_SCHNELL2_SCHALTER = "fix:v2_lage_schnell2_1220";
export const lageSchnell2An = (an = schalterAn) => { try { return an(LAGE_SCHNELL2_SCHALTER) === true; } catch { return false; } };

const BUDGET = 50000;
const istSchlicht = (v) => { const p = Object.getPrototypeOf(v); return p === Object.prototype || p === null; };

/** Égalité profonde prudente : vrai seulement si a et b sont sûrement interchangeables pour un lecteur pur. */
export function gleichTief(a, b) {
  let rest = BUDGET;
  const gleich = (x, y) => {
    if (Object.is(x, y)) return true;
    if (--rest < 0) return false;
    if (typeof x !== "object" || typeof y !== "object" || x === null || y === null) return false;
    if (Array.isArray(x)) {
      if (!Array.isArray(y) || x.length !== y.length) return false;
      for (let i = 0; i < x.length; i++) if (!gleich(x[i], y[i])) return false;
      return true;
    }
    if (Array.isArray(y)) return false;
    if (x instanceof Date || y instanceof Date) return x instanceof Date && y instanceof Date && x.getTime() === y.getTime();
    if (!istSchlicht(x) || !istSchlicht(y)) return false;   // Map, Set, classes : seulement le même objet
    const kx = Object.keys(x), ky = Object.keys(y);
    if (kx.length !== ky.length) return false;
    for (const k of kx) if (!Object.prototype.hasOwnProperty.call(y, k) || !gleich(x[k], y[k])) return false;
    return true;
  };
  try { return gleich(a, b); } catch { return false; }
}

/** AN : la référence précédente tant que la valeur lui est égale en profondeur ; AUS : `wert` tel quel. */
export function useStabil(wert, an = lageSchnell2An) {
  return stabilNehmen(useRef(wert), wert, an);
}

/** Le pas de useStabil sur une boîte { current } (bancs : sans React). */
export function stabilNehmen(ref, wert, an = lageSchnell2An) {
  if (!an()) { ref.current = wert; return wert; }
  if (ref.current !== wert && !gleichTief(ref.current, wert)) ref.current = wert;
  return ref.current;
}
