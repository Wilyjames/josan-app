// ============================================================
//  PLANSPIEL 1222 · ville-module/ — LE BRANCHEMENT commun : chaque paquet appelle modulePaket(app, ses modules) depuis son teil.js
//  (clé AN seulement ;
//  chaque paquet garde sa clé, l'affichage ne se monte qu'une fois). `basis` : les lecteurs du paquet, (app) => … ou un objet. La ville lit app.villeModul(id) quand elle peint l'étiquette d'un bâtiment (docs/planspiel-1215/plan/p1b-app.js) ;
//  l'intérieur reçoit la rue par le registre des pieds (host/pied1221/villeModul1222.js).
//  Le passage attend que la ville soit lue (app._profil et app._q) : il ne retarde ni sa lecture ni son ouverture.
// ============================================================
import { moduleEintragen, laufen, zeileFuer } from "./lauf.js";

const WARTET = new WeakSet();
export const SCHRITT_MS = 1200, VERSUCHE = 50;

export function modulePaket(app, module, { basis = null, schritt = SCHRITT_MS, los = laufen } = {}) {
  if (!app) return app;
  moduleEintragen(module, { basis });
  if (typeof app.villeModul !== "function") Object.defineProperty(app, "villeModul", { configurable: true, enumerable: false, value: zeileFuer });
  if (WARTET.has(app)) return app;
  WARTET.add(app);
  let n = 0;
  const probe = () => {
    if (!(app._profil && app._q) && (n += 1) < VERSUCHE) { setTimeout(probe, schritt); return; }
    WARTET.delete(app);
    if (app._profil && app._q) Promise.resolve().then(() => los(app)).catch((e) => { console.error(e); });
  };
  setTimeout(probe, schritt);
  return app;
}
