// C2-PLAN-WIRTSCHAFT M.7 · 22.12.2026 — le pied des lieux Finanzen, Projekte et de chaque Baustelle (registre host/innenPied1221.js).
// Clé planspiel:wirtschaft_1222.
import { wirtschaftAn, wirtschaftOrt, wirtschaftProps } from "../wirtschaft1222.js";
export const passt = (id) => { const o = wirtschaftOrt(id); return o ? { ortInfo: o } : null; };
export const an = (k) => (k ? wirtschaftAn(k) : wirtschaftAn());
export const laden = () => import("../Wirtschaft1222.jsx").then((m) => m.WirtschaftPied);
/** Le profil de la ville et ses maisons : le nom de la Baustelle se lit sur la maison ouverte. */
export const dazu = (app) => ({ propsFuer: (o) => wirtschaftProps(app, o) });
