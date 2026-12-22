// VILLE-FRISTEN — le branchement (host/spaet.js). AUS : `app` rendu tel quel, rien n'est chargé, la ville d'hier.
import { villeFristenAn } from "./schalter.js";

export function fristenAnlegen(app, { an = villeFristenAn, laden = () => import("./teil.js") } = {}) {
  if (!app || !an()) return app;
  Promise.resolve().then(laden).then((m) => m.montieren(app)).catch((e) => { console.error(e); });
  return app;
}
