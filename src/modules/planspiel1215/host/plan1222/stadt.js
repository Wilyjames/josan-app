// ============================================================
//  PLANSPIEL 1222 — la ville RESTE (règle du Chef, 22.12 09:02Z) : chaque morceau s'ajoute dans les panneaux, fiches et pastilles
//  d'aujourd'hui. Ce fichier pose la feuille commune, puis appelle `stadt(app)` de chaque morceau inscrit (register.js).
//  Appelé par tor.js, clé AN seulement, à chaque lecture de la ville : `stadt` doit pouvoir être appelé plusieurs fois.
//  Un morceau en erreur n'éteint ni la ville ni les autres.
// ============================================================
import { TEILE } from "./register.js";
import { designSetzen } from "./design/index.js";
import { planMontieren as bildMontieren } from "./bild/host.js";   // les heures sur les gares, les ponts et l'anneau

/** `app.planTeile` : les morceaux d'essai d'un banc. */
export function planMontieren(app, teile = (app && app.planTeile) || TEILE, bild = bildMontieren) {
  try { designSetzen(); } catch (e) { console.error(e); }
  try { bild(app); } catch (e) { console.error(e); }
  for (const t of teile) {
    const f = t.stadt || t.montieren; if (typeof f !== "function") continue;
    try { Promise.resolve(f(app)).catch((e) => { console.error(e); }); } catch (e) { console.error(e); }
  }
}
