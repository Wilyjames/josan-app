// ============================================================
//  PERF 03.11 · LA FEUILLE DE L'APP S'INJECTE UNE FOIS.
//
//  `legacy/App.jsx` rendait `<style>{css}</style>` (≈ 874 ko) dans SEPT
//  branches (Kundensperre, boot, connexion, demo, app, mot de passe…).
//  Chaque changement de branche démontait un <style> et en montait un autre :
//  le navigateur ré-analysait la feuille entière et recalculait tout le style.
//
//  Ici : UN <style id="josan-app-stil"> dans document.head, posé au premier
//  rendu (pendant le rendu, pour qu'aucune image ne parte sans styles) et
//  jamais retiré. Les branches rendent `<AppStil/>`, qui ne rend rien.
//  Hors navigateur (rendu serveur des bancs), rien n'est injecté.
// ============================================================
import { css as APP_CSS } from "../styles.js";
import { appStilStellen } from "../lib/feuillenPlatz1223.js";

export const APP_STIL_ID = "josan-app-stil";
let EINGESETZT = null; // le texte posé, pour ne réécrire que s'il change (HMR)
let SCHREIBUNGEN = 0;

/** Pose (ou garde) la feuille de l'app dans <head>. Idempotent. */
export function appStilEinsetzen(text = APP_CSS) {
  if (typeof document === "undefined" || !document.head) return false;
  let el = document.getElementById(APP_STIL_ID);
  if (el && EINGESETZT === text && el.textContent.length === text.length) return false;
  if (!el) {
    el = document.createElement("style");
    el.id = APP_STIL_ID;
    appStilStellen(document.head, el);
  }
  if (el.textContent !== text) { el.textContent = text; SCHREIBUNGEN += 1; }
  EINGESETZT = text;
  return true;
}

/** Le composant unique : injecte au premier rendu, ne rend rien. */
export function AppStil({ css: text = APP_CSS } = {}) {
  appStilEinsetzen(text);
  return null;
}

/** Hook équivalent, pour un composant qui préfère l'appeler. */
export function useAppStil(text = APP_CSS) { appStilEinsetzen(text); }

/** Pour les bancs : combien de fois la feuille a été (ré)écrite. */
export function appStilSchreibungen() { return SCHREIBUNGEN; }
