// C2-KONZEPT-RESTE P10 · 22.12.2026 — les heures vraiment gagnées, sous « Simulation » et « Umsetzung » (registre host/innenPied1221.js). Clé planspiel:stunden_gewinn_1222.
import { stundenGewinnAn, GEWINN_ORTE } from "../stundenGewinnOrt1222.js";
export const rang = 7;
export const passt = (id) => (GEWINN_ORTE.includes(String(id == null ? "" : id).trim()) ? {} : null);
export const an = (k) => (k ? stundenGewinnAn(k) : stundenGewinnAn());
export const laden = () => import("../StundenGewinn1222.jsx").then((m) => m.StundenGewinn);
export const dazu = (app) => ({ profil: app && typeof app._profil === "string" ? app._profil : null });
