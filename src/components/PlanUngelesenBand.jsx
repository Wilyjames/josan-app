// ============================================================
//  23.12.2026 · MA-3 — BÜRO : « DER WOCHENPLAN IST NICHT GELADEN » IST NICHT « NOCH KEINE WOCHE ANGELEGT ».
//  Gemessen (Bank, 1440 px, Lesen der Wochen gefallen) : jeder Schirm bot « ➕ Woche anlegen » an, für Wochen, die
//  auf dem Server stehen. Fehlt eine Woche, weil sie nicht gelesen wurde, steht hier, welche, mit « Erneut laden » ;
//  das Angebot (`children`) kommt erst wieder, wenn der Plan gelesen ist.
// ============================================================
import { useEffect, useReducer } from "react"; import { tt } from "../i18n.js"; import { letzterStandAn, standZeit } from "../lib/letzterStand1225.js"; import { aufPlanAusGeraet, wocheVom } from "../data/repositories/planung.js";
import { LeseFehlerHinweis } from "./LeseFehler.jsx";
import { usePlanUngelesen } from "../lib/planUngelesenHook.js"; import { planNeuLesen, planWochenFehlen, planFehltText } from "../lib/planUngelesen.js";

// 25.12.2026 (MA-TELEFON, netz:letzter_stand_1225 ; der Chef : die Karte stand über der Liste vom Chat) : sie gehört nur auf Schirme, die den Plan brauchen.
//  Kommt die gezeigte Woche vom Gerät, sagt eine leise Zeile, von wann sie ist.
const OHNE_PLAN = new Set(["showroom", "msgs", "privat", "feed", "konto", "speicher", "diagnose", "dokumentation", "todos", "todosall", "antr", "schulungen", "dokumente", "medizinisch", "psakleidung", "loehne", "eventlog", "verlauf", "stamm", "fzadac", "fzversicherung", "fzwartung", "fzfuehrerschein", "fzprotokoll", "fzliste"]);
const LEISE = { margin: "0 0 .5rem", fontSize: "var(--fs-sm)", color: "var(--tx-muted)" };

export default function PlanUngelesenBand({ weeks = [], children = null, view = "", woche = "" }) {
  usePlanUngelesen(); const an = letzterStandAn(), fehlt = planWochenFehlen(weeks);
  const [, neu] = useReducer((n) => n + 1, 0); useEffect(() => aufPlanAusGeraet(neu), []);
  if (an && OHNE_PLAN.has(view)) return fehlt ? null : children;
  const vom = an && view === "plan" && woche ? wocheVom(woche) : null;
  if (!fehlt) return vom ? <><p className="no-print" role="status" data-anker="plan.stand" style={LEISE}>{tt("Kein Netz")} · {tt("Stand")} {standZeit(vom)}</p>{children}</> : children;
  return <LeseFehlerHinweis fehler onErneut={planNeuLesen} text={planFehltText(weeks)} className="import-banner no-print" />;
}
