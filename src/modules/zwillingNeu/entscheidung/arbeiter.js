// ZWILLING NACH PLANSPIEL 1223 · Z3 — le côté de l'écran des calculs d'après la liste (rechner.js), dans le Worker qu'elle a déjà ouvert. Même visage que dauerlaufNeu.
import { fahrMinuten } from "../../fahrgemeinschaft/fahrzeit.js";

let zahl = 0;
/** @param A `nebenan` du calcul partagé (kern/arbeiter.js) ; @param gib (werte, { nichtGelesen }) à la fin de chaque passage → { tabellen, start, geaendert, halt } */
export async function gruppeNeu(A, gruppe, gib) {
  const nr = ++zahl, offen = { da: null, fertig: null }, warten = (was) => { if (!offen[was]) { const w = {}; w.p = new Promise((ja, nein) => { w.ja = ja; w.nein = nein; }); offen[was] = w; } return offen[was].p; }, los = (was, wie, x) => { const w = offen[was]; offen[was] = null; if (w) w[wie](x); };
  const ab = A.hoeren((d) => {
    if (d.nr !== nr) return;
    if (d.art === "gruppe_da") los("da", "ja", d.t);
    // une fonction ne traverse pas : la durée du trajet se remet ici
    if (d.art === "gruppe_fertig") { const w = new Map(Object.entries(d.werte)); if (w.has("BETTREGEL")) w.set("BETTREGEL", { ...w.get("BETTREGEL"), fahrMinuten }); gib(w, { nichtGelesen: d.nichtGelesen }); los("fertig", "ja"); }
    if (d.art === "gruppe_fehler") { const e = new Error(d.grund); los("da", "nein", e); los("fertig", "nein", e); }
  });
  const sag = (art, mehr = {}) => A.schicken({ art, gruppe, nr, ...mehr }), da = warten("da"); sag("gruppe_laden");
  return { tabellen: await da, start() { const f = warten("fertig"); sag("gruppe_los"); return f; }, geaendert: (t) => sag("gruppe_geaendert", { tabellen: [...t] }), halt() { ab(); sag("gruppe_halt"); } };
}
