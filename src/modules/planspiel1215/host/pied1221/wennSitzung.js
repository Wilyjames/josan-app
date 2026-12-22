// C2-PS-WENN-EINS P9 · 22.12.2026 — « Störungen », « Der Zwilling », « Probe » ouvrent la simulation commune (registre host/innenPied1221.js). Clé planspiel:plan_konzept_1222.
import { planKonzeptAn } from "../plan1222/tor.js";
const ORTE = new Set(["rk.stoerung", "zw.tuerme", "org.sim", "org.sinne"]);
export const rang = -1;   // avant les sections d'hier (Krise, Ziel), qui restent dessous
export const passt = (id) => (ORTE.has(String(id ?? "").trim()) ? { id: String(id).trim() } : null);
export const an = (k) => (k ? planKonzeptAn(k) : planKonzeptAn());
export const laden = () => import("../plan1222/wenn/Tuer.jsx").then((m) => m.WennTuer);
export const dazu = (app) => ({ app });
