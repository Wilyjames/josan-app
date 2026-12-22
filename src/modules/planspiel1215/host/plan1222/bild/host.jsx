// PLANSPIEL 1222 · bild/ — le montage de la scène dans la ville (une seule racine React, gardée d'une lecture à l'autre).
import { createRoot } from "react-dom/client";
import Szene from "./Szene.jsx";
import "../register.js";   // le registre pose aussi la feuille commune (design/teil.js)

const HOERER = new Set();
export const beiLesung = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
const melden = () => { for (const f of [...HOERER]) { try { f(); } catch (e) { console.error(e); } } };

/** `app.lesen` est réécrit à chaque lecture (appDaten.jsx) : un accesseur prévient la scène, sans minuterie. */
export function lesungBeobachten(app) {
  if (app._plan1222) return;
  Object.defineProperty(app, "_plan1222", { value: true, enumerable: false, configurable: true });
  let wert = app.lesen;
  Object.defineProperty(app, "lesen", { configurable: true, enumerable: true, get: () => wert, set: (v) => { wert = v; queueMicrotask(melden); } });
}

let WURZEL = null, PLATZ = null;
export function planMontieren(app, dok = document) {
  const pl = dok.querySelector(".ps1215 .pl.pl-in-app"), buehne = pl && pl.querySelector(".pl-buehne");
  if (!buehne) return null;
  lesungBeobachten(app);
  if (!PLATZ || !buehne.contains(PLATZ)) {
    if (WURZEL) { const w = WURZEL; WURZEL = null; setTimeout(() => w.unmount(), 0); }
    PLATZ = dok.createElement("div"); PLATZ.className = "p22-platz"; buehne.prepend(PLATZ);
    pl.setAttribute("data-plan1222", "");
    WURZEL = createRoot(PLATZ);
  }
  WURZEL.render(<Szene app={app} />);
  return PLATZ;
}
