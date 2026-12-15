// ============================================================
//  PLANSPIEL 1215 · O6 VUES — la ville de l'hôte H1 (host/PlanspielTor.jsx → PlanspielBuehne), RÉUTILISÉE, jamais refaite.
//  import.meta.glob eager : tant que H1 n'est pas fusionné, le glob est vide et la vue montre le filtre seul ; après la
//  fusion, la ville apparaît sans changer une ligne. Pas de chunk nouveau (eager = import statique).
//  La vue passe `blick` ("ausnahmen" | "einstellen") : la ville cadre sa caméra (Blick Leitstand / Blick Regler).
// ============================================================
import * as TOR from "../PlanspielTor.jsx";
export function buehneWaehlen(module = {}) {
  for (const m of Object.values(module || {})) if (m && typeof m.PlanspielBuehne === "function") return m.PlanspielBuehne;
  return null;
}
// 15.12 (intégration H1) : H1 fusionné → import direct (plus de glob).
export const PlanspielBuehne = buehneWaehlen({ tor: TOR });
