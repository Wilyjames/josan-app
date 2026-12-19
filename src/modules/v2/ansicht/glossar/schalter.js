// ============================================================
//  V2 · GLOSSAR (plan 1217, correction A30, 19.12.2026) — la clé qui affiche le glossaire du concept 19.2
//  (zeit/glossar.js GLOSSAR) : concept:v2_glossar_1219, AUS par défaut. Sans carte, carte illisible, toute autre valeur
//  que « an » : éteinte → glossarDazu() rend null, la Lage complète est identique (aucun nœud).
//  Fiche : docs/schalter/concept-v2-glossar-1219.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const GLOSSAR_SCHALTER = "concept:v2_glossar_1219";
export const glossarAn = (karte = schalterAn) => { try { return karte(GLOSSAR_SCHALTER) === true; } catch { return false; } };
