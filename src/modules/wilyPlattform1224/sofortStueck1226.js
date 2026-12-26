// A5 · 26.12.2026 — das kleine Stück hinter sofortTor1226.js : rechnen (lib/assistent/sofort1226.js) und zeigen (SofortAntwort1226.jsx). Wurzel des Morceau « geteilt-sofort » (chunk-plan.mjs).
import { sofortAntwort } from "../../lib/assistent/sofort1226.js";
import { fragenUngelesen } from "../assistent/wissen/ungelesen1224.js";
import SofortAntwort from "./SofortAntwort1226.jsx";

/** Eine Panne beim Rechnen ist keine Antwort : die Frage wartet auf Wily. */
export function antwortAus(satz, { welt, kontext }) {
  try { return sofortAntwort(satz, { welt: typeof welt === "function" ? welt() : welt, kontext, ungelesen: fragenUngelesen }); } catch { return null; }
}
export { SofortAntwort as Antwort };
