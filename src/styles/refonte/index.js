// REFONTE 2026-11 — la feuille de la refonte, posée EN DERNIER (après toutes les feuilles de la maison) :
// un lot par domaine, chacun dans son fichier. Branchée sur une ligne existante de qualitaet.js (178 lignes tenues).
import { REFONTE_SIDE_CSS } from "./side.js";
import { REFONTE_KOPF_CSS } from "./kopf.js";
import { REFONTE_SZENE_CSS } from "./szene.js";
export const REFONTE_CSS = REFONTE_SIDE_CSS + REFONTE_KOPF_CSS + REFONTE_SZENE_CSS;
