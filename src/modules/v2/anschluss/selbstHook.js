// ============================================================
//  V2 · ANSCHLUSS · selbstHook.js — fix:v2_selbst_lesen_1219 : le geste des écrans (bandeau des sources, Lage).
//  Sans plan déposé (appStand() null), clé AN et droit « plan » : lance la lecture autonome (selbstLesen.js, porte
//  lib/storage.js `sGet` chargée à la demande) et les parts connues (QuellenBand.jsx `zusatzAnstossen`, chargé à la
//  demande : pas de cycle d'import), puis rend l'état lu (appStandSelbst). Clé AUS : rend null, rien chargé, rien lu.
// ============================================================
import { useEffect, useSyncExternalStore } from "react";
import { appStandAbonnieren, appStandSelbst } from "./appStand.js";
import { selbstAn, selbstMelden } from "./selbstLesen.js";
import { quellenSicht } from "./sicht.js";
import { echtLesen } from "./echt.js";

/** Lance la lecture (clé AUS : null, rien chargé). `sofort` passe la limite des 5 minutes. */
export function selbstAnstossen({ an = selbstAn, sofort = false } = {}) {
  if (!an()) return null;
  return Promise.all([
    import("../../../lib/storage.js").then((st) => selbstMelden(st.sGet, { an, sofort })),
    import("./QuellenBand.jsx").then((m) => m.zusatzAnstossen({ sofort })),
  ]).catch(() => null);
}

const NULL = () => null;
const OHNE = () => () => {};
/** `stand` = appStand() de l'écran. → l'état lu par la V2 elle-même (sans plan), sinon null. */
export function useSelbstStand(stand, L, { an = selbstAn } = {}) {
  const ja = an();
  const s = useSyncExternalStore(ja ? appStandAbonnieren : OHNE, ja ? appStandSelbst : NULL, ja ? appStandSelbst : NULL);
  const darf = !!(L && L.darf && L.darf.plan);
  useEffect(() => { if (ja && !stand && darf) selbstAnstossen({ an }); }, [ja, stand, darf]);   // eslint-disable-line react-hooks/exhaustive-deps
  return ja && !stand && darf ? s : null;
}

/** Les états des sources lus sans plan (filtre des droits compris) ; aucune lecture → null. Le Wochenplan y reste « nicht gelesen ». */
export function selbstQuellen(selbst, L, { heute = "" } = {}) {
  if (!selbst) return null;
  try { return quellenSicht(echtLesen(selbst, { heute }).a.quellen, L); } catch { return null; }
}
