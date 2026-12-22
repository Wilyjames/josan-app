// C2-KONZEPT-RESTE P8 · 22.12.2026 — quatre lieux de la ville, une section chacun (registre host/innenPied1221.js). Clé planspiel:reste_orte_1222.
import { resteOrteAn, resteTeil } from "../resteOrt1222.js";
/** Après les sections qui existaient déjà dans le même lieu. */
export const rang = 5;
export const passt = (id) => { const teil = resteTeil(id); return teil ? { teil } : null; };
export const an = (k) => (k ? resteOrteAn(k) : resteOrteAn());
export const laden = () => import("../ResteOrt1222.jsx").then((m) => m.ResteOrt);
/** Le profil de la ville et les semaines que le Planspiel a déjà lues (Leitstand) ; pas lues → null (« nicht gelesen »). */
export const dazu = (app) => { const d = app && app._q && app._q.leitstand;
  return { profil: app && typeof app._profil === "string" ? app._profil : null, weeks: d && Array.isArray(d.weeks) ? d.weeks : null }; };
