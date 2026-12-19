// ============================================================
//  V2 · K-R48 (compte 3, 19.12.2026) · bestandTor.js — LA PORTE DU STOCK COMMUN. Clé `concept:v2_bestand_gemeinsam_1219`,
//  livrée AUS (Empfehlung: an). AUS, absente, illisible ou toute valeur ≠ « an » : chaque entrée rend `null`, rien n'est
//  calculé. Fiche : docs/schalter/concept-v2-bestand-gemeinsam-1219.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { bestandGemeinsam, wiederverwendung } from "./bestandGemeinsam.js";

export const V2_BESTAND_GEMEINSAM_1219 = "concept:v2_bestand_gemeinsam_1219";
export const bestandGemeinsamAn = () => { try { return schalterAn(V2_BESTAND_GEMEINSAM_1219) === true; } catch { return false; } };

const tor = (f) => (...a) => (bestandGemeinsamAn() ? f(...a) : null);
export const bestand = tor(bestandGemeinsam);
export const wiederverwenden = tor(wiederverwendung);
