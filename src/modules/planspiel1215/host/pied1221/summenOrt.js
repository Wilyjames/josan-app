// C2-KONZEPT-RESTE P11 · 22.12.2026 — les sous-totaux dans Kraftstoff et Finanzen (registre host/innenPied1221.js). Clé planspiel:summen_1222.
import { summenAn, summenTeil } from "../summenOrt1222.js";
export const rang = 6;
export const passt = (id) => { const teil = summenTeil(id); return teil ? { teil } : null; };
export const an = (k) => (k ? summenAn(k) : summenAn());
export const laden = () => import("../SummenOrt1222.jsx").then((m) => m.SummenOrt);
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null });
