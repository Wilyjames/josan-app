// ============================================================
//  23.12.2026 · MA-3 — BÜRO : « DER WOCHENPLAN IST NICHT GELADEN » IST NICHT « NOCH KEINE WOCHE ANGELEGT ».
//  Gemessen (Bank, 1440 px, Lesen der Wochen gefallen) : jeder Schirm bot « ➕ Woche anlegen » an, für Wochen, die
//  auf dem Server stehen. Fehlt eine Woche, weil sie nicht gelesen wurde, steht hier, welche, mit « Erneut laden » ;
//  das Angebot (`children`) kommt erst wieder, wenn der Plan gelesen ist.
// ============================================================
import { LeseFehlerHinweis } from "./LeseFehler.jsx";
import { planNeuLesen, planWochenFehlen, planFehltText } from "../lib/planUngelesen.js"; import { usePlanUngelesen } from "../lib/planUngelesenHaken.js";

export default function PlanUngelesenBand({ weeks = [], children = null }) {
  usePlanUngelesen();
  if (!planWochenFehlen(weeks)) return children;
  return <LeseFehlerHinweis fehler onErneut={planNeuLesen} text={planFehltText(weeks)} className="import-banner no-print" />;
}
