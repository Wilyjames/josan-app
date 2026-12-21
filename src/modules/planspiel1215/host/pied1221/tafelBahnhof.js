// L2 P-V2-TAFEL-BAHNHOF · 21.12.2026 (C3) — le pied des gares 2…7 (registre host/innenPied1221.js). Clé planspiel:v2_tafel_bahnhof_1221.
import { tafelBahnhofAn, bahnhofNr } from "../tafelBahnhof1221.js";
export const passt = (id) => { const nr = bahnhofNr(id); return nr ? { nr } : null; };
export const an = (k) => (k ? tafelBahnhofAn(k) : tafelBahnhofAn());
export const laden = () => import("../TafelBahnhof1221.jsx").then((m) => m.TafelBahnhof);
/** Le Verlauf de la chaîne DÉJÀ lu par le Planspiel (leitstand.historie) ; pas lu → null (« nicht gelesen »). */
export const dazu = (app) => { const d = app && app._q && app._q.leitstand; return { historie: d && d.historie && Array.isArray(d.historie.zeilen) ? d.historie.zeilen : null }; };
