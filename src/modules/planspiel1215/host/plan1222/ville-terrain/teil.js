// PLANSPIEL 1222 · ville-terrain (K8) — le morceau : l'employé et le Sakra sur place, nœuds de la ville avec leur chaîne et UNE prochaine action.
// Chargé par compte4/lots/ville-terrain.js, clé AN seulement ; montieren(app) est rappelé avant chaque lecture de la ville.
import { villeTerrainAn } from "./schalter.js";

/** Pose le morceau dans la ville d'aujourd'hui ; rend `app` tel quel. Appelable plusieurs fois, ne bloque jamais la ville. */
export function montieren(app, { an = villeTerrainAn, laden = () => import("./stadt.jsx") } = {}) {
  if (!app || !an()) return app;
  Promise.resolve().then(laden).then((m) => m.stadtMontieren(app)).catch((e) => { console.error(e); });
  return app;
}
