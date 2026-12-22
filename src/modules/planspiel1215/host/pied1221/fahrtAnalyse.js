// C2-KONZEPT-RESTE P12 · 22.12.2026 — l'analyse des covoiturages et son âge, dans Fahrgemeinschaft (registre host/innenPied1221.js). Clé planspiel:fahrt_analyse_1222.
import { fahrtAnalyseAn, FAHRT_ORTE } from "../fahrtAnalyseOrt1222.js";
export const rang = 6;
export const passt = (id) => (FAHRT_ORTE.includes(String(id == null ? "" : id).trim()) ? {} : null);
export const an = (k) => (k ? fahrtAnalyseAn(k) : fahrtAnalyseAn());
export const laden = () => import("../FahrtAnalyse1222.jsx").then((m) => m.FahrtAnalyse);
/** Le profil de la ville et les semaines qu'elle a déjà lues. */
export const dazu = (app) => { const d = app && app._q && app._q.leitstand;
  return { profil: app && typeof app._profil === "string" ? app._profil : null, weeks: d && Array.isArray(d.weeks) ? d.weeks : null }; };
