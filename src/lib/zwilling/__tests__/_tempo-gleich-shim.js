// ============================================================
//  ZWILLING · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé zwilling:steuerung_tempo_1204) — LE TÉMOIN D'ÉGALITÉ.
//  Remplace reglerSimulation.js pour les bancs EXISTANTS rejoués par tempo-gleich.config.mjs : chaque appel de rejoue /
//  simuliereEinstellung / simuliereEchtbetrieb est joué PAR LES DEUX jumeaux (le modèle, intact, et reglerSimulationSchnell.js) ;
//  JSON.stringify doit être égal (ou les deux lèvent la même erreur), sinon le banc appelant rougit. Le résultat rendu est
//  TOUJOURS celui du modèle : les bancs vérifient leurs propres attentes comme d'habitude.
//  Compteur : TEMPO_GLEICH_LOG (fichier) reçoit une ligne par comparaison.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import * as modell from "../reglerSimulation.js";
import { rejoueSchnell, simuliereEinstellungSchnell, simuliereEchtbetriebSchnell } from "../reglerSimulationSchnell.js";

export * from "../reglerSimulation.js";

function gleich(name, a, b, args) {
  const lauf = (f) => { try { return { wert: JSON.stringify(f(...args)) }; } catch (e) { return { fehler: `${e && e.name}: ${e && e.message}` }; } };
  const x = lauf(a); const y = lauf(b);
  const ok = x.fehler !== undefined ? y.fehler === x.fehler : y.wert === x.wert;
  if (process.env.TEMPO_GLEICH_LOG) fs.appendFileSync(process.env.TEMPO_GLEICH_LOG, `${ok ? "gleich" : "UNGLEICH"} ${name} ${x.wert ? x.wert.length : x.fehler}\n`);
  if (!ok) {
    let i = 0; const s = x.wert || x.fehler || ""; const t = y.wert || y.fehler || "";
    while (i < s.length && s[i] === t[i]) i += 1;
    throw new Error(`TEMPO-GLEICH ${name} : ungleich ab Zeichen ${i} — Modell …${s.slice(Math.max(0, i - 120), i + 120)}… Schnell …${t.slice(Math.max(0, i - 120), i + 120)}…`);
  }
}
export function rejoue(...args) { gleich("rejoue", modell.rejoue, rejoueSchnell, args); return modell.rejoue(...args); }
export function simuliereEinstellung(...args) { gleich("simuliereEinstellung", modell.simuliereEinstellung, simuliereEinstellungSchnell, args); return modell.simuliereEinstellung(...args); }
export function simuliereEchtbetrieb(...args) { gleich("simuliereEchtbetrieb", modell.simuliereEchtbetrieb, simuliereEchtbetriebSchnell, args); return modell.simuliereEchtbetrieb(...args); }
