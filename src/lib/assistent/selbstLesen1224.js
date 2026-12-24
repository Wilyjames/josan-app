// ============================================================
//  JOSAN LIEST SELBST NACH (S1, 24.12.2026, Auftrag des Chefs « nicht gelesen muss weg » ; prets/NICHT-GELESEN-1224.md, N1).
//  Ein Teil für alle : Fragen, Aufträge, Lage. Vier Lagen, vier Sätze, nie mehr einer für alles :
//    · noch nicht geladen        → selbstLesen() holt es, wartet, liest ein zweites Mal ; die Person sieht nur « wird gelesen … »
//    · gelesen, das Feld ist leer → nichtEingetragen() : was, bei wem, und der Knopf dorthin
//    · kein Recht                 → keinRecht() : wer es weiß
//    · der Server antwortet nicht → panne() : erst nach dem zweiten Versuch, mit « Nochmal lesen »
//  Kein Recht ändert sich, nichts wird geschrieben, nie steht eine 0 für etwas, das fehlt.
// ============================================================
import { leseFehlerFuer, leseFehlerOhneKopie, zustandNeuLesen, leseFehlerErneut } from "../leseFehler.js";
import { planNeuLesen } from "../planUngelesen.js";
import { leseBremseAn, aufLeseWiederDa } from "../../data/leseBremse.js";

export const PAUSE_MS = 700, FRIST_MS = 9000;
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const mitFrist = (p, ms) => { let u; return Promise.race([p, new Promise((_, nein) => { u = setTimeout(() => nein(new Error("Frist")), ms); })]).finally(() => clearTimeout(u)); };

/** Der dritte Versuch kommt später : ein Funkloch dauert oft zwei, drei Sekunden. Hält die Lese-Bremse die Quelle zu, geht es weiter, sobald eine Quelle wieder antwortet, höchstens `ms` (MA-1). */
const bisWiederDa = (pause, ms) => { if (!leseBremseAn()) return warten(pause * 3); let ab = () => {}; return Promise.race([warten(ms), new Promise((r) => { ab = aufLeseWiederDa(() => r()); })]).finally(() => ab()); };

/**
 * Eine Quelle lesen und beim ersten Fehlschlag von selbst noch einmal.
 * @param lesen () => Promise<Wert> ; null, undefined, eine Ausnahme oder die Frist heißen « nicht da »
 * @returns { da: true, wert } | { da: false, wert: null }
 */
export async function selbstLesen(lesen, { versuche = 3, pause = PAUSE_MS, frist = FRIST_MS, gut = (v) => v !== null && v !== undefined, dazwischen = gefallenesNeuLesen } = {}) {
  const bis = Date.now() + pause * 12;   // Lese-Bremse : das erste « wieder da » kann von einer anderen Quelle kommen, dann wird weiter gewartet
  for (let i = 0; i < versuche || (versuche > 2 && leseBremseAn() && Date.now() < bis); i++) {
    if (i) { await (i === 1 ? warten(pause) : bisWiederDa(pause, Math.max(0, bis - Date.now()))); await dazwischen(); }
    try { const wert = await mitFrist(Promise.resolve().then(() => lesen(i)), frist); if (gut(wert)) return { da: true, wert }; } catch (e) { if (i === versuche - 1 && typeof console !== "undefined") console.warn("[josan] zweimal nicht gelesen:", e && e.message); }
  }
  return { da: false, wert: null };
}

/** « Erneut laden », von Josan selbst gedrückt : jede Lesung der App, die gerade gefallen ist, wird neu geholt. Ohne gefallene Lesung : nichts. Wirft nie. */
export async function gefallenesNeuLesen({ frist = FRIST_MS } = {}) { try { await mitFrist(leseFehlerErneut(null), frist); return true; } catch { return false; } }

// aus Wörtern gebaut (wie lib/planUngelesen.js) : dieses Modul ist kein Leser dieser Schlüssel
const Z = (...n) => n.map((x) => "state" + ":" + x), ANTWORTEN = Z("conf", "conf2");
const schluessel = async (keys) => { if (leseFehlerFuer(keys) || leseFehlerOhneKopie(keys)) await leseFehlerErneut(keys); else await zustandNeuLesen(keys); };
/** Was die App selbst im Stand hält : wie man es neu holt. Danach steht es im Stand der App, die Frage wird neu gestellt. */
const APP = {
  plan: async () => { await planNeuLesen(); await schluessel(ANTWORTEN); },
  antworten: () => schluessel(ANTWORTEN),
  stammdaten: () => schluessel(["app" + ":stammdaten"]),
  antraege: () => schluessel(Z("antraege")),
  file: async () => { await leseFehlerErneut(null); },
};
export const appHaelt = (name) => Object.hasOwn(APP, name);
/** Holt eine Quelle der App neu. Rendet, wenn sie da ist oder die Frist um ist ; wirft nie. */
export async function appLesen(name, { frist = FRIST_MS } = {}) { if (!appHaelt(name)) return false; try { await mitFrist(APP[name](), frist); await warten(60); return true; } catch { return false; } }

// ------------------------------------------------------------ die drei Sätze, die übrig bleiben (Form der Antworten in wissen/fragen)
const mal = (n, ein, viele) => `${n} ${n === 1 ? ein : viele}`;
/** Gelesen, aber leer. `von` : wie viele es sein müssten ; `namen` : bei wem es fehlt ; `ziel` : wo man es einträgt. */
export const nichtEingetragen = (was, { ziel = null, namen = [], hinweis = "", max = 20 } = {}) => ({
  gemessen: true, leer: true, kopf: `${was} ist nicht eingetragen${namen.length ? `, bei ${mal(namen.length, "Person", "Personen")}` : ""}.`,
  zeilen: namen.slice(0, max).map((text) => ({ text: `${text}: nicht eingetragen`, ...(ziel ? { ziel } : {}) })), ...(hinweis || ziel ? { grenze: hinweis || "Sobald es eingetragen ist, sage ich es dir." } : {}), ...(ziel ? { ziel } : {}) });
/** Kein Recht : gelesen wird dann nichts, und es wird kein zweites Mal versucht. */
export const keinRecht = (kopf, grenze = "", ziel = null) => ({ gemessen: false, recht: true, kopf, zeilen: [], ...(grenze ? { grenze } : {}), ...(ziel ? { ziel } : {}) });
/** Zweimal versucht, der Server antwortet nicht. `nochmal` : die Frage, die der Knopf neu stellt. */
export const NOCHMAL = "Nochmal lesen";
export const panne = (a, nochmal = "") => ({ ...a, gemessen: false, panne: true, zeilen: a.zeilen || [], grenze: "Ich habe es mehrmals versucht, der Server antwortet gerade nicht. Das heißt nicht, dass es nichts gibt.", ...(nochmal ? { nochmal } : {}) });
