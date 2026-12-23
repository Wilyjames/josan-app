// 23.12.2026 · C4 — « kein Plan angelegt », « noch keine Baustellen » : nur, wenn der Plan gelesen ist. Sonst derselbe Satz wie im
// Band des Wochenplans, mit « Erneut laden ». Ohne `children` steht der Hinweis immer (der Aufrufer hat schon gefragt).
import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx";
import { planFehltText, planNeuLesen, planWochenFehlen } from "../../lib/planUngelesen.js";
import { usePlanUngelesen } from "../../lib/planUngelesenHook.js";
import { tt } from "../../i18n.js";

export default function PlanNichtGelesen({ weeks = [], className = "sx-leer", children = null }) {
  usePlanUngelesen();
  if (children && !planWochenFehlen(weeks)) return children;
  return <LeseFehlerHinweis fehler onErneut={planNeuLesen} className={className} text={tt(planFehltText(weeks))} />;
}
