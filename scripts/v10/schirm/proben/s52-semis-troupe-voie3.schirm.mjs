// ============================================================
//  05.09.2026 — SEMIS de la troupe partagee S41-S60 (voie3), prealable a
//  S52/S53/S54. Voir _s52-54-gemeinsam-voie3.mjs pour la doctrine.
//  NE SERA PAS RENDU (troupe partagee, regle du mesureur).
// ============================================================
import { semerTroupe } from "./_s52-54-gemeinsam-voie3.mjs";

export const probe = {
  nom: "s52-semis-troupe-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md l.1596-1603 — LA TROUPE DE SEMIS (Auteur 3, S41-S60)",
  joue: semerTroupe,
};
