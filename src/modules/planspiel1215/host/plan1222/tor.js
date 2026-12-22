// ============================================================
//  PLANSPIEL 1222 — la porte de la refonte (clé commune planspiel:plan_konzept_1222, livrée AUS).
//  AUS (absente ou ≠ "an") : planAnlegen rend `app` tel quel, rien n'est chargé, la ville d'hier à l'octet.
//  AN : la scène du concept (bild/) est chargée par import() et montée à la place de la carte ; les panneaux de la ville
//  (fiches, questions, intérieurs) restent. Branchement unique : host/spaet.js. Fiche : docs/schalter/planspiel-plan-konzept-1222.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLAN_KONZEPT_SCHALTER = "planspiel:plan_konzept_1222";
export function planKonzeptAn(an = schalterAn) {
  try { return an(PLAN_KONZEPT_SCHALTER) === true; } catch { return false; }
}

/** Pose la scène sur la ville ; rend toujours le même objet `app`. Une erreur de chargement laisse la ville d'hier. */
export function planAnlegen(app, { an = planKonzeptAn, laden = () => import("./bild/host.jsx") } = {}) {
  if (!app || !an()) return app;
  laden().then((m) => m.planMontieren(app)).catch((e) => { console.error(e); });
  return app;
}

/**
 * La première image AVANT la ville (≈ 4 Mo à démarrer) : la scène est peinte tout de suite dans un cadre provisoire devant `halter`,
 * puis `planMontieren` la déplace dans la ville quand elle a démarré. Rend null (AUS, ou ville déjà là) ou une promesse qui se
 * résout quand la scène est peinte — au plus tard après `hoechstens` ms : la ville n'attend jamais davantage.
 */
export function planVorab(halter, app, { an = planKonzeptAn, laden = () => import("./bild/host.jsx"), hoechstens = 1500 } = {}) {
  if (!halter || !app || !an() || halter.querySelector(".pl")) return null;
  const peint = laden().then((m) => m.planVorabMontieren(halter, app)).catch((e) => { console.error(e); });
  return Promise.race([peint, new Promise((ok) => { setTimeout(ok, hoechstens); })]);
}
