// ============================================================
//  V2 · ANSCHLUSS · laufWorker.js (PERF-LAUF, 18.12.2026, clé perf:lauf_worker_1218) — LE GROS DU CALCUL HORS DE L'ÉCRAN.
//  Reçoit `welt` (données seules, préparées dans la page par echt.js laufVorbereiten) et la carte des clés de la page ;
//  rend gesamtPruefen(welt) — le même moteur, les mêmes clés, donc le même résultat qu'en page (banc d'égalité AUS/AN).
//  Aucune paie (graphe de szenario/gesamt.js vérifié), aucun réseau, aucune écriture.
// ============================================================
import { gesamtPruefen } from "../szenario/gesamt.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

self.onmessage = (e) => {
  const { nr, welt, karte } = e.data || {};
  try {
    const k = karte && typeof karte === "object" ? karte : {};
    schalterLeserSetzen(() => k);   // les moteurs lisent les mêmes clés que la page (ex. hotfix:uhrzeit_lesen_1215)
    self.postMessage({ nr, g: gesamtPruefen(welt) });
  } catch (f) {
    self.postMessage({ nr, fehler: String((f && f.message) || f) });
  }
};
