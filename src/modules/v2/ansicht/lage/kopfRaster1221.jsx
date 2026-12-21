// ============================================================
//  V2 · fix:v2_lage_kopf_raster_1221 (21.12.2026, hotfix demandé par le Chef sur capture de la prod ffc286162c).
//  Défaut : en haut de la Lage, la grille .v2e-top (stil.js) est « 1fr auto » au-delà de 40rem. Avec les 6 gestes
//  (Schichten prüfen, Offene Schichten, Überfällige filtern, Stornos finden, Ursache prüfen, Optionen vergleichen), la colonne
//  « auto » prend la largeur de tous les boutons sur une ligne et écrase la phrase à gauche (un mot coupé par ligne).
//  Correction : la colonne des gestes est plafonnée (fit-content 55 %) et ses boutons passent à la ligne ; la phrase garde
//  au moins le reste. STYLE SEULEMENT : aucune lecture, aucun texte, aucune donnée.
//  AUS : null → la Lage rend exactement le même texte qu'avant (octet).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const LAGE_KOPF_RASTER = "fix:v2_lage_kopf_raster_1221";
export const kopfRasterAn = () => { try { return schalterAn(LAGE_KOPF_RASTER) === true; } catch { return false; } };
export const KOPF_RASTER_CSS = "@container v2e (min-width:40rem){.v2e-top{grid-template-columns:minmax(0,1fr) fit-content(55%)}.v2e-top>.v2e-reihe{justify-content:flex-end}}";
export const kopfRasterDazu = () => (kopfRasterAn() ? <style data-v2l-kopfraster="">{KOPF_RASTER_CSS}</style> : null);
