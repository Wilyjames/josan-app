// ============================================================
//  C2-VITESSE P4 (22.12.2026) — perf:css_kritisch_1221 (interrupteur de BUILD, AUS par défaut).
//  Ce fichier n'entre dans le paquet QUE sous VITE_PERF_CSS_KRITISCH_1221=an : le plugin
//  scripts/lib/css-kritisch-1221.mjs y redirige alors tout import de hooks/useAppStil.js (et `css` de styles.js
//  devient la feuille critique). AUS : personne ne l'importe, le build est celui d'hier.
//
//  Même API que useAppStil.js. Le premier rendu pose la feuille CRITIQUE (les règles des premiers écrans) dans le
//  <style id="josan-app-stil"> ; la feuille ENTIÈRE (le vrai styles.js, morceau à part) la remplace dans le MÊME
//  élément — même place dans <head>, donc même cascade qu'aujourd'hui — au premier de ces moments :
//   · un écran est là (un [data-anker$=".schirm"], ou « Profil wählen ») et le navigateur est libre ;
//   · une touche, un clic, une frappe (avant que l'action ne change d'écran) ;
//   · au plus tard OBERGRENZE_MS après la pose de la feuille critique.
//  HOTFIX 22.12 : la feuille entière n'est pas venue (réseau coupé) → redemandée toutes les WIEDER_MS, sans attendre un rendu.
//  Ensuite, toute pose de la feuille critique (un autre rendu d'<AppStil/>) pose la feuille entière.
// ============================================================
import * as basis from "./useAppStil.js";
import { css as KRITISCH } from "../styles.js";
import { leerlaufNach } from "../lib/leerlauf.js";

export const APP_STIL_ID = basis.APP_STIL_ID;
export const OBERGRENZE_MS = 2500;
export const SCHIRM_WAHL = '[data-anker$=".schirm"]';
export const WAHL_WAHL = ".pw-root";   // « Profil wählen » : la personne lit et choisit, la feuille entière arrive pendant ce temps
export const WIEDER_MS = 4000;
const PRUEF_MS = 150;

let VOLL = null;          // la feuille entière, une fois chargée
let geplant = false;
let wechsel = null;       // la promesse du changement en cours

const vollLadenStandard = () => import("../styles.js?voll1221").then((m) => m.css);

/** Charge la feuille entière et la pose (une seule fois). Rend une promesse ; ne lève jamais. */
export function vollEinsetzen(laden = vollLadenStandard) {
  if (VOLL !== null) return Promise.resolve(true);
  if (wechsel) return wechsel;
  wechsel = Promise.resolve().then(laden).then((text) => {
    if (typeof text !== "string" || !text.length) throw new Error("feuille vide");
    VOLL = text;
    basis.appStilEinsetzen(VOLL);
    return true;
  }).catch(() => { wechsel = null; geplant = false; return false; });   // hors ligne : la critique reste ; la prochaine pose replanifie
  return wechsel;
}

/** Le plan du changement : écran + creux, une action de la personne, ou la borne. Une seule fois. */
export function vollPlanen({ laden = vollLadenStandard, fenster = typeof window !== "undefined" ? window : null, doc = typeof document !== "undefined" ? document : null, grenze = OBERGRENZE_MS } = {}) {
  if (geplant || VOLL !== null || !fenster || !doc) return () => {};
  geplant = true;
  const weg = [];
  let fertig = false;
  const los = () => { if (fertig) return; fertig = true; for (const w of weg) { try { w(); } catch { /* rien */ } } vollEinsetzen(laden).then((ok) => { if (!ok && VOLL === null) fenster.setTimeout(() => { vollPlanen({ laden, fenster, doc, grenze: 0 }); }, WIEDER_MS); }); };
  const aktion = () => los();
  for (const typ of ["pointerdown", "keydown", "touchstart"]) {
    fenster.addEventListener(typ, aktion, { capture: true, passive: true });
    weg.push(() => fenster.removeEventListener(typ, aktion, { capture: true }));
  }
  const t = fenster.setTimeout(los, grenze); weg.push(() => fenster.clearTimeout(t));
  const schauen = () => {
    if (fertig) return;
    if (doc.querySelector(SCHIRM_WAHL) || doc.querySelector(WAHL_WAHL)) { const ab = leerlaufNach(los, { timeout: 600 }); weg.push(ab); return; }
    const s = fenster.setTimeout(schauen, PRUEF_MS); weg.push(() => fenster.clearTimeout(s));
  };
  schauen();
  return los;
}

/** Pose (ou garde) la feuille de l'app. La feuille critique devient la feuille entière dès qu'elle est là. */
export function appStilEinsetzen(text = KRITISCH) {
  const kritisch = text === KRITISCH;
  const r = basis.appStilEinsetzen(kritisch && VOLL !== null ? VOLL : text);
  if (kritisch && VOLL === null && typeof document !== "undefined" && document.getElementById(APP_STIL_ID)) vollPlanen();
  return r;
}

export function AppStil({ css: text = KRITISCH } = {}) {
  appStilEinsetzen(text);
  return null;
}

export function useAppStil(text = KRITISCH) { appStilEinsetzen(text); }

export const appStilSchreibungen = basis.appStilSchreibungen;

/** Pour les bancs : remet l'état du module à zéro. */
export function _zuruecksetzen1221() { VOLL = null; geplant = false; wechsel = null; }
