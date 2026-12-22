// COMPTE 4 · K9 · 22.12.2026 — la sûreté des chiffres sous l'intérieur des gares et des conditions (registre host/innenPied1221.js). Clé planspiel:ville_chiffres_1222.
import { villeChiffresAn } from "../plan1222/ville-chiffres/schalter.js";
export const rang = -2;   // la valeur et sa sûreté d'abord
export const passt = (id) => (/^(g[1-7]|bed\.(person_regel|einweisung|fahrzeug|fahrt|unterkunft|material|kraftstoff|system))$/.test(String(id || "")) ? { ort: String(id) } : null);
export const an = (k) => (k ? villeChiffresAn(k) : villeChiffresAn());
export const laden = () => import("../plan1222/ville-chiffres/Fuss.jsx").then((m) => m.Fuss);
