// ============================================================
//  HOTFIX 21.12.2026 (Chef, captures téléphone, compte GF : « C'est normal ? ») — clé fix:planspiel_flux_lesen_1221, AUS.
//  Les flux de la ville (host/fluss1221.js, PL_APP.fluss) lisaient PL_APP._q, que appDaten.jsx ne pose qu'à la TOUTE FIN de
//  appDatenLaden (après Baustellen, le journal, le chunk de la fiche…). Tant que cette fin n'est pas atteinte — lecture lente
//  sur téléphone, ou une étape d'après qui échoue — la ville tourne et la légende dit « nicht gelesen » partout, alors que
//  les sources (Drähte, Netz-Verlauf) sont déjà lues.
//  AN :
//   · la lecture des sources (le même `laden`, mêmes arguments, aucune lecture de plus) dépose son résultat, dès qu'il
//     arrive, sur PL_APP._flussQ (NON énumérable : Object.keys(PL_APP) inchangé) ; l'accesseur `fluss` le lit quand
//     PL_APP._q n'est pas (encore) là ;
//   · PL_APP.fluss.stand = { fix: true, gelesen } : gelesen = false tant que la lecture court → la ville écrit
//     « wird gelesen … » ; « nicht gelesen » seulement si la lecture est finie et que la source a vraiment échoué ;
//   · la ville (p3-karte.js) range la légende dans le tiroir du bas « Zeichen » (plus aucun panneau flottant en haut).
//  AUS (clé absente ou ≠ "an") : spaet.js appelle exactement comme hier (flussAnlegen(app), puis appDatenLaden).
//  Rien n'est écrit, aucune lecture neuve, Lohn jamais (fluss1221.js inchangé sur ce point).
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";

export const FIX_FLUSS_LESEN_SCHALTER = "fix:planspiel_flux_lesen_1221";

/** La clé, lue dans la carte read_from déjà chargée (lecture locale, synchrone). */
export function flussLesenAn(karte = readFromKarte) {
  try { const k = karte(); const v = k && typeof k === "object" ? k[FIX_FLUSS_LESEN_SCHALTER] : null; return v === "an" || v === "ein"; } catch { return false; }
}

const ablegen = (app, q) => { try { Object.defineProperty(app, "_flussQ", { value: q, enumerable: false, configurable: true, writable: true }); } catch { /* objet gelé : rien */ } };

/**
 * Le `laden` de l'hôte, enveloppé : même appel, même résultat ; le résultat est en plus déposé sur app._flussQ dès qu'il
 * arrive ({} si la lecture a échoué : lecture finie, sources pas lues). Les propriétés du `laden` (voll, filPorten…) sont
 * gardées.
 */
export function flussLadenUm(app, laden) {
  if (typeof laden !== "function") return laden;
  const um = (...a) => Promise.resolve().then(() => laden(...a)).then((q) => { ablegen(app, q && typeof q === "object" ? q : {}); return q; }, (e) => { ablegen(app, {}); throw e; });
  return Object.assign(um, laden);
}

/** spaet.js, clé AN : l'accesseur `fluss` en mode correctif ; _flussQ = null tant que la première lecture court. */
export function flussAnlegenFix(app, anlegen) {
  if (app && typeof app === "object" && !Object.prototype.hasOwnProperty.call(app, "_flussQ")) ablegen(app, null);
  return anlegen(app, undefined, { fix: true });
}
