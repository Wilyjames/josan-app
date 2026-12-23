// ZWILLING NACH PLANSPIEL 1223 · Z3 : la recherche des Wege d'UN cas, hors de l'écran. Le même moteur que le Planspiel (optimum/kombination.js), les mêmes clés que la page.
// Reçoit la semaine une fois (données seules), puis un cas après l'autre. Aucun réseau, aucune écriture, aucune paie.
import { besteKombination } from "../../planspiel1215/host/plan1222/optimum/kombination.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

let woche = null;   // { welt, opt, namen } ; les noms des fonctions viennent de la page (ereignisse.js entraînerait la moitié de l'app ici)
self.onmessage = (e) => {
  const { nr, welt, opt, namen, karte, ids } = e.data || {};
  try {
    if (welt) { woche = { welt, opt, namen: namen || {} }; const k = karte && typeof karte === "object" ? karte : {}; schalterLeserSetzen(() => k); }
    if (ids) self.postMessage({ nr, r: besteKombination(woche.welt, {}, { ...woche.opt, umfang: ids, anzahl: 3, funktionText: (c) => woche.namen[c] || String(c ?? "") }) });
  } catch (f) { self.postMessage({ nr, fehler: String((f && f.message) || f) }); }
};
