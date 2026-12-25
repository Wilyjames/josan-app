// MA-3 · 24.12.2026 — pendant « wird geladen » : les prochaines Schichten que ce téléphone a gardées, avec leur heure (ma-design/letzterPlan.js,
// MA-1 : son compte seulement, sept jours au plus). Rien de gardé : rien ne s'affiche. Banc : src/__tests__/ma3-start-letzter-plan-1224.test.jsx
import { tt } from "../i18n.js";
import { letzterPlanText } from "../modules/ma-design/letzterPlan.js";

export default function StartLetzterPlan({ konto = null }) {
  // Le Chef, 25.12.2026 : au bureau, le démarrage ne montre que le logo et « wird geladen », aucune liste.
  const satz = konto && konto.role === "mitarbeiter" ? letzterPlanText(konto.mitarbeiter_id) : "";
  return satz ? <div className="boot-sub" data-anker="start.letzter-plan" role="status" style={{ letterSpacing: "normal", textTransform: "none", maxWidth: 320, margin: "12px auto 0", lineHeight: 1.5 }}>{tt(satz)}</div> : null;
}
