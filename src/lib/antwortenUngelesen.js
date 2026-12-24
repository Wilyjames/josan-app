// MA-1 · 23.12.2026 (MA-RECETTE D22) — les réponses déjà données (state:conf, state:conf2) n'ont pas été lues, et l'écran n'en tient aucune :
// une Schicht confirmée ne redevient pas « offen ». Une réponse lue plus tôt et encore à l'écran reste valable.
import { leseFehlerFuer } from "./leseFehler.js";
import { bestaetigungsTorLesen } from "./woche.js";
export function antwortenUngelesen() {
  if (!leseFehlerFuer(["state:conf", "state:conf2"])) return false;
  const tor = bestaetigungsTorLesen() || {};
  return !Object.keys(tor.conf2 || {}).length;
}
