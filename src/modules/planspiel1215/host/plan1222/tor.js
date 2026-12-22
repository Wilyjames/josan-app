// ============================================================
//  PLANSPIEL 1222 — la porte de la refonte (clé commune planspiel:plan_konzept_1222, livrée AUS).
//  AUS (absente ou ≠ "an") : planAnlegen rend `app` tel quel, rien n'est chargé, la ville d'hier à l'octet.
//  AN : la ville reste ; stadt.js (import()) branche chaque morceau dans ses panneaux, fiches et pastilles. Branchement unique : host/spaet.js. Fiche : docs/schalter/planspiel-plan-konzept-1222.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}

/** Branche les morceaux dans la ville ; rend toujours le même objet `app`. Une erreur de chargement laisse la ville d'hier. */
export function planAnlegen(app, { an = planKonzeptAn, laden = () => import("./stadt.js") } = {}) {
  if (!app || !an()) return app;
  app.plan1222 = true;   // la ville garde alors les mots du Chef (Regelkreis, Soll, Engpass) : docs/planspiel-1215/plan/p1b-app.js
  laden().then((m) => m.planMontieren(app)).catch((e) => { console.error(e); });
  return app;
}
