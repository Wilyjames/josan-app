// ============================================================
//  NM · NACHTRAG-PREMIUM-1213 (Z1, 14.12.2026) — la clé du rendu « premium » du module Projekte › Nachtrag-Modell
//  (onglet Los : tableau des positions sans ascenseur interne ni en-tête qui chevauche, tuiles KPI compactes, méta lisible ;
//  formulaire « Leistungsnachweis erfassen » avec en-têtes de colonnes). Mise en page SEULE : aucun calcul ne change.
//  Clé : read_from["projekte:nachtrag_premium_1213"] = "an". AUS (absente ou autre valeur) = l'écran d'hier à l'octet.
//  Fiche : docs/schalter/projekte-nachtrag-premium-1213.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const NACHTRAG_PREMIUM_SCHALTER = "projekte:nachtrag_premium_1213";
export const nachtragPremiumAn = () => { try { return schalterAn(NACHTRAG_PREMIUM_SCHALTER) === true; } catch { return false; } };
