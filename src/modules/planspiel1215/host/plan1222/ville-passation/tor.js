// PLANSPIEL 1222 · ville-passation (K5) — la porte. Clé AUS : la promesse de lecture d'hier, telle quelle, rien n'est chargé.
// AN : après chaque lecture de l'hôte (ville prête), le paquet se pose. Une panne de chargement laisse la ville d'hier.
import { villePassationAn } from "./schalter.js";

export function passationNach(app, gelesen, { an = villePassationAn, laden = () => import("./teil.js") } = {}) {
  if (!an()) return gelesen;
  Promise.resolve(gelesen).then(() => laden()).then((m) => m.montieren(app)).catch((e) => { console.error(e); });
  return gelesen;
}
