// ============================================================
//  ZWILLING · STEUERUNG SCHNELL (M10, 04.12 ; lot P, clé zwilling:steuerung_tempo_1204) — LE TÉMOIN D'ÉGALITÉ.
//  Remplace reglerSimulation.js pour les bancs EXISTANTS rejoués par tempo-gleich.config.mjs : chaque appel de rejoue /
//  simuliereEinstellung / simuliereEchtbetrieb est joué PAR LES DEUX jumeaux (le modèle, intact, et reglerSimulationSchnell.js) ;
//  JSON.stringify doit être égal (ou les deux lèvent la même erreur), sinon le banc appelant rougit. Le résultat rendu est
//  TOUJOURS celui du modèle : les bancs vérifient leurs propres attentes comme d'habitude.
//  Compteur : TEMPO_GLEICH_LOG (fichier) reçoit une ligne par comparaison.
//  M10 (04.12) lot G3 (clé zwilling:gleichlauf_signal_weg_1204) : chaque appel est AUSSI comparé avec le verlauf marqué
//  (`gleichlauf_signal_weg: true`, la marque que pose le client sous la clé AN) — ancien = rapide à l'octet sous AN, sur tous
//  les bancs rejoués ici (ligne « …+signal_weg » au compteur). TEMPO_GLEICH_SIGNAL_WEG=an : le résultat RENDU est celui du
//  verlauf marqué (le banc appelant vérifie alors ses attentes sous AN) ; absente : celui de l'appel tel quel, comme hier.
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
// M10 (04.12) lot G3 : les arguments avec le verlauf marqué (null si le verlauf n'est pas un objet, ou s'il porte déjà la marque)
const markiert = (args) => (args[0] && typeof args[0] === "object" && !Array.isArray(args[0]) && args[0].gleichlauf_signal_weg !== true
  ? [{ ...args[0], gleichlauf_signal_weg: true }, ...args.slice(1)] : null);
const SIGNAL_WEG_AN = process.env.TEMPO_GLEICH_SIGNAL_WEG === "an";
function beide(name, a, b, args) {
  gleich(name, a, b, args);
  const m = markiert(args);
  if (m) gleich(`${name}+signal_weg`, a, b, m);
  return a(...(SIGNAL_WEG_AN && m ? m : args));
}
export function rejoue(...args) { return beide("rejoue", modell.rejoue, rejoueSchnell, args); }
export function simuliereEinstellung(...args) { return beide("simuliereEinstellung", modell.simuliereEinstellung, simuliereEinstellungSchnell, args); }
export function simuliereEchtbetrieb(...args) { return beide("simuliereEchtbetrieb", modell.simuliereEchtbetrieb, simuliereEchtbetriebSchnell, args); }
