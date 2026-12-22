// C2-PS-KONZEPT-KRISE P1 · 21.12.2026 — le pied du lieu « Störungen » (registre host/innenPied1221.js). Clé planspiel:konzept_krise_1221.
import { konzeptKriseAn, KRISE_ORT } from "../konzeptKrise1221.js";
import { innenZurStadt } from "../innenZurStadt.js";
export const passt = (id) => (id != null && String(id).trim() === KRISE_ORT ? { ort: KRISE_ORT } : null);
export const an = (k) => (k ? konzeptKriseAn(k) : konzeptKriseAn());
export const laden = () => import("../KonzeptKrise1221.jsx").then((m) => m.KonzeptKrise);
/** « Auf der Karte zeigen » : ferme l'intérieur comme son bouton « Stadt » ; rien d'autre. */
export const dazu = (app) => ({ zurStadt: () => innenZurStadt(app) });
