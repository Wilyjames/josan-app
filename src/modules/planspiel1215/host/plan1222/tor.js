// ============================================================
//  PLANSPIEL 1222 — la porte de la refonte (clé commune planspiel:plan_konzept_1222, livrée AUS).
//  AUS (absente ou ≠ "an") : planAnlegen rend `app` tel quel, rien n'est chargé, la ville d'hier à l'octet.
//  AN : la ville reste (ordre du Chef, 22.12) ; les morceaux de register.js s'y ajoutent, dans ses fiches, ses questions et ses liens.
//  Branchement unique : host/spaet.js. Fiche : docs/schalter/planspiel-plan-konzept-1222.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}

/**
 * Branche les morceaux DANS la ville (ordre du Chef, 22.12 : la ville reste, elle est optimisée) ; rend toujours le même objet `app`.
 * Chaque morceau du registre peut donner `stadt(app)` ; une erreur de l'un n'éteint ni la ville ni les autres.
 */
export function planAnlegen(app, { an = planKonzeptAn, laden = () => import("./register.js") } = {}) {
  if (!app || !an()) return app;
  laden().then((m) => Promise.all(m.TEILE.filter((t) => typeof t.stadt === "function").map((t) => Promise.resolve().then(() => t.stadt(app)).catch((e) => { console.error(e); })))).catch((e) => { console.error(e); });
  return app;
}
