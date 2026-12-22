// ============================================================
//  PLANSPIEL 1222 — la porte du plan (clé commune planspiel:plan_konzept_1222, livrée AUS).
//  AUS (absente ou ≠ "an") : planAnlegen rend `app` tel quel, rien n'est chargé, la ville d'hier à l'octet.
//  AN : la MÊME ville, lisible : l'état commun (stunde/) est posé sur ses gares, ses ponts et son anneau (bild/). Rien n'est
//  retiré ni remplacé. Branchement unique : host/spaet.js. Fiche : docs/schalter/planspiel-plan-konzept-1222.md. Entrée : stadt.js, qui pose bild/ puis branche chaque morceau.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}

/** Branche les morceaux dans la ville ; rend toujours le même objet `app`. Une erreur de chargement laisse la ville d'hier. */
export function planAnlegen(app, { an = planKonzeptAn, laden = () => import("./stadt.js"), einstellen = () => import("../einstellen/einfach1222/montage.js") } = {}) {
  if (!app || !an()) return app;
  app.plan1222 = true;   // la ville garde alors les mots du Chef (Regelkreis, Soll, Engpass) : docs/planspiel-1215/plan/p1b-app.js
  einstellen().then((m) => m.einfachAnlegen(app)).catch((e) => { console.error(e); });   // la page « Einstellen » et les réglages sur place (einstellen/einfach1222)
  laden().then((m) => m.planMontieren(app)).catch((e) => { console.error(e); });
  return app;
}
