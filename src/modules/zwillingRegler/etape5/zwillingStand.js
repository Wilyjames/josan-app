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
import { useSyncExternalStore } from "react";

let stand = null;
const hoerer = new Set();

/** Dépose le stand ({ profil, view, welt, band }) ; null l'efface. */
export function zwillingMelden(x) {
  stand = x && typeof x === "object" ? x : null;
  for (const f of [...hoerer]) { try { f(); } catch { /* un lecteur ne casse pas les autres */ } }
}
export const zwillingStandJetzt = () => stand;
function abonnieren(f) { hoerer.add(f); return () => { hoerer.delete(f); }; }
/** Le stand courant, relu à chaque dépôt. */
export function useZwillingStand() {
  return useSyncExternalStore(abonnieren, zwillingStandJetzt, zwillingStandJetzt);
}
