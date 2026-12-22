// PLANSPIEL 1222 · K7 — le morceau pour le branchement commun (host/plan1222/<paquet>/teil.js → montieren(app)). Tant que le socle commun
// n'appelle pas `montieren`, le morceau est branché par le registre des pieds (host/pied1221/villeAutopilot.js) : la même porte, une seule fois.
import { autopilotOrt, villeAutopilotAn } from "./schalter.js";
export const laden = () => import("./VilleAutopilot.jsx").then((m) => m.VilleAutopilot);
export const passt = (id) => { const ort = autopilotOrt(id); return ort ? { ort } : null; };
export const an = (k) => (k ? villeAutopilotAn(k) : villeAutopilotAn());
export const dazu = (app) => ({ app: app || null, profil: String((app && (app._profil || app.profil)) || "") });
/** → le pied (passt, an, laden, dazu), ou null quand la clé est AUS. */
export function montieren(app, { an: k = null } = {}) { return an(k) ? { passt, an, laden, dazu: () => dazu(app) } : null; }
