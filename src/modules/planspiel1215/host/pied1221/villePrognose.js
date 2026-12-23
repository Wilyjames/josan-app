// C4-PROGNOSE · 22.12.2026 (compte 4) — la maison « Vorausschau » (registre host/innenPied1221.js). Clé planspiel:ville_prognose_1222.
import { PROGNOSE_ORT, villePrognoseAn } from "../plan1222/ville-prognose/schalter.js";
export const rang = -5;
/** Au-dessus de l'intérieur d'hier, qui reste entier. */
export const oben = () => true;
export const passt = (id) => (id != null && String(id).trim() === PROGNOSE_ORT ? {} : null);
export const an = (k) => (k ? villePrognoseAn(k) : villePrognoseAn());
export const laden = () => import("../plan1222/ville-prognose/Vorausschau.jsx").then((m) => m.Vorausschau);
export const dazu = (app) => ({ app: app || null, profil: String((app && (app._profil || app.profil)) || "") });
