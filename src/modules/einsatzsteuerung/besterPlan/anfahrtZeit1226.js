// SMART-2 · 26.12.2026 — die Zeitregel der Anfahrt, klein und ohne den Rechenkern : anfahrt1226.js (« Bester Plan ») und josan/werte1226.js (Mehrkosten) lesen dieselbe. PUR.
import { arbzgArbeitsMinuten } from "../../../lib/pauseRegel.js";

/** Arbeitsminuten von der Ankunft bis zum Ende, ohne Pause ; später ankommen gibt nie mehr. */
export const arbeitAb = (von, bis, an) => { const d = bis - von, rest = Math.max(0, d - Math.max(0, an - von)); return Math.min(arbzgArbeitsMinuten(rest), ...[361, 541, 600].filter((x) => x > rest && x <= d).map(arbzgArbeitsMinuten)); };
/** Wann jemand da ist : m = Fahrzeit in Minuten, 0 = schon vor Ort. */
export const ankunft = (von, jetzt, m, puffer = 0) => (m ? Math.max(jetzt, von - m - puffer) : Math.max(von, jetzt)) + m;

/** Ein Satz für Smart und Wily : was die Anfahrt kostet. "" : sie kostet nichts. */
export function anfahrtSatz(o) {
  const a = o && o.anfahrt; if (!a) return "";
  return `Die Anfahrt ist abgezogen${a.unerreichbar ? `: ${a.unerreichbar === 1 ? "1 Schicht ist" : `${a.unerreichbar} Schichten sind`} nicht mehr zu erreichen` : ""}.`;
}
