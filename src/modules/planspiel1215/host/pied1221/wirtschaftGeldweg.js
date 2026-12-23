// C4-PLAN-WIRTSCHAFT P2 · 22.12.2026 (AU-4.2k) — le bâtiment de l'argent (Vertrag → Bilanz) sous l'intérieur de Finanzen et de Statistik und
// Rechnung (registre host/innenPied1221.js). Clés planspiel:wirtschaft_1222 et planspiel:geldweg_1223 : une AUS, `an` rend false → rien n'est chargé ni lu.
import { innenEintrag } from "../innen.js";
import { geldwegAn } from "../wirtschaft1222.js";

export const rang = -10;   // avant les cartes et tableaux de la Wirtschaft : le dessin d'abord, le détail dessous
export const passt = (id) => { let e; try { e = innenEintrag(id); } catch { e = null; } if (!e || e.art !== "innen" || /^bau\./.test(String(id))) return null;
  return e.domaene === "finanzen" ? { ort: "finanzen" } : e.domaene === "profil" && e.ziel === "statistiker" ? { ort: "statistiker" } : null; };
export const an = (k) => (k ? geldwegAn(k) : geldwegAn());
export const laden = () => import("../plan1222/wirtschaft/Geldweg.jsx").then((m) => m.default);
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null, heute: app && typeof app._heute === "string" ? app._heute : null });
