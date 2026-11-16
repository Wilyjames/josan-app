// ============================================================
//  HF9 (16.11.2026, DIAG) — L'ÉCRAN « LEISTUNGSNACHWEISE » (LN-ZENTRALE) PREMIUM.
//  Propriétaire, 22:24 Berlin : « rends le format plus premium ».
//  INTERRUPTEUR : read_from["ui:ln_zentrale_premium"] = "an" ; absent, autre
//  valeur ou carte illisible : AUS, l'écran du gel à l'octet.
//  AN : un attribut `data-lnp` sur la section (LnSec) et la racine de
//  LnZentrale ; la feuille lnZentralePremium.css ne s'applique que sous lui.
//  Le paragraphe d'aide se replie derrière « Mehr » (entier une fois ouvert) ;
//  les emojis des menus et de la ligne deviennent les icônes de la maison
//  (secIkone). Aucun texte ni ordre changé.
//  Banc : src/__tests__/hf9/hf9-ln-zentrale-premium.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_ZENTRALE_PREMIUM = "ui:ln_zentrale_premium";
export function lnZentralePremiumAn() { try { return schalterAn(LN_ZENTRALE_PREMIUM) === true; } catch { return false; } }
/** Les attributs de la racine : {} sous AUS. */
export function lnPremiumAttribute() { return lnZentralePremiumAn() ? { "data-lnp": "" } : {}; }
