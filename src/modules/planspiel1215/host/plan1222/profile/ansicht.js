// PLANSPIEL · PLAN 1222 · profile/ansicht.js — les petites aides communes des vues du plan B.
import { NICHT_GELESEN, zahlText } from "./daten.js";
import { modellFuer } from "./quellen1222.js";
import { useSpiel, spielSetzen } from "./spiel.js";

export const anzahlText = (x, eins, viele) => (x == null ? NICHT_GELESEN : `${zahlText(x)} ${x === 1 ? eins : viele}`);
export const zeilenText = (x) => anzahlText(x, "Zeile", "Zeilen");
const FARBE = { gruen: "ok", orange: "spaet", rot: "blockiert", nicht_gelesen: "ungelesen" };
export const farbeVon = (z) => FARBE[z] || "ungelesen";
export function useModell(k) { const s = useSpiel(); return { s, m: modellFuer(k, s.spiel, s.funktionen) }; }
/** Règle le plan B et l'amène à l'écran (il est en bas de la scène). */
export function planBZeigen(neu) {
  spielSetzen(neu);
  const el = typeof document !== "undefined" && document.querySelector("[data-plan1222-profile]");
  if (el && el.scrollIntoView) el.scrollIntoView({ block: "start", behavior: globalThis.matchMedia && globalThis.matchMedia("(prefers-reduced-motion: no-preference)").matches ? "smooth" : "auto" });
}
