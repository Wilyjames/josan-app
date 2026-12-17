// ============================================================
//  Z1 · ÉTAPE 5b (13.12.2026) — LE STAND DU ZWILLING SUR CET ÉCRAN, partagé (clé zwilling:modul_band_1213).
//
//  La bande (ZwillingModulBand) reçoit déjà de la coque le profil, l'écran et le monde mesuré. Elle les DÉPOSE ici, et
//  rien d'autre ne les recalcule :
//   · l'aperçu d'impact d'un formulaire lit le monde d'ici (aucun prop de plus à travers App.jsx) ;
//   · raccordement 7 (une seule voix) : le tiroir du Josan-Knopf lit l'état de la bande d'ici — même état, même tri,
//     aucune seconde bande calculée à part.
//  AUS : la bande ne rend rien et ne dépose rien ; le stand reste null et les lecteurs ne rendent rien.
// ============================================================
import { useSyncExternalStore } from "react"; import { zwillingSchnell1216An } from "../perfVitesse1216.js";   // C22 : FIX-VITESSE 1216 dit ici (ZwillingModulBand.jsx reste à l'octet, gardes 1215)

let stand = null; let loeschen1216 = false;   // C22 : effacement différé d'une microtâche sous perf:zwilling_schnell_1216
const hoerer = new Set();

/** Dépose le stand ({ profil, view, welt, band }) ; null l'efface. */
export function zwillingMelden(x) {
  const b = x && typeof x === "object" ? x : null; if (zwillingSchnell1216An()) { if (!b) { if (!loeschen1216) { loeschen1216 = true; queueMicrotask(() => { if (loeschen1216) { loeschen1216 = false; setzen1216(null); } }); } return; } loeschen1216 = false; if (!gleich1216(stand, b)) setzen1216(b); return; } setzen1216(b);   // C22 (perf:zwilling_schnell_1216 AN, ce que C3 faisait dans la bande) : l'effacement du nettoyage attend une microtâche ; le dépôt qui suit l'annule (un réveil au lieu de deux), un dépôt identique ne réveille personne ; la bande partie, il efface. AUS : comme hier.
} function setzen1216(b) { stand = b; for (const f of [...hoerer]) { try { f(); } catch { /* un lecteur ne casse pas les autres */ } } }
const gleich1216 = (a, b) => !!(a && b && Object.keys(a).length === Object.keys(b).length && Object.keys(b).every((k) => a[k] === b[k]));
/** FIX-VITESSE 1216 (perf:zwilling_schnell_1216) : dépose seulement si un champ a changé (par référence) — un dépôt identique ne
 *  réveille aucun lecteur (l'aperçu d'impact de chaque case du Wochenplan en est un). */
export function zwillingMeldenWennNeu(x) {
  const a = stand, b = x && typeof x === "object" ? x : null;
  if (a && b && Object.keys(a).length === Object.keys(b).length && Object.keys(b).every((k) => a[k] === b[k])) return false;
  loeschen1216 = false; setzen1216(b);
  return true;
}
export const zwillingStandJetzt = () => stand;
function abonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
/** Le stand courant, relu à chaque dépôt. */
export function useZwillingStand() {
  return useSyncExternalStore(abonnieren, zwillingStandJetzt, zwillingStandJetzt);
}
