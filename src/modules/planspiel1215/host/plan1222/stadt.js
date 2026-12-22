// ============================================================
//  PLANSPIEL 1222 — la ville RESTE (règle du Chef, 22.12 09:02Z) : chaque morceau s'ajoute dans les panneaux, fiches et pastilles
//  d'aujourd'hui. Ce fichier pose la feuille commune, puis appelle `stadt(app)` de chaque morceau inscrit (register.js).
//  Appelé par tor.js, clé AN seulement, à chaque lecture de la ville : `stadt` doit pouvoir être appelé plusieurs fois.
//  Un morceau en erreur n'éteint ni la ville ni les autres.
// ============================================================
import { TEILE } from "./register.js";
import { designSetzen } from "./design/index.js";
import { planMontieren as stadtLesbar } from "./bild/host.js";

export function planMontieren(app, teile = TEILE) {
  try { designSetzen(); } catch (e) { console.error(e); }
  if (teile === TEILE) try { stadtLesbar(app); } catch (e) { console.error(e); }   // bild/ : les valeurs sur les gares, et les places du registre
  for (const t of teile) {
    const f = typeof t.stadt === "function" ? t.stadt : t.montieren;   // profile/ nomme la même porte « montieren »
    if (typeof f === "function") Promise.resolve().then(() => f(app)).catch((e) => { console.error(e); });
  }
}
