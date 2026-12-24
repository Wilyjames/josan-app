// Z4 · 23.12.2026 — perf:css_datei_1223 (interrupteur de BUILD ; ce fichier n'entre dans le paquet que sous « an »).
// La feuille de l'app est un fichier. Elle part EN MÊME TEMPS que l'app et se lit sans rien colorer (media « not all ») : l'écran de connexion garde sa mise en page.
// useAppStilDatei1223.js l'allume au premier dessin. Un échec porte le texte d'un morceau manquant (lib/chunkFehler.js) : `faul()` et la barrière font alors comme pour lui, un rechargement puis le bouton.
import URL_STIL from "virtual:app-stil-url";
import { appStilStellen, kommtNachher } from "./feuillenPlatz1223.js";

export const APP_STIL_ID = "josan-app-stil";
let lauf = null, frei = null;

/** Tant que la feuille est éteinte, une feuille ajoutée au <head> se range AVANT elle : au premier dessin, l'ordre est celui d'hier (la feuille de l'app en dernier ; geteilt-ma après elle, feuillenPlatz1223.js). */
function platzHalten(kopf, el) {
  const eigen = Object.prototype.hasOwnProperty.call(kopf, "appendChild"), vorher = kopf.appendChild;
  const neu = function appendChild(n) {
    const blatt = n && (n.nodeName === "STYLE" || (n.nodeName === "LINK" && n.rel === "stylesheet"));
    return blatt && n !== el && !kommtNachher(n) && el.parentNode === kopf ? kopf.insertBefore(n, el) : vorher.call(this, n);
  };
  kopf.appendChild = neu;
  frei = () => { frei = null; if (kopf.appendChild === neu) { if (eigen) kopf.appendChild = vorher; else delete kopf.appendChild; } };
}
/** Le premier dessin : la feuille colore, sa place est prise. */
export function appStilAn(el) { if (frei) frei(); el.removeAttribute("media"); }

/** Le <link>, créé une seule fois. */
export function appStilLink(doc = document, url = URL_STIL) {
  let el = doc.getElementById(APP_STIL_ID);
  if (el) return el;
  el = doc.createElement("link"); el.id = APP_STIL_ID; el.rel = "stylesheet"; el.media = "not all"; el.setAttribute("fetchpriority", "high"); el.href = url;
  return el;
}

/** Charge la feuille. La promesse finit quand elle est lue ; un échec retire le lien, la demande suivante recommence. */
export function appStilLaden(doc = typeof document !== "undefined" ? document : null, url = URL_STIL) {
  if (!doc || !doc.head) return Promise.resolve(false);
  if (lauf) return lauf;
  const el = appStilLink(doc, url);
  lauf = new Promise((ja, nein) => {
    el.addEventListener("load", () => ja(true), { once: true });
    el.addEventListener("error", () => { lauf = null; if (frei) frei(); el.remove(); nein(new Error("Failed to fetch dynamically imported module (App-Stil nicht geliefert)")); }, { once: true });
    if (!el.isConnected) { appStilStellen(doc.head, el); platzHalten(doc.head, el); }
  });
  lauf.catch(() => {});
  return lauf;
}

/** Le module de l’app, une fois la feuille lue. */
export const mitAppStil = (modul) => Promise.all([modul, appStilLaden()]).then(([m]) => m);
export function _zuruecksetzen() { if (frei) frei(); lauf = null; }
