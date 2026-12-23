// ============================================================
//  23.12.2026 · MA-3 — « NICHT GELADEN » IST NICHT « NICHTS DA ».
//  Der eine Satz der Mitarbeiter-App, wenn eine Lesung gefallen ist : was fehlt,
//  « Erneut laden », und sobald es gelesen ist, verschwindet er (LeseFehlerHinweis).
//  Er ersetzt « 0 », « frei », « noch keine … » — nie steht beides da.
// ============================================================
import { LeseFehlerHinweis } from "../../components/LeseFehler.jsx";
import { planNeuLesen, PLAN_UNGELESEN_TEXT } from "../../lib/planUngelesen.js";
import { NICHT_GELADEN } from "./nichtGeladenStand.js"; import "./nicht-geladen.css";

export function NichtGeladen({ was, quelle = null, onErneut = null, className = "mx-none mx-nichtgeladen" }) {
  return <LeseFehlerHinweis fehler quelle={quelle} onErneut={onErneut} text={NICHT_GELADEN[was] || was} className={className} />;
}

export function PlanNichtGeladen({ className = "mx-card mx-none mx-nichtgeladen" }) {
  return <LeseFehlerHinweis fehler onErneut={planNeuLesen} text={PLAN_UNGELESEN_TEXT} className={className} />;
}
