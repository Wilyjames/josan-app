// Clé stammdaten:wie_vorher_1224 (AUS par défaut) — Stammdaten comme le 22.12. ; voir StammUnten.jsx et la fiche.
import { schalterAn } from "../../lib/schalterKarte.js";
export const STAMM_WIE_VORHER = "stammdaten:wie_vorher_1224";
export const stammWieVorherAn = () => { try { return schalterAn(STAMM_WIE_VORHER) === true; } catch { return false; } };
