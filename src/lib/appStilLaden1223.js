// Z4 · 23.12.2026 — perf:css_datei_1223 (interrupteur de BUILD ; ce fichier n'entre dans le paquet que sous « an »).
// La feuille de l'app est un fichier. Elle part EN MÊME TEMPS que l'app et se lit sans rien colorer (media « not all ») : l'écran de connexion garde sa mise en page.
// useAppStilDatei1223.js l'allume au premier dessin. Un échec porte le texte d'un morceau manquant (lib/chunkFehler.js) : `faul()` et la barrière font alors comme pour lui, un rechargement puis le bouton.
import URL_STIL from "virtual:app-stil-url";
import { appStilStellen, kommtNachher } from "./feuillenPlatz1223.js"; import { nachDerLage, lageKommt } from "./nachDerLage.js"; import { vorladenZiel } from "./maSchlank.js"; import { nachApp } from "../legacy/nachApp.js";

export const APP_STIL_ID = "josan-app-stil";
let lauf = null, frei = null;

// K7 · 25.12.2026 — perf:css_start_1225 : index.html nomme une feuille de DÉPART (les règles que le code du démarrage peut employer). Sur une page d'accueil elle vient seule ;
// la feuille entière suit la première image et prend sa place, d'un coup, au même endroit du <head>. Sans la balise : la feuille entière, comme avant.
export const VOLL_ID = "josan-app-stil-voll", VOLL_NACH_MS = 2500, WIEDER_MS = 4000;
let teil = false, voll = null, gezeichnet = null; const erstes = {}; const neuErstes = () => { erstes.da = new Promise((r) => { erstes.los = r; }); }; neuErstes();
/** Une autre page que l'accueil montre un écran tardif : il lui faut la feuille entière, autant la demander tout de suite. */
const AUF_ACCUEIL = /^\/(?:lage|ma(?:\/(?:plan|heute))?)?\/?$/;
export function startUrl(doc = document, ort = typeof location === "undefined" ? null : location) {
  try { const m = doc.querySelector('meta[name="app-stil-start"]'); return m && ort && AUF_ACCUEIL.test(ort.pathname) ? m.getAttribute("content") || null : null; } catch { return null; }
}
/** La feuille entière, derrière celle de départ ; lue, elle la remplace. Un échec se redemande. */
function vollLaden(doc = document) {
  if (!teil) return lauf || Promise.resolve(true);
  if (voll) return voll;
  const alt = doc.getElementById(APP_STIL_ID), el = doc.createElement("link"); el.id = VOLL_ID; el.rel = "stylesheet"; el.media = "not all"; el.href = URL_STIL;
  voll = new Promise((ja, nein) => {
    el.addEventListener("load", () => { el.removeAttribute("media"); if (alt) alt.remove(); el.id = APP_STIL_ID; teil = false; ja(true); }, { once: true });
    el.addEventListener("error", () => { voll = null; el.remove(); setTimeout(() => { vollLaden(doc).catch(() => {}); }, WIEDER_MS); nein(new Error("Failed to fetch dynamically imported module (App-Stil nicht geliefert)")); }, { once: true });
    if (alt && alt.parentNode) alt.parentNode.insertBefore(el, alt.nextSibling); else appStilStellen(doc.head, el);
  });
  voll.catch(() => {});
  return voll;
}
/** Ce qui se charge après le démarrage : pas montré avant la feuille entière. L'app elle-même passe par `faul()` : tant que rien n'est dessiné, personne n'attend (elle s'attendrait elle-même).
 *  `immer` (les groupes tardifs de l'app, demandés parfois avant son premier dessin, montrés seulement après) : attend d'abord ce dessin. */
export function mitVollemStil(lade, immer = false) {
  const modul = lade(), dann = (m) => (teil && !(m && m.START_STIL) ? vollLaden().then(() => m) : m);   // 26.12.2026 (A5) : START_STIL, ses règles sont dans la feuille de départ (css-start-1225.mjs, BANDEAUX)
  if (!immer) return modul.then((m) => (gezeichnet ? dann(m) : m));
  modul.catch(() => {}); return erstes.da.then(() => modul).then(dann);
}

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
export function appStilAn(el) { if (frei) frei(); el.removeAttribute("media"); if (!gezeichnet) { gezeichnet = true; erstes.los(); if (teil) { const los = () => vollLaden().catch(() => {}); if (vorladenZiel() === "ma") nachApp(los); else if (!lageKommt()) setTimeout(los, VOLL_NACH_MS); else nachDerLage(los, { zuerst: true }); } } }   // 26.12.2026 (A5) : au bureau, 372 Ko après les chiffres de la Lage, avant tout le reste : chaque écran suivant l'attend ; sur le téléphone, après l'écran et ses onglets proches (nachApp)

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
  const start = url === URL_STIL ? startUrl(doc) : null; teil = !!start;
  const el = appStilLink(doc, start || url);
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
export function _zuruecksetzen() { if (frei) frei(); lauf = null; teil = false; voll = null; gezeichnet = null; neuErstes(); }
