// C2-PS-KONZEPT-KRISE P3 · 21.12.2026 — le pied du lieu « Der Zwilling » (registre host/innenPied1221.js). Clé planspiel:konzept_inverse_1221.
import { konzeptInverseAn, INVERSE_ORT } from "../konzeptInverse1221.js";
import { innenZurStadt } from "../innenZurStadt.js";
export const passt = (id) => (id != null && String(id).trim() === INVERSE_ORT ? { ort: INVERSE_ORT } : null);
export const an = (k) => (k ? konzeptInverseAn(k) : konzeptInverseAn());
export const laden = () => import("../KonzeptInverse1221.jsx").then((m) => m.KonzeptInverse);
/** « Auf der Karte zeigen » : ferme l'intérieur comme son bouton « Stadt » ; rien d'autre. */
export const dazu = (app) => ({ zurStadt: () => innenZurStadt(app) });
