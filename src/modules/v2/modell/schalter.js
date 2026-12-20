// ============================================================
//  V2 · MODELL (fenêtre V2, Lot F, 18.12.2026) — la clé du modèle complété : concept:v2_modell_1218, livrée AUS.
//  Les moteurs de modell/ sont PURS et ne lisent aucune clé ; un lecteur ou un écran qui voudra s'en servir passe par
//  v2ModellAn(). Clé AUS (ou absente, ou autre chose que « an ») → personne ne les appelle : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-modell-1218.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MODELL = "concept:v2_modell_1218";
export const v2ModellAn = () => { try { return schalterAn(V2_MODELL) === true; } catch { return false; } };

/**
 * Le modèle lu pour gesamtPruefen, clé AN seulement (anschluss/echt.js). AUCUN lecteur réel n'existe aujourd'hui pour la
 * nature de la demande, la Projektzuordnung par Schicht, les positions LV ni leurs appels : chaque champ vaut null =
 * « nicht gelesen » (le verdict ne peut donc pas être « bereit » sur le domaine projekt). Jamais de valeur par défaut.
 */
export const modellLesung = ({ von = null } = {}) => ({ auftraege: null, zuordnung: null, positionen: null, abgerufen: null, regeln: null, tag: von || null });

// LOT 21 (compte 3, 20.12.2026) · concept 7.6 — la priorité contractuelle par poste : concept:v2_vertrag_prioritaet_1220, AUS.
// Fiche docs/schalter/concept-v2-vertrag-prioritaet-1220.md. AUS (absente, ou autre chose que « an ») : null, rien n'est calculé.
export const V2_VERTRAG_PRIORITAET = "concept:v2_vertrag_prioritaet_1220";
export const vertragPrioritaetAn = () => { try { return schalterAn(V2_VERTRAG_PRIORITAET) === true; } catch { return false; } };
