// PLANSPIEL 1222 · bild/ — prévenir la scène quand l'hôte a relu les données : `app.lesen` est réécrit à chaque lecture (appDaten.jsx).
const HOERER = new Set();
export const beiLesung = (f) => { HOERER.add(f); return () => { HOERER.delete(f); }; };
export const lesungMelden = () => { for (const f of [...HOERER]) { try { f(); } catch (e) { console.error(e); } } };
export function lesungBeobachten(app) {
  if (app._plan1222) return;
  Object.defineProperty(app, "_plan1222", { value: true, enumerable: false, configurable: true });
  let wert = app.lesen;
  Object.defineProperty(app, "lesen", { configurable: true, enumerable: true, get: () => wert, set: (v) => { wert = v; queueMicrotask(lesungMelden); } });
}
