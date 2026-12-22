// ============================================================
//  PLANSPIEL 1222 — la porte du plan (clé commune planspiel:plan_konzept_1222, livrée AUS).
//  AUS (absente ou ≠ "an") : planAnlegen rend `app` tel quel, rien n'est chargé, la ville d'hier à l'octet.
//  AN : la MÊME ville, lisible : l'état commun (stunde/) est posé sur ses gares, ses ponts et son anneau (bild/). Rien n'est
//  retiré ni remplacé. Branchement unique : host/spaet.js. Fiche : docs/schalter/planspiel-plan-konzept-1222.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}

/** Pose l'état commun sur la ville ; rend toujours le même objet `app`. Une erreur de chargement laisse la ville d'hier. */
export function planAnlegen(app, { an = planKonzeptAn, laden = () => import("./bild/host.js") } = {}) {
  if (!app || !an()) return app;
  laden().then((m) => m.planMontieren(app)).catch((e) => { console.error(e); });
  return app;
}
