// VILLE-FRISTEN — UN état pour tous les endroits de la ville (Überblick, fiches, maisons) : lu une fois, recalculé chaque minute, relu après un geste.
import { registerLesen, standBauen, jetztMinute } from "./lesen.js";
import { optionenAus, annahmenSauber } from "./optionen.js";

const GERAET = "josan:ville_fristen_annahmen";   // hypothèses de calcul, sur cet appareil seulement ; ce n'est pas une donnée de l'app
export const NEU_LESEN_MIN = 5;
export function bestandAnlegen(app0, { register = registerLesen, bauen = standBauen, uhr = jetztMinute, speicher = typeof localStorage === "undefined" ? null : localStorage } = {}) {
  let app = app0, reg = null, laeuft = null, wert = Object.freeze({ laedt: true, stand: null, optionen: null, annahmen: null }), annahmen;
  const hoerer = new Set();
  try { annahmen = annahmenSauber(JSON.parse((speicher && speicher.getItem(GERAET)) || "null") || undefined); } catch { annahmen = annahmenSauber(); }
  const rechnen = () => {
    let stand = null, optionen = null, fehler = "";
    try { stand = bauen(app, reg, { jetzt: uhr(), annahmen }); optionen = optionenAus(stand); } catch (e) { console.error(e); fehler = "Die Fristen konnten nicht gerechnet werden."; }
    wert = Object.freeze({ laedt: !reg, stand, optionen, annahmen, fehler }); hoerer.forEach((h) => h());
  };
  const lesen = () => { if (!laeuft) laeuft = Promise.resolve().then(() => register()).then((r) => { reg = r; }).catch((e) => { console.error(e); reg = { um: null }; }).finally(() => { laeuft = null; rechnen(); }); return laeuft; };
  return {
    app: (a) => { app = a; rechnen(); }, jetzt: () => wert, lesen,
    takt: () => { if (!reg || (Number.isInteger(reg.um) && uhr() - reg.um >= NEU_LESEN_MIN)) lesen(); else rechnen(); },
    abonnieren: (h) => { hoerer.add(h); return () => hoerer.delete(h); },
    annehmen: (x) => { annahmen = annahmenSauber({ ...annahmen, ...x }); try { if (speicher) speicher.setItem(GERAET, JSON.stringify(annahmen)); } catch { /* appareil sans mémoire */ } rechnen(); },
  };
}
