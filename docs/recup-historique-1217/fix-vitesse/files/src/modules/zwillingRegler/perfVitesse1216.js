// ============================================================
//  FIX-VITESSE 1216 (audit 3 D2, point 7) — « Mein digitaler Zwilling » au téléphone, ≈ 2,5 s.
//  Clé client `perf:zwilling_schnell_1216`. Seul « an » allume ; toute erreur = AUS : le code d'hier, au caractère près.
//  AN : les MÊMES chiffres, moins de calcul et moins de lectures :
//   · Leitstand (leitstand/Leitstand.jsx, premium/LeitstandPremium.jsx) : les pertes du maillon ouvert mémoïsées
//     (verlusteJeGlied ne tourne plus à chaque frappe dans « Neues Soll ») ;
//   · Was wäre wenn? (etape5/WasWaerePanel.jsx) : la simulation mémoïsée sur ses entrées (plus de copie profonde de la
//     semaine à chaque rendu) ;
//   · la bande (etape5/ZwillingModulBand.jsx) : le stand n'est plus effacé puis redéposé à chaque changement (deux
//     réveils de tous les lecteurs, dont l'aperçu d'impact de chaque case du Wochenplan) ; un dépôt identique ne réveille
//     personne ;
//   · les lectures du Leitstand (leitstand/laden.js, useLeitstandDaten, 8 appelants) : gardées ZEIT_MS par jour et
//     profil ; un geste `neu()` relit et remplace. Aucune formule, aucun seuil, aucune lecture en plus.
//  Fiche : docs/schalter/perf-zwilling-schnell-1216.md · Bancs : src/__tests__/fix-vitesse-1216/
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZWILLING_SCHNELL_1216 = "perf:zwilling_schnell_1216";
export const zwillingSchnell1216An = () => { try { return schalterAn(ZWILLING_SCHNELL_1216) === true; } catch { return false; } };

/** Durée de garde des lectures du Leitstand (90 s : dans la fourchette 60–120 s de l'audit). */
export const ZEIT_MS = 90 * 1000;
const GARDE = new Map();   // schluessel → { am, wert }

/** Le résultat gardé de `schluessel` s'il a moins de ZEIT_MS, sinon `f()` (gardé s'il réussit). `frisch` : relire. */
export async function zeitGarde(schluessel, f, { frisch = false, jetzt = () => Date.now() } = {}) {
  const g = GARDE.get(schluessel);
  if (!frisch && g && jetzt() - g.am < ZEIT_MS) return g.wert;
  const wert = await f();
  GARDE.set(schluessel, { am: jetzt(), wert });
  return wert;
}
/** Bancs : tout oublier. */
export const zeitGardeLeeren = () => GARDE.clear();
