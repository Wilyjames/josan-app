// ============================================================
//  V2 · MODELL (compte 2, fenêtre C2-MODELL, 19.12.2026) — la clé des niveaux du modèle (5.1), des cinq raisons (3.2) et du
//  schéma « Warum? » côté moteur (5.2) : concept:v2_modell_ebenen_1219, livrée AUS. Les moteurs (modell/ebenen.js,
//  modell/fuenfGruende.js, dossier/warumSchema.js) sont PURS et ne lisent aucune clé ; aucun hôte ne les appelle aujourd'hui.
//  Clé AUS (ou absente, ou autre chose que « an ») → personne ne les appelle : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-modell-ebenen-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MODELL_EBENEN = "concept:v2_modell_ebenen_1219";
export const v2ModellEbenenAn = () => { try { return schalterAn(V2_MODELL_EBENEN) === true; } catch { return false; } };
