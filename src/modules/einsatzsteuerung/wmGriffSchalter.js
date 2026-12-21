// ============================================================
//  16.11.2026 · T44 · P3 P37 — LA POIGNÉE DU WOCHENPLAN, DERRIÈRE UNE CLÉ.
//
//  La ligne demande le retrait de la poignée `.wm-resize` sous le Kasten
//  ouvert. Un retrait visible à l'écran se livre ÉTEINT : tant que la clé
//  `plan:wochenplan_ohne_griff` ne vaut pas « an », l'écran est celui
//  d'aujourd'hui — la poignée est là, elle s'attrape à la souris, au doigt
//  et au clavier (`resizeTaste`, App.jsx l. ~4030). Le retour arrière est
//  donc une valeur de carte, pas un redéploiement (décision M6 4y9b).
//
//  « an » = la poignée n'est plus rendue. Absente, autre valeur, carte
//  illisible : AUS. Lue À CHAQUE rendu (la carte se relit sans déploiement).
//  Banc : `wmGriffSetzen(true|false)` force, `wmGriffSetzen(null)` rend la carte.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const WM_OHNE_GRIFF = "plan:wochenplan_ohne_griff";

let forciert = null;

/** Vrai quand la poignée doit DISPARAÎTRE (clé « an »). AUS = poignée rendue. */
export function wmOhneGriff() {
  if (forciert !== null) return forciert;
  try { return schalterAn(WM_OHNE_GRIFF) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function wmGriffSetzen(an) { forciert = an == null ? null : !!an; }
