// PLANSPIEL · PLAN 1222 · profile/planZiel.js — « depuis un écran de l'app, vers son lieu dans le Planspiel » (T11). Un seul lieu en attente, en mémoire,
// pris une fois ; oublié après 30 secondes. Très petit : c'est la seule partie de plan1222 que l'app charge hors du Planspiel, avec PlanLink.jsx.
import { planKonzeptAn } from "../tor.js";
import { stadtFallDa } from "../ville-modi/fallZiel.js";
import { planspielAn, PLANSPIEL_PROFILE } from "../../schalter.js";

export const FRIST_MS = 30000;
let ziel = null;
export const planLinkAn = (drole) => planKonzeptAn() && planspielAn() && PLANSPIEL_PROFILE.includes(drole);
export function planZielSetzen(id, jetzt = Date.now()) { ziel = id ? { id: String(id), t: jetzt } : null; }
const wartet = (jetzt) => !!ziel && jetzt - ziel.t <= FRIST_MS && planKonzeptAn();
/** Un lieu attend, ou l'adresse porte un cas du Wochenplan pour la ville (planspiel:ville_modi_netz_1223, AUS : jamais) : l'onglet s'ouvre sur le Planspiel. */
export const planZielDa = (jetzt = Date.now()) => wartet(jetzt) || stadtFallDa();
export function planZielNehmen(jetzt = Date.now()) { const id = wartet(jetzt) ? ziel.id : null; ziel = null; return id; }
