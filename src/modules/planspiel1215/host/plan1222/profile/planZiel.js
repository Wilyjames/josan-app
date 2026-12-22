// PLANSPIEL · PLAN 1222 · profile/planZiel.js — « depuis un écran de l'app, vers son lieu dans le Planspiel » (T11). Un seul lieu en attente, en mémoire,
// pris une fois ; oublié après 30 secondes. Très petit : c'est la seule partie de plan1222 que l'app charge hors du Planspiel, avec PlanLink.jsx.
import { planKonzeptAn } from "../tor.js";
import { planspielAn, PLANSPIEL_PROFILE } from "../../schalter.js";

export const FRIST_MS = 30000;
let ziel = null;
export const planLinkAn = (drole) => planKonzeptAn() && planspielAn() && PLANSPIEL_PROFILE.includes(drole);
export function planZielSetzen(id, jetzt = Date.now()) { ziel = id ? { id: String(id), t: jetzt } : null; }
export const planZielDa = (jetzt = Date.now()) => !!ziel && jetzt - ziel.t <= FRIST_MS && planKonzeptAn();
export function planZielNehmen(jetzt = Date.now()) { const id = planZielDa(jetzt) ? ziel.id : null; ziel = null; return id; }
