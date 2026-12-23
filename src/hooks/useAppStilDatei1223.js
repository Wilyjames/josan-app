// Z4 · 23.12.2026 — perf:css_datei_1223 (interrupteur de BUILD). Même API que useAppStil.js : la feuille est un fichier déjà lu (lib/appStilLaden1223.js), le premier dessin l'allume.
import { APP_STIL_ID, appStilAn, appStilLaden } from "../lib/appStilLaden1223.js";
export { APP_STIL_ID };
let SCHREIBUNGEN = 0;

/** Allume la feuille. Idempotent. Le texte reçu ne sert pas : c'est celui du fichier. */
export function appStilEinsetzen() {
  if (typeof document === "undefined" || !document.head) return false;
  let el = document.getElementById(APP_STIL_ID);
  if (!el) { appStilLaden().catch(() => {}); el = document.getElementById(APP_STIL_ID); }
  if (!el || !el.media) return false;
  appStilAn(el); SCHREIBUNGEN += 1;
  return true;
}
export function AppStil() { appStilEinsetzen(); return null; }
export function useAppStil() { appStilEinsetzen(); }
export const appStilSchreibungen = () => SCHREIBUNGEN;
