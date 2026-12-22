// C2-KONZEPT-RESTE P9 · 22.12.2026 — l'exercice de panne sous « Hände » et « Umsetzung » (registre host/innenPied1221.js). Clé planspiel:uebung_panne_1222.
import { uebungPanneAn, UEBUNG_ORTE } from "../uebungPanneOrt1222.js";
export const rang = 6;
export const passt = (id) => (UEBUNG_ORTE.includes(String(id == null ? "" : id).trim()) ? {} : null);
export const an = (k) => (k ? uebungPanneAn(k) : uebungPanneAn());
export const laden = () => import("../UebungPanne1222.jsx").then((m) => m.UebungPanne);
/** Le profil de la ville : ses droits décident ce qui se joue. */
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null });
